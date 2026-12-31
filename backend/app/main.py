from contextlib import asynccontextmanager
import logging
from pathlib import Path
import re
from uuid import UUID

import jwt
import pandas as pd
import psycopg
import psycopg.sql
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import db
from .analytics import analyze
from .ingest import ingest_csv, read_csv
from .template_loader import get_template, load_templates, match_columns
from .config import get_settings
from .schemas import AuthOut, CompanyOut, LoginIn, RegisterIn, UploadOut
from .security import create_token, decode_token, hash_password, verify_password

logger = logging.getLogger(__name__)
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "file_sql_csv"
MAX_UPLOAD_BYTES = 50 * 1024 * 1024
UPLOAD_CHUNK_BYTES = 1024 * 1024


@asynccontextmanager
async def lifespan(_: FastAPI):
    db.ensure_database()
    db.ensure_existing_company_file_columns()
    db.ensure_dataset_tables()
    load_templates()
    yield


app = FastAPI(title="BusinessPulse AI API", version="1.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
bearer = HTTPBearer(auto_error=False)


def upload_filename(original_filename: str, company_name: str, duplicate_number: int = 1) -> str:
    safe_original = original_filename.replace("\\", "/").rsplit("/", 1)[-1]
    original = Path(safe_original)
    extension = original.suffix.lower()
    if extension not in {".csv", ".sql"}:
        raise HTTPException(400, "Only .csv and .sql files are supported.")

    def safe_part(value: str, limit: int) -> str:
        return re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")[:limit].strip("_") or "file"

    stem = safe_part(original.stem, 80)
    company = safe_part(company_name, 60)
    duplicate_suffix = f"_{duplicate_number}" if duplicate_number > 1 else ""
    return f"{stem}_{company}{duplicate_suffix}{extension}"


def remove_upload(path: Path) -> None:
    try:
        path.unlink()
    except FileNotFoundError:
        pass
    except OSError:
        logger.exception("Could not remove incomplete uploaded file %s", path)


def to_company(table: str, row: dict) -> CompanyOut:
    return CompanyOut(
        company_name=row["company_name"],
        table_name=table,
        username=row["username"],
        email=row["email"],
        created_at=row["created_at"].isoformat(),
    )


@app.get("/api/health")
def health():
    try:
        with db.connect() as conn:
            conn.execute("SELECT 1")
        return {"status": "ok", "database": "connected"}
    except psycopg.Error as e:
        raise HTTPException(503, f"Database unavailable: {e.__class__.__name__}")


@app.post("/api/register", response_model=AuthOut, status_code=201)
def register(body: RegisterIn):
    table = db.table_for(body.company_name)
    with db.connect() as conn:
        if table in db.company_tables(conn):
            raise HTTPException(409, "This company is already registered.")
        if db.find_user(conn, body.username):
            raise HTTPException(409, "This username is already taken.")
        if db.email_taken(conn, body.email):
            raise HTTPException(409, "This email is already registered.")
        try:
            row = db.create_company(
                conn, table, body.company_name, body.username, body.email, hash_password(body.password)
            )
        except psycopg.errors.DuplicateTable:
            raise HTTPException(409, "This company is already registered.")
    return AuthOut(token=create_token(row["username"], table), company=to_company(table, row))


@app.post("/api/login", response_model=AuthOut)
def login(body: LoginIn):
    with db.connect() as conn:
        found = db.find_user(conn, body.username.strip())
    if not found or not verify_password(body.password, found[1]["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid username or password.")
    table, row = found
    return AuthOut(token=create_token(row["username"], table), company=to_company(table, row))


def current_company(creds: HTTPAuthorizationCredentials | None = Depends(bearer)) -> CompanyOut:
    if not creds:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated.")
    try:
        claims = decode_token(creds.credentials)
    except jwt.PyJWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired. Please log in again.")
    with db.connect() as conn:
        row = db.get_user(conn, claims.get("tbl", ""), claims.get("sub", ""))
    if not row:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Account not found.")
    return to_company(claims["tbl"], row)


@app.get("/api/me", response_model=CompanyOut)
def me(company: CompanyOut = Depends(current_company)):
    return company


@app.post("/api/uploads", response_model=UploadOut, status_code=201)
def upload_file(file: UploadFile = File(...), business_function: str = Form("other"), company: CompanyOut = Depends(current_company)):
    template = get_template(business_function)
    if business_function != "other" and not template:
        raise HTTPException(400, "Unknown business type.")
    original_filename = (file.filename or "").replace("\\", "/").rsplit("/", 1)[-1]
    if not original_filename:
        raise HTTPException(400, "The uploaded file must have a filename.")
    try:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    except OSError as error:
        logger.exception("Could not access upload directory %s", UPLOAD_DIR)
        raise HTTPException(500, "Could not access file storage.") from error

    for duplicate_number in range(1, 10000):
        stored_filename = upload_filename(original_filename, company.company_name, duplicate_number)
        destination = UPLOAD_DIR / stored_filename
        try:
            output = destination.open("xb")
        except FileExistsError:
            continue
        except OSError as error:
            logger.exception("Could not store uploaded file %s", stored_filename)
            raise HTTPException(500, "Could not store the uploaded file.") from error

        size_bytes = 0
        try:
            file.file.seek(0)
            with output:
                while True:
                    chunk = file.file.read(UPLOAD_CHUNK_BYTES)
                    if not chunk:
                        break
                    size_bytes += len(chunk)
                    if size_bytes > MAX_UPLOAD_BYTES:
                        raise HTTPException(413, "File size must not exceed 50 MB.")
                    output.write(chunk)
        except HTTPException:
            remove_upload(destination)
            raise
        except OSError as error:
            remove_upload(destination)
            logger.exception("Could not store uploaded file %s", stored_filename)
            raise HTTPException(500, "Could not store the uploaded file.") from error

        file_path = f"file_sql_csv/{stored_filename}"
        upload_table = db.upload_table_for(company.table_name)
        try:
            with db.connect() as conn:
                upload_table = db.ensure_company_upload_table(conn, company.table_name)
                row = db.create_file_upload(
                    conn,
                    upload_table=upload_table,
                    company_table=company.table_name,
                    company_name=company.company_name,
                    username=company.username,
                    original_filename=original_filename,
                    stored_filename=stored_filename,
                    file_path=file_path,
                    content_type=file.content_type,
                    size_bytes=size_bytes,
                )
                updated = db.update_company_file(
                    conn,
                    company_table=company.table_name,
                    username=company.username,
                    file_name=stored_filename,
                    file_path=file_path,
                )
                if updated != 1:
                    raise HTTPException(404, "Company account not found.")
        except HTTPException:
            remove_upload(destination)
            raise
        except psycopg.errors.UniqueViolation as error:
            remove_upload(destination)
            expected_constraint = f"{upload_table}_stored_filename_key"[:63]
            if error.diag.constraint_name == expected_constraint:
                continue
            logger.exception("Could not save uploaded-file metadata for %s", stored_filename)
            raise HTTPException(503, "Could not record the uploaded file in the database.") from error
        except psycopg.Error as error:
            remove_upload(destination)
            logger.exception("Could not save uploaded-file metadata for %s", stored_filename)
            raise HTTPException(503, "Could not record the uploaded file in the database.") from error
        break
    else:
        raise HTTPException(409, "Could not choose an available name for this file.")

    dataset_id, warnings = None, []
    template_id = template["id"] if template else None
    try:
        db.ensure_dataset_tables()
        with db.connect() as conn:
            conn.execute(
                "INSERT INTO company_business_type (company_slug, business_function) VALUES (%s, %s) "
                "ON CONFLICT (company_slug) DO UPDATE SET business_function = EXCLUDED.business_function, updated_at = now()",
                (company.table_name, business_function),
            )
        if destination.suffix == ".csv":
            df = read_csv(destination)
            if template:
                missing = match_columns(template, list(df.columns))["missing_required"]
                if missing:
                    warnings.append(f"Missing required columns: {', '.join(missing)}.")
            with db.connect() as conn:
                dataset_id = ingest_csv(conn, df, company.table_name, original_filename, business_function, template_id)
        else:
            warnings.append("SQL file saved. Analytics are available for CSV files only.")
    except (ValueError, psycopg.Error):
        logger.exception("Could not ingest %s", stored_filename)
        warnings.append("File saved, but it could not be read into a dataset.")

    return UploadOut(
        dataset_id=dataset_id,
        template_id=template_id,
        template_warnings=warnings,
        id=row["id"],
        original_filename=row["original_filename"],
        stored_filename=row["stored_filename"],
        file_path=row["file_path"],
        size_bytes=row["size_bytes"],
        uploaded_at=row["uploaded_at"].isoformat(),
    )


@app.get("/api/templates")
def templates():
    return [{k: t[k] for k in ("id", "label", "required_columns")} for t in load_templates().values()]


@app.get("/api/datasets")
def datasets(company: CompanyOut = Depends(current_company)):
    with db.connect() as conn:
        return conn.execute(
            "SELECT id, source_file, row_count, template_id, business_function, created_at "
            "FROM datasets WHERE company_slug = %s ORDER BY created_at DESC",
            (company.table_name,),
        ).fetchall()


@app.get("/api/datasets/{dataset_id}/analytics")
def analytics(dataset_id: UUID, company: CompanyOut = Depends(current_company)):
    with db.connect() as conn:
        found = conn.execute(
            "SELECT template_id FROM datasets WHERE id = %s AND company_slug = %s",
            (dataset_id, company.table_name),
        ).fetchone()
        if not found:
            raise HTTPException(404, "Dataset not found.")
        query = psycopg.sql.SQL("SELECT * FROM {}").format(psycopg.sql.Identifier(f"dataset_{dataset_id.hex}"))
        cursor = conn.execute(query)
        df = pd.DataFrame(cursor.fetchall(), columns=[c.name for c in cursor.description], dtype="string")
    return {"dataset_id": str(dataset_id), "template_id": found["template_id"], **analyze(df, found["template_id"])}

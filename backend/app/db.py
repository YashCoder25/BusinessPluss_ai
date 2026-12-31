"""PostgreSQL access. One table per company, named bi_<company_name>.

Each bi_ table holds the company record: company_name, username,
password_hash (bcrypt), email. Table names are built only from a
sanitised slug and always quoted with psycopg.sql.Identifier.
"""
import hashlib
import re

import psycopg
from psycopg import sql
from psycopg.rows import dict_row

from .config import get_settings

PREFIX = "bi_"
TABLE_RE = re.compile(r"^bi_[a-z0-9_]{1,60}$")  # 63-char Postgres limit


def table_for(company_name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", company_name.lower()).strip("_")[:60].strip("_")
    return PREFIX + slug


def _connect(dbname: str, *, autocommit: bool = False) -> psycopg.Connection:
    s = get_settings()
    return psycopg.connect(
        host=s.db_host,
        port=s.db_port,
        user=s.db_user,
        password=s.db_password,
        dbname=dbname,
        row_factory=dict_row,
        autocommit=autocommit,
    )


def connect() -> psycopg.Connection:
    return _connect(get_settings().db_name)


def ensure_database() -> None:
    """Create the database on first run if it does not exist."""
    name = get_settings().db_name
    with _connect("postgres", autocommit=True) as conn:
        exists = conn.execute("SELECT 1 FROM pg_database WHERE datname = %s", (name,)).fetchone()
        if not exists:
            conn.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(name)))


def upload_table_for(company_table: str) -> str:
    if not TABLE_RE.fullmatch(company_table):
        raise ValueError("Invalid company table name")
    slug = company_table[len(PREFIX):]
    if len(slug) <= 55:
        return f"uploads_{slug}"
    digest = hashlib.sha256(company_table.encode("utf-8")).hexdigest()[:8]
    return f"uploads_{slug[:46]}_{digest}"


def ensure_company_upload_table(conn: psycopg.Connection, company_table: str) -> str:
    upload_table = upload_table_for(company_table)
    table = sql.Identifier(upload_table)
    conn.execute(
        sql.SQL(
            """CREATE TABLE IF NOT EXISTS {} (
        id                BIGSERIAL PRIMARY KEY,
        company_table     TEXT NOT NULL,
        company_name      TEXT NOT NULL,
        username          TEXT NOT NULL,
        original_filename TEXT NOT NULL,
        stored_filename   TEXT NOT NULL UNIQUE,
        file_path         TEXT NOT NULL,
        content_type      TEXT,
        size_bytes        BIGINT NOT NULL,
        uploaded_at       TIMESTAMPTZ NOT NULL DEFAULT now()
    )"""
        ).format(table)
    )

    legacy_exists = conn.execute(
        "SELECT to_regclass('public.file_uploads') AS table_name"
    ).fetchone()["table_name"]
    if legacy_exists:
        conn.execute(
            sql.SQL(
                """INSERT INTO {} (
                    company_table, company_name, username, original_filename,
                    stored_filename, file_path, content_type, size_bytes, uploaded_at
                )
                SELECT company_table, company_name, username, original_filename,
                       stored_filename, file_path, content_type, size_bytes, uploaded_at
                FROM file_uploads
                WHERE company_table = %s
                ON CONFLICT (stored_filename) DO NOTHING"""
            ).format(table),
            (company_table,),
        )
    return upload_table


def ensure_company_file_columns(conn: psycopg.Connection, company_table: str) -> None:
    if not TABLE_RE.fullmatch(company_table):
        raise ValueError("Invalid company table name")
    conn.execute(
        sql.SQL(
            "ALTER TABLE {} ADD COLUMN IF NOT EXISTS file_name TEXT, "
            "ADD COLUMN IF NOT EXISTS file_path TEXT"
        ).format(sql.Identifier(company_table))
    )


def ensure_existing_company_file_columns() -> None:
    with connect() as conn:
        tables = company_tables(conn)
        legacy_exists = conn.execute(
            "SELECT to_regclass('public.file_uploads') AS table_name"
        ).fetchone()["table_name"]

        for company_table in tables:
            ensure_company_file_columns(conn, company_table)
            upload_table = upload_table_for(company_table)
            upload_table_exists = conn.execute(
                "SELECT to_regclass(%s) AS table_name",
                (f"public.{upload_table}",),
            ).fetchone()["table_name"]
            if legacy_exists:
                legacy_rows = conn.execute(
                    "SELECT EXISTS (SELECT 1 FROM file_uploads WHERE company_table = %s) AS found",
                    (company_table,),
                ).fetchone()["found"]
                if legacy_rows:
                    upload_table = ensure_company_upload_table(conn, company_table)
                    upload_table_exists = upload_table

            if upload_table_exists:
                conn.execute(
                    sql.SQL(
                        """UPDATE {} AS company
                        SET file_name = latest.stored_filename,
                            file_path = latest.file_path
                        FROM (
                            SELECT stored_filename, file_path
                            FROM {}
                            WHERE company_table = %s
                            ORDER BY uploaded_at DESC, id DESC
                            LIMIT 1
                        ) AS latest"""
                    ).format(
                        sql.Identifier(company_table),
                        sql.Identifier(upload_table),
                    ),
                    (company_table,),
                )


def create_file_upload(
    conn,
    *,
    upload_table: str,
    company_table: str,
    company_name: str,
    username: str,
    original_filename: str,
    stored_filename: str,
    file_path: str,
    content_type: str | None,
    size_bytes: int,
) -> dict:
    return conn.execute(
        sql.SQL("""INSERT INTO {} (
            company_table, company_name, username, original_filename,
            stored_filename, file_path, content_type, size_bytes
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id, company_table, company_name, username, original_filename,
                  stored_filename, file_path, content_type, size_bytes, uploaded_at""").format(
            sql.Identifier(upload_table)
        ),
        (
            company_table,
            company_name,
            username,
            original_filename,
            stored_filename,
            file_path,
            content_type,
            size_bytes,
        ),
    ).fetchone()


def update_company_file(
    conn,
    *,
    company_table: str,
    username: str,
    file_name: str,
    file_path: str,
) -> int:
    if not TABLE_RE.fullmatch(company_table):
        raise ValueError("Invalid company table name")
    result = conn.execute(
        sql.SQL("UPDATE {} SET file_name = %s, file_path = %s WHERE username = %s").format(
            sql.Identifier(company_table)
        ),
        (file_name, file_path, username),
    )
    return result.rowcount


def company_tables(conn: psycopg.Connection) -> list[str]:
    rows = conn.execute(
        "SELECT table_name FROM information_schema.tables "
        "WHERE table_schema = 'public' AND table_name LIKE %s ORDER BY table_name",
        (r"bi\_%",),
    ).fetchall()
    return [r["table_name"] for r in rows if TABLE_RE.match(r["table_name"])]


def create_company(conn, table, company_name, username, email, password_hash) -> dict:
    t = sql.Identifier(table)
    conn.execute(
        sql.SQL(
            """CREATE TABLE {} (
                id            SERIAL PRIMARY KEY,
                company_name  TEXT NOT NULL,
                username      TEXT NOT NULL UNIQUE,
                email         TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                file_name     TEXT,
                file_path     TEXT,
                created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
            )"""
        ).format(t)
    )
    return conn.execute(
        sql.SQL(
            "INSERT INTO {} (company_name, username, email, password_hash) "
            "VALUES (%s, %s, %s, %s) RETURNING *"
        ).format(t),
        (company_name, username, email.lower(), password_hash),
    ).fetchone()


def find_user(conn, username: str) -> tuple[str, dict] | None:
    """Look a username up across all company tables (usernames are unique globally)."""
    for table in company_tables(conn):
        row = conn.execute(
            sql.SQL("SELECT * FROM {} WHERE lower(username) = lower(%s)").format(sql.Identifier(table)),
            (username,),
        ).fetchone()
        if row:
            return table, row
    return None


def email_taken(conn, email: str) -> bool:
    for table in company_tables(conn):
        row = conn.execute(
            sql.SQL("SELECT 1 FROM {} WHERE email = %s").format(sql.Identifier(table)), (email.lower(),)
        ).fetchone()
        if row:
            return True
    return False


def get_user(conn, table: str, username: str) -> dict | None:
    if not TABLE_RE.match(table) or table not in company_tables(conn):
        return None
    return conn.execute(
        sql.SQL("SELECT * FROM {} WHERE username = %s").format(sql.Identifier(table)), (username,)
    ).fetchone()


def ensure_dataset_tables() -> None:
    with connect() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS datasets (
            id UUID PRIMARY KEY, company_slug TEXT NOT NULL, source_file TEXT NOT NULL,
            row_count BIGINT NOT NULL, columns JSONB, created_at TIMESTAMPTZ NOT NULL DEFAULT now())""")
        conn.execute("ALTER TABLE datasets ADD COLUMN IF NOT EXISTS business_function TEXT DEFAULT 'other'")
        conn.execute("ALTER TABLE datasets ADD COLUMN IF NOT EXISTS template_id TEXT")
        conn.execute("""CREATE TABLE IF NOT EXISTS company_business_type (
            company_slug TEXT PRIMARY KEY, business_function TEXT NOT NULL,
            updated_at TIMESTAMPTZ DEFAULT now())""")

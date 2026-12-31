import uuid

import pandas as pd
from psycopg import sql
from psycopg.types.json import Jsonb

from .template_loader import normalize


def guess_role(col: str, business_function: str = "other") -> str:
    if "date" in col:
        return "date"
    if col == "id" or col.endswith(("_id", "_no")):
        return "id"
    if any(w in col for w in ("amount", "revenue", "cost", "salary", "qty", "quantity", "price", "rating")):
        return "measure"
    return "dimension"


def read_csv(path) -> pd.DataFrame:
    try:
        df = pd.read_csv(path, dtype=str, encoding="utf-8-sig")
    except UnicodeDecodeError:
        df = pd.read_csv(path, dtype=str, encoding="latin-1")
    names = []
    for column in df.columns:
        base = name = normalize(column)
        n = 1
        while name in names or name == "_row":
            n += 1
            name = f"{base}_{n}"
        names.append(name)
    df.columns = names
    return df


def ingest_csv(conn, df, company_slug, source_file, business_function="other", template_id=None) -> str:
    dataset_id = uuid.uuid4()
    table = sql.Identifier(f"dataset_{dataset_id.hex}")
    columns = sql.SQL(", ").join(sql.SQL("{} TEXT").format(sql.Identifier(c)) for c in df.columns)
    conn.execute(sql.SQL("CREATE TABLE {} ({})").format(table, columns))
    names = sql.SQL(", ").join(map(sql.Identifier, df.columns))
    with conn.cursor().copy(sql.SQL("COPY {} ({}) FROM STDIN").format(table, names)) as copy:
        for row in df.itertuples(index=False, name=None):
            copy.write_row([None if pd.isna(v) else v.replace("\x00", "") for v in row])
    roles = {c: guess_role(c, business_function) for c in df.columns}
    conn.execute(
        "INSERT INTO datasets (id, company_slug, source_file, row_count, columns, business_function, template_id) "
        "VALUES (%s, %s, %s, %s, %s, %s, %s)",
        (dataset_id, company_slug, source_file, len(df), Jsonb(roles), business_function, template_id),
    )
    return str(dataset_id)

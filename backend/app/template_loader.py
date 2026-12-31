import json
import re
from functools import lru_cache
from pathlib import Path


def normalize(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(name).lower()).strip("_")[:55] or "column"


@lru_cache
def load_templates() -> dict:
    folder = Path(__file__).parent / "templates"
    items = (json.loads(p.read_text(encoding="utf-8")) for p in sorted(folder.glob("*.json")))
    return {t["id"]: t for t in items}


def get_template(template_id: str | None) -> dict | None:
    return load_templates().get(template_id)


def match_columns(template: dict, csv_columns: list[str]) -> dict:
    have = {normalize(c) for c in csv_columns}
    required = template["required_columns"]
    matched = [c for c in required if c in have]
    return {
        "matched": matched,
        "missing_required": [c for c in required if c not in have],
        "matched_optional": [c for c in template["optional_columns"] if c in have],
        "is_supported_type": bool(matched),
    }

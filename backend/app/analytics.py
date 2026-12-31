"""Turns a template's JSON KPI and chart definitions into numbers. No per-type code."""
import pandas as pd

from .template_loader import get_template


def num(s):
    return pd.to_numeric(s.str.replace(r"[,\s₹$€£]", "", regex=True), errors="coerce")


def dates(s):
    return pd.to_datetime(s, errors="coerce", format="mixed")


def where(df, spec):
    for col, values in spec.get("where", {}).items():
        if col not in df:
            return None
        df = df[df[col].str.strip().str.lower().isin(values)]
    return df


def stock(df):
    return num(df["qty_in"]).fillna(0) - num(df["qty_out"]).fillna(0)


def kpi(df, d):
    op, cols = d["op"], d["cols"]
    first = df[cols[0]]
    if op == "sum":
        return num(first).sum()
    if op == "mean":
        return num(first).mean()
    if op == "count":
        return int(first.notna().sum())
    if op == "nunique":
        return int(first.nunique())
    if op in ("diff", "margin"):
        a, b = num(first).sum(), num(df[cols[1]]).sum()
        return a - b if op == "diff" else ((a - b) / a * 100 if a else None)
    if op in ("net", "net_margin"):
        kind, amount = df["type"].str.strip().str.lower(), num(df["amount"])
        income = amount[kind.isin(["revenue", "income"])].sum()
        net = income - amount[kind == "expense"].sum()
        return net if op == "net" else (net / income * 100 if income else None)
    if op == "top":
        totals = num(df[cols[1]]).groupby(first).sum().nlargest(d.get("n", 1))
        return ", ".join(totals.index) or None
    if op == "peak_hour":
        t = dates(first).dropna()
        if t.empty or not (t.dt.hour.any() or t.dt.minute.any()):
            return None
        hour = int(t.dt.hour.mode()[0])
        return f"{hour:02d}:00-{(hour + 1) % 24:02d}:00"
    if op == "stock_value":
        return (stock(df) * num(df["unit_cost"])).sum()
    if op == "low_stock":
        g = df.assign(s=stock(df), r=num(df["reorder_level"])).groupby("product")
        return int((g["s"].sum() <= g["r"].max()).sum())
    if op == "expiring":
        today = pd.Timestamp.today().normalize()
        return int(dates(first).between(today, today + pd.Timedelta(days=30)).sum())
    return None


def chart(df, c):
    x, y = df[c["x"]], c.get("y")
    values = num(df[y]) if y else pd.Series(1, index=df.index)
    agg, period = c.get("agg", "sum"), c.get("period")
    if period == "weekday":
        d = dates(x)
        s = values.groupby(d.dt.dayofweek).agg(agg).sort_index()
        s.index = [["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][int(i)] for i in s.index]
    elif period == "hour":
        s = values.groupby(dates(x).dt.hour).agg(agg).sort_index()
        s.index = [f"{int(i):02d}:00" for i in s.index]
    elif c["type"] == "line":
        fmt = "%Y-%m" if period == "month" else "%Y-%m-%d"
        s = values.groupby(dates(x).dt.strftime(fmt)).agg(agg).sort_index()
    elif c["type"] == "hist":
        n = num(x).dropna()
        if n.nunique() > 10:
            s = pd.cut(n, 10).value_counts(sort=False)
            s.index = [f"{i.left:,.0f} to {i.right:,.0f}" for i in s.index]
        else:
            s = n.value_counts().sort_index()
            s.index = [f"{v:g}" for v in s.index]
    else:
        s = values.groupby(x).agg(agg).dropna().sort_values(ascending=False)
        if c["type"] == "pie":
            s = s[s > 0]
            if len(s) > 8:
                s = pd.concat([s.iloc[:7], pd.Series({"Other (grouped)": s.iloc[7:].sum()})])
        else:
            s = s.head(10)
    return [{"x": str(i), "y": round(float(v), 2)} for i, v in s.items()]


def generic(df):
    kpis = [{"key": "row_count", "label": "Rows", "value": len(df), "unit": "number"}]
    charts = []
    for col in df.columns:
        n = num(df[col])
        if col == "id" or col.endswith("_id") or n.notna().mean() < 0.8 or not n.notna().any():
            continue
        for op in ("sum", "mean", "max"):
            kpis.append({"key": f"{op}_{col}", "label": f"{op.title()} of {col}",
                         "value": round(float(getattr(n, op)()), 2), "unit": "number"})
        charts.append({"type": "hist", "title": f"Distribution of {col}", "x": col})
    return kpis[:13], [{**c, "data": chart(df, c)} for c in charts[:6]]


def analyze(df, template_id):
    template = get_template(template_id)
    if not template:
        kpis, charts = generic(df)
        return {"kpis": kpis, "charts": charts, "warnings": []}
    kpis, charts, warnings = [], [], []
    for key in template["kpis"]:
        d = template["kpi_defs"][key]
        needed = [*d["cols"], *d.get("where", {})]
        missing = [c for c in needed if c not in df]
        if missing:
            warnings.append(f"{d['label']} skipped: missing {', '.join(missing)}.")
            continue
        value = kpi(where(df, d), d)
        if value is None or (not isinstance(value, str) and pd.isna(value)):
            warnings.append(f"{d['label']} skipped: no usable values.")
            continue
        if not isinstance(value, str):
            value = round(float(value), 2)
        kpis.append({"key": key, "label": d["label"], "value": value, "unit": d["unit"]})
    for c in template["charts"]:
        needed = [c["x"], *([c["y"]] if "y" in c else []), *c.get("where", {})]
        missing = [n for n in needed if n not in df]
        data = [] if missing else chart(where(df, c), c)
        if data:
            charts.append({**c, "data": data})
        else:
            reason = f"missing {', '.join(missing)}" if missing else "no usable values"
            warnings.append(f"{c['title']} chart skipped: {reason}.")
    return {"kpis": kpis, "charts": charts, "warnings": warnings}

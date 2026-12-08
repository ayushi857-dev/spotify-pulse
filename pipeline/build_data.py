"""Spotify Pulse data pipeline.

Reads the raw dataset, validates and cleans it, then writes JSON files that the
web app loads at runtime:

    web/public/data/artists.json   cleaned artist records
    web/public/data/analysis.json  reference analytics computed with pandas/NumPy
    web/public/data/meta.json      validation report, column dictionary, limitations

Nothing is imputed or invented. Rows are only dropped when they are exact
duplicates or are missing the fields every metric depends on, and every such
decision is recorded in the validation report.

Usage:
    python pipeline/build_data.py [--input PATH] [--output DIR]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = ROOT / "data" / "raw" / "spotify_streaming_performance.csv"
DEFAULT_OUTPUT = ROOT / "web" / "public" / "data"

# raw column -> app field
COLUMN_MAP = {
    "Artist Name": "name",
    "Sex": "sex",
    "Country of Origin": "country",
    "Primary Language": "language",
    "Primary Genre": "genre",
    "Artist Type": "type",
    "Debut Year": "debut",
    "Total Streams (in millions)": "total",
    "Lead Streams (in millions)": "lead",
    "Feature Streams (in millions)": "feature",
    "Solo Streams (in millions)": "solo",
    "% of Solo Streams": "soloPct",
    "Collaborative Streams (in millions)": "collab",
    "% of Collaborative Streams": "collabPct",
}
TEXT_FIELDS = ["name", "sex", "country", "language", "genre", "type"]
NUM_FIELDS = ["debut", "total", "lead", "feature", "solo", "soloPct", "collab", "collabPct"]
STREAM_FIELDS = ["total", "lead", "feature", "solo", "collab"]
REQUIRED = ["name", "genre", "country", "language", "type", "total"]

# Tolerances used by consistency checks (documented in the README).
SOLO_COLLAB_TOL_M = 0.5          # |solo + collab - total| in millions
LEAD_FEATURE_TOL_REL = 0.005     # 0.5 % of total
PCT_TOL = 0.05                   # percentage points

COLUMN_DICTIONARY = {
    "name": "Artist name as listed in the source file.",
    "sex": "Sex / composition of the act (Male, Female, Mixed) as recorded in the source.",
    "country": "Country of origin of the artist.",
    "language": "Primary language of the artist's catalogue.",
    "genre": "Primary genre assigned in the source file.",
    "type": "Solo artist or Group.",
    "debut": "Debut year. The only time field in the dataset.",
    "total": "Total streams, in millions.",
    "lead": "Streams where the artist is the lead artist, in millions.",
    "feature": "Streams where the artist is a featured artist, in millions.",
    "solo": "Streams of solo recordings, in millions.",
    "soloPct": "Solo streams as a percentage of total streams.",
    "collab": "Streams of collaborative recordings, in millions.",
    "collabPct": "Collaborative streams as a percentage of total streams.",
}

UNAVAILABLE = [
    {"metric": "Track-level streams", "reason": "The dataset has one row per artist. It contains no track, album or release data."},
    {"metric": "Daily, weekly or monthly stream trends", "reason": "There are no stream dates. Debut year is the only time field."},
    {"metric": "Listener counts, users, sessions, skips or retention", "reason": "No listener or behaviour data is included."},
    {"metric": "Time-of-day or device listening patterns", "reason": "No timestamps or device fields are included."},
    {"metric": "Streams by listener country", "reason": "Country is the artist's country of origin, not where streams were played."},
    {"metric": "Revenue or royalties", "reason": "No financial data is included."},
]


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s or "artist"


def clean_number(value):
    """Return a JSON-safe float/int or None."""
    if value is None or (isinstance(value, float) and not np.isfinite(value)):
        return None
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        return float(value)
    return value


def load_and_validate(path: Path):
    issues: list[dict] = []
    checks: list[dict] = []

    def log(level: str, code: str, message: str, count: int | None = None, examples=None):
        issue = {"level": level, "code": code, "message": message}
        if count is not None:
            issue["count"] = int(count)
        if examples:
            issue["examples"] = examples
        issues.append(issue)

    def passed(code: str, message: str):
        checks.append({"code": code, "message": message})

    if not path.exists():
        raise FileNotFoundError(f"Dataset not found: {path}")

    raw = pd.read_csv(path)
    raw_rows = len(raw)

    # --- headers -----------------------------------------------------------
    stripped = [c.strip() for c in raw.columns]
    padded = [c for c, s in zip(raw.columns, stripped) if c != s]
    raw.columns = stripped
    if padded:
        log("info", "header-whitespace", f"Trimmed stray whitespace from {len(padded)} column header(s): {padded}.", len(padded))

    missing_cols = [c for c in COLUMN_MAP if c not in raw.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing required columns: {missing_cols}")
    passed("schema", f"All {len(COLUMN_MAP)} expected columns are present.")
    extra = [c for c in raw.columns if c not in COLUMN_MAP]
    if extra:
        log("info", "extra-columns", f"Ignored {len(extra)} unexpected column(s): {extra}.", len(extra))

    df = raw[list(COLUMN_MAP)].rename(columns=COLUMN_MAP).copy()

    # --- types and whitespace ---------------------------------------------
    for col in TEXT_FIELDS:
        df[col] = df[col].astype("string").str.strip().replace("", pd.NA)
    for col in NUM_FIELDS:
        coerced = pd.to_numeric(df[col], errors="coerce")
        bad = coerced.isna() & df[col].notna()
        if bad.any():
            log("warn", "non-numeric", f"{int(bad.sum())} non-numeric value(s) in '{col}' were set to missing.", bad.sum())
        df[col] = coerced

    # --- missing values ----------------------------------------------------
    nulls = df.isna().sum()
    total_nulls = int(nulls.sum())
    if total_nulls == 0:
        passed("missing", "No missing values in any column.")
    else:
        per_col = {k: int(v) for k, v in nulls.items() if v}
        log("warn", "missing-values", f"{total_nulls} missing value(s): {per_col}. They are left empty, never imputed.", total_nulls)
    incomplete = df[REQUIRED].isna().any(axis=1)
    if incomplete.any():
        log("error", "dropped-incomplete", f"Dropped {int(incomplete.sum())} row(s) missing a required field ({', '.join(REQUIRED)}).", incomplete.sum())
        df = df.loc[~incomplete].copy()

    # --- duplicates --------------------------------------------------------
    dup_rows = df.duplicated()
    if dup_rows.any():
        log("warn", "duplicate-rows", f"Removed {int(dup_rows.sum())} exact duplicate row(s).", dup_rows.sum())
        df = df.loc[~dup_rows].copy()
    else:
        passed("duplicates", "No exact duplicate rows.")
    dup_names = df["name"].str.lower().duplicated(keep=False)
    if dup_names.any():
        names = sorted(df.loc[dup_names, "name"].unique().tolist())
        log("warn", "duplicate-names", f"{len(names)} artist name(s) appear more than once with different data.", len(names), names[:5])
    else:
        passed("unique-names", "Every artist name is unique.")

    # --- ranges ------------------------------------------------------------
    neg = (df[STREAM_FIELDS] < 0).any(axis=1)
    if neg.any():
        log("error", "negative-streams", f"{int(neg.sum())} row(s) have negative stream counts.", neg.sum(), df.loc[neg, "name"].head(5).tolist())
    else:
        passed("non-negative", "All stream counts are zero or positive.")
    this_year = datetime.now(timezone.utc).year
    bad_year = df["debut"].notna() & ((df["debut"] < 1900) | (df["debut"] > this_year))
    if bad_year.any():
        log("error", "debut-range", f"{int(bad_year.sum())} debut year(s) outside 1900-{this_year}.", bad_year.sum(), df.loc[bad_year, "name"].head(5).tolist())
    else:
        passed("debut-range", f"All debut years fall between {int(df['debut'].min())} and {int(df['debut'].max())}.")
    pct_range = ((df["soloPct"] < 0) | (df["soloPct"] > 100) | (df["collabPct"] < 0) | (df["collabPct"] > 100)).fillna(False)
    if pct_range.any():
        log("error", "pct-range", f"{int(pct_range.sum())} percentage value(s) outside 0-100.", pct_range.sum())
    else:
        passed("pct-range", "All percentage columns stay within 0-100.")

    # --- internal consistency ---------------------------------------------
    sc_gap = (df["solo"] + df["collab"] - df["total"]).abs()
    sc_bad = sc_gap > SOLO_COLLAB_TOL_M
    if sc_bad.any():
        log("warn", "solo-collab-mismatch", f"{int(sc_bad.sum())} row(s) where solo + collaborative differs from total by more than {SOLO_COLLAB_TOL_M}M.", sc_bad.sum(), df.loc[sc_bad, "name"].head(5).tolist())
    else:
        passed("solo-collab-sum", f"Solo + collaborative equals total streams for every artist (max gap {sc_gap.max():.3f}M).")

    lf_gap = df["lead"] + df["feature"] - df["total"]
    lf_bad = lf_gap.abs() > (df["total"] * LEAD_FEATURE_TOL_REL)
    if lf_bad.any():
        worst = lf_gap.abs().sort_values(ascending=False).head(5).index
        examples = [f"{df.loc[i, 'name']} ({lf_gap[i]:+,.1f}M)" for i in worst if lf_bad[i]]
        log("warn", "lead-feature-mismatch",
            f"{int(lf_bad.sum())} artist(s) where lead + feature differs from total by more than {LEAD_FEATURE_TOL_REL:.1%}. "
            "Values are shown as provided; lead and feature figures are not rescaled.",
            lf_bad.sum(), examples)
    else:
        passed("lead-feature-sum", "Lead + feature matches total streams within tolerance.")

    solo_recalc = (df["solo"] / df["total"] * 100 - df["soloPct"]).abs()
    pct_bad = solo_recalc > PCT_TOL
    if pct_bad.any():
        log("warn", "pct-mismatch", f"{int(pct_bad.sum())} row(s) where '% of Solo Streams' does not match solo / total.", pct_bad.sum())
    else:
        passed("pct-recompute", "Stated solo and collaborative percentages match the stream columns.")

    # --- sanity notes -------------------------------------------------------
    singleton = (df["country"].value_counts() == 1).sum()
    log("info", "sparse-countries", f"{int(singleton)} of {df['country'].nunique()} countries have a single artist, so country averages for them describe one artist.", singleton)
    small_genres = (df["genre"].value_counts() < 5).sum()
    log("info", "small-genres", f"{int(small_genres)} of {df['genre'].nunique()} genres have fewer than 5 artists.", small_genres)

    # --- ids ---------------------------------------------------------------
    df = df.reset_index(drop=True)
    seen: dict[str, int] = {}
    ids = []
    for name in df["name"]:
        base = slugify(str(name))
        seen[base] = seen.get(base, 0) + 1
        ids.append(base if seen[base] == 1 else f"{base}-{seen[base]}")
    df.insert(0, "id", ids)

    summary = {
        "rawRows": int(raw_rows),
        "cleanRows": int(len(df)),
        "droppedRows": int(raw_rows - len(df)),
        "columns": int(len(COLUMN_MAP)),
        "missingValues": total_nulls,
    }
    return df, issues, checks, summary


def to_records(df: pd.DataFrame) -> list[dict]:
    records = []
    for row in df.to_dict(orient="records"):
        rec = {}
        for k, v in row.items():
            if pd.isna(v):
                rec[k] = None
            elif k in TEXT_FIELDS or k == "id":
                rec[k] = str(v)
            elif k == "debut":
                rec[k] = int(v)
            else:
                rec[k] = round(float(v), 4)
        records.append(rec)
    return records


def group_stats(df: pd.DataFrame, key: str) -> list[dict]:
    g = df.groupby(key)["total"].agg(["count", "sum", "mean", "median", "max"]).reset_index()
    g = g.sort_values("mean", ascending=False)
    return [
        {
            "name": str(r[key]),
            "artists": int(r["count"]),
            "total": round(float(r["sum"]), 2),
            "mean": round(float(r["mean"]), 2),
            "median": round(float(r["median"]), 2),
            "max": round(float(r["max"]), 2),
        }
        for _, r in g.iterrows()
    ]


def build_analysis(df: pd.DataFrame) -> dict:
    s = df["total"].to_numpy()
    solo, collab = float(df["solo"].sum()), float(df["collab"].sum())
    numeric = df[["debut", "total", "lead", "feature", "solo", "soloPct", "collab", "collabPct"]]
    corr = numeric.corr()
    top = df.sort_values("total", ascending=False).head(10)
    return {
        "summary": {
            "artists": int(len(df)),
            "totalStreams": round(float(s.sum()), 2),
            # population std (ddof=0) to match the original np.std call in analysis/spotify_analysis.py
            "mean": round(float(np.mean(s)), 2),
            "median": round(float(np.median(s)), 2),
            "min": round(float(np.min(s)), 2),
            "max": round(float(np.max(s)), 2),
            "std": round(float(np.std(s)), 2),
            "p90": round(float(np.percentile(s, 90)), 2),
            "genres": int(df["genre"].nunique()),
            "countries": int(df["country"].nunique()),
            "languages": int(df["language"].nunique()),
        },
        "soloVsCollab": {
            "solo": round(solo, 2),
            "collab": round(collab, 2),
            "soloShare": round(solo / (solo + collab) * 100, 4),
            "collabShare": round(collab / (solo + collab) * 100, 4),
        },
        "topArtists": [{"name": r["name"], "genre": r["genre"], "total": float(r["total"])} for _, r in top.iterrows()],
        "genres": group_stats(df, "genre"),
        "countries": group_stats(df, "country"),
        "languages": group_stats(df, "language"),
        "artistTypes": group_stats(df, "type"),
        "correlation": {
            "columns": list(corr.columns),
            "matrix": [[round(float(x), 4) for x in row] for row in corr.to_numpy()],
        },
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    try:
        df, issues, checks, summary = load_and_validate(args.input)
    except (FileNotFoundError, ValueError) as err:
        print(f"ERROR: {err}", file=sys.stderr)
        return 1

    args.output.mkdir(parents=True, exist_ok=True)
    records = to_records(df)
    analysis = build_analysis(df)
    digest = hashlib.sha256(args.input.read_bytes()).hexdigest()[:16]

    meta = {
        "dataset": {
            "file": args.input.name,
            "sha256": digest,
            "debutYearMin": int(df["debut"].min()),
            "debutYearMax": int(df["debut"].max()),
            "unit": "Stream counts are in millions.",
        },
        "validation": {"summary": summary, "issues": issues, "passedChecks": checks},
        "columns": COLUMN_DICTIONARY,
        "unavailable": UNAVAILABLE,
        "tolerances": {
            "soloCollabMillions": SOLO_COLLAB_TOL_M,
            "leadFeatureRelative": LEAD_FEATURE_TOL_REL,
            "percentagePoints": PCT_TOL,
        },
    }

    for name, payload in (("artists.json", records), ("analysis.json", analysis), ("meta.json", meta)):
        (args.output / name).write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f"Read {summary['rawRows']} rows, kept {summary['cleanRows']}.")
    for issue in issues:
        print(f"  [{issue['level']}] {issue['message']}")
    print(f"Wrote artists.json, analysis.json, meta.json to {args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

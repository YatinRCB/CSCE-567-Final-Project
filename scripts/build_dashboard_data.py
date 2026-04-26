from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
SOURCE_CSV = ROOT / "data" / "asaniczka-video-game-sales-2024" / "vgchartz-2024.csv"
OUT_JS = ROOT / "data" / "dashboard-data.js"
OUT_CSV = ROOT / "data" / "cleaned_dashboard_rows.csv"


NINTENDO = {
    "NES",
    "SNES",
    "N64",
    "GC",
    "Wii",
    "WiiU",
    "GB",
    "GBC",
    "GBA",
    "DS",
    "DSi",
    "DSiW",
    "3DS",
    "NS",
    "2DS",
    "VB",
    "FDS",
    "iQue",
}
PLAYSTATION = {"PS", "PS2", "PS3", "PS4", "PS5", "PSP", "PSV", "PSN", "OR"}
XBOX = {"XB", "X360", "XOne", "XS", "XBL"}
PC = {"PC", "MSD", "Linux", "OSX", "WinP", "BRW"}
MOBILE = {"iOS", "And", "Mob", "NGage"}
SEGA = {"GEN", "GG", "SCD", "S32X", "SAT", "DC", "MS"}
ATARI = {"2600", "5200", "7800", "AJ", "Lynx", "AST"}


def platform_family(console: str) -> str:
    if console in NINTENDO:
        return "Nintendo"
    if console in PLAYSTATION:
        return "PlayStation"
    if console in XBOX:
        return "Xbox"
    if console in PC:
        return "PC / Computer"
    if console in MOBILE:
        return "Mobile"
    if console in SEGA:
        return "Sega"
    if console in ATARI:
        return "Atari"
    return "Other"


def clean_text(value: object, fallback: str = "Unknown") -> str:
    if value is None or pd.isna(value):
        return fallback
    text = str(value).strip()
    return text if text else fallback


def js_number(value: object) -> float | None:
    if value is None or pd.isna(value):
        return None
    number = float(value)
    return round(number, 2)


def main() -> None:
    raw = pd.read_csv(SOURCE_CSV)
    raw["release_date"] = pd.to_datetime(raw["release_date"], errors="coerce")
    raw["release_year"] = raw["release_date"].dt.year

    numeric_cols = [
        "critic_score",
        "total_sales",
        "na_sales",
        "jp_sales",
        "pal_sales",
        "other_sales",
    ]
    for col in numeric_cols:
        raw[col] = pd.to_numeric(raw[col], errors="coerce")

    clean = raw[
        raw["release_year"].between(1971, 2024)
        & ~raw["console"].isin(["All", "Series"])
    ].copy()
    clean["release_year"] = clean["release_year"].astype(int)
    clean["platform_family"] = clean["console"].map(platform_family)
    clean["publisher"] = clean["publisher"].map(clean_text)
    clean["developer"] = clean["developer"].map(clean_text)
    clean["genre"] = clean["genre"].map(clean_text)
    clean["title"] = clean["title"].map(clean_text)

    clean.sort_values(["release_year", "title", "console"], inplace=True)

    region_cols = ["na_sales", "pal_sales", "jp_sales", "other_sales"]
    sales_rows = clean["total_sales"].notna()
    regional_rows = clean[region_cols].notna().any(axis=1)

    top_release_year = int(clean.groupby("release_year").size().idxmax())
    top_release_count = int(clean.groupby("release_year").size().max())
    top_sales_genre = (
        clean.groupby("genre")["total_sales"].sum(min_count=1).sort_values(ascending=False).index[0]
    )

    profile = {
        "generated_at": date.today().isoformat(),
        "source_file": "data/asaniczka-video-game-sales-2024/vgchartz-2024.csv",
        "source_name": "Kaggle: Video Game Sales 2024 by asaniczka, derived from VGChartz",
        "raw_rows": int(len(raw)),
        "usable_release_rows": int(len(clean)),
        "dropped_missing_release_date": int(raw["release_year"].isna().sum()),
        "dropped_aggregate_platform_rows": int(
            raw["console"].isin(["All", "Series"]).sum()
        ),
        "sales_rows": int(sales_rows.sum()),
        "regional_rows": int(regional_rows.sum()),
        "critic_score_rows": int(clean["critic_score"].notna().sum()),
        "first_year": int(clean["release_year"].min()),
        "last_year": int(clean["release_year"].max()),
        "total_reported_sales": round(float(clean["total_sales"].sum()), 2),
        "region_totals": {
            "North America": round(float(clean["na_sales"].sum()), 2),
            "PAL / Europe": round(float(clean["pal_sales"].sum()), 2),
            "Japan": round(float(clean["jp_sales"].sum()), 2),
            "Other": round(float(clean["other_sales"].sum()), 2),
        },
        "top_release_year": top_release_year,
        "top_release_count": top_release_count,
        "top_reported_sales_genre": top_sales_genre,
        "notes": [
            "Rows without usable release dates are excluded from time-based charts.",
            "All/Series aggregate rows are excluded so platform charts represent platform releases.",
            "Sales are lifetime reported sales for games released in a year, not annual industry sales.",
            "Sales charts include only records with reported sales values.",
        ],
    }

    top_covers = []
    cover_rows = clean[clean["total_sales"].notna() & clean["img"].notna()].sort_values(
        "total_sales", ascending=False
    ).head(12)
    for row in cover_rows.itertuples(index=False):
        img = clean_text(getattr(row, "img"), "")
        if img.startswith("/"):
            img = "https://www.vgchartz.com" + img
        top_covers.append(
            {
                "title": row.title,
                "genre": row.genre,
                "console": row.console,
                "sales": js_number(row.total_sales),
                "img": img,
            }
        )

    rows = []
    for idx, row in enumerate(clean.itertuples(index=False), start=1):
        rows.append(
            {
                "id": idx,
                "t": row.title,
                "c": row.console,
                "f": row.platform_family,
                "g": row.genre,
                "p": row.publisher,
                "d": row.developer,
                "y": int(row.release_year),
                "s": js_number(row.total_sales),
                "na": js_number(row.na_sales),
                "pal": js_number(row.pal_sales),
                "jp": js_number(row.jp_sales),
                "oth": js_number(row.other_sales),
                "score": js_number(row.critic_score),
            }
        )

    output = {
        "profile": profile,
        "genres": sorted(clean["genre"].dropna().unique().tolist()),
        "platformFamilies": [
            "Nintendo",
            "PlayStation",
            "Xbox",
            "PC / Computer",
            "Mobile",
            "Sega",
            "Atari",
            "Other",
        ],
        "covers": top_covers,
        "rows": rows,
    }

    OUT_JS.write_text(
        "window.GAME_DATA = "
        + json.dumps(output, ensure_ascii=True, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )

    export_cols = [
        "title",
        "console",
        "platform_family",
        "genre",
        "publisher",
        "developer",
        "release_year",
        "critic_score",
        "total_sales",
        "na_sales",
        "pal_sales",
        "jp_sales",
        "other_sales",
    ]
    clean[export_cols].to_csv(OUT_CSV, index=False)

    print(f"Wrote {OUT_JS.relative_to(ROOT)} with {len(rows):,} cleaned rows")
    print(f"Wrote {OUT_CSV.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Generate firmware/SafeHalo/DashboardAssets.h from data/{index.html,styles.css,app.js}."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_FILE = ROOT / "firmware" / "SafeHalo" / "DashboardAssets.h"

ASSETS = [
    ("DASHBOARD_INDEX_HTML", DATA_DIR / "index.html"),
    ("DASHBOARD_STYLES_CSS", DATA_DIR / "styles.css"),
    ("DASHBOARD_APP_JS", DATA_DIR / "app.js"),
]


def to_raw_literal(name: str, text: str) -> str:
    delim = "SAFEHALO_ASSET"
    while f"){delim}\"" in text:
        delim += "_X"
    return f'static const char {name}[] PROGMEM = R"{delim}(\n{text}\n){delim}";\n'


def main() -> None:
    parts = [
        "#ifndef SAFEHALO_DASHBOARD_ASSETS_H",
        "#define SAFEHALO_DASHBOARD_ASSETS_H",
        "",
        "#include <Arduino.h>",
        "#include <pgmspace.h>",
        "",
        "// Auto-generated from data/ by tools/build_dashboard_header.py",
        "",
    ]
    for symbol, path in ASSETS:
        content = path.read_text(encoding="utf-8")
        parts.append(to_raw_literal(symbol, content))
    parts.append("#endif // SAFEHALO_DASHBOARD_ASSETS_H\n")
    OUT_FILE.write_text("\n".join(parts), encoding="utf-8")
    print(f"Wrote {OUT_FILE} ({OUT_FILE.stat().st_size} bytes)")


if __name__ == "__main__":
    main()

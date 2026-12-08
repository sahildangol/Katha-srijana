#!/usr/bin/env python3
"""Generate src/reusable/worldGeometry.ts from Natural Earth 1:110m countries.

Usage:
  python3 scripts/gen_worldmap.py \
    --geojson assets/graphics/natural-earth/ne_110m_admin_0_countries.geojson \
    --out src/reusable/worldGeometry.ts
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

W, H = 1000.0, 560.0
LAT_TOP, LAT_BOT = 84.0, -58.0
LON_L, LON_R = -180.0, 180.0

BANK_NODES = [
    ("US", -98, 39), ("UK", -1.5, 52.5), ("EU", 10, 51), ("CH", 8.2, 46.8),
    ("JP", 138, 36), ("CN", 104, 35), ("IN", 78, 22), ("BR", -47, -15),
    ("ZA", 24, -29), ("AU", 134, -25),
]


def project(lon: float, lat: float) -> tuple[float, float]:
    return (lon - LON_L) / (LON_R - LON_L) * W, (LAT_TOP - lat) / (LAT_TOP - LAT_BOT) * H


def ring_path(ring: list) -> str:
    return "M" + "L".join(f"{project(lon, lat)[0]:.1f},{project(lon, lat)[1]:.1f}" for lon, lat in ring) + "Z"


def geometry_path(geom: dict) -> str:
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    return "".join(ring_path(ring) for poly in polys for ring in poly if len(ring) >= 4)

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--geojson", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    src = json.loads(args.geojson.read_text())
    land, russia, ukraine = [], [], []
    for feature in src["features"]:
        name = feature["properties"].get("ADMIN") or feature["properties"].get("SOVEREIGNT")
        path = geometry_path(feature["geometry"])
        if name == "Russia":
            russia.append(path)
        elif name == "Ukraine":
            ukraine.append(path)
        else:
            land.append(path)

    out = "// Natural Earth 1:110m countries (public domain). Equirectangular.\n"
    out += "// Generated with scripts/gen_worldmap.py. Source: assets/graphics/natural-earth/.\n"
    out += "export const WORLD_W = 1000;\nexport const WORLD_H = 560;\n"
    out += f"export const landPath = `{''.join(land)}`;\n"
    out += f"export const russiaPath = `{''.join(russia)}`;\n"
    out += f"export const ukrainePath = `{''.join(ukraine)}`;\n"
    out += "export const bankNodes = [\n"
    for label, lon, lat in BANK_NODES:
        x, y = project(lon, lat)
        out += f"  {{ label: '{label}', x: {x:.1f}, y: {y:.1f} }},\n"
    out += "];\n"
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(out)
    print(f"wrote {args.out} ({len(out)} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

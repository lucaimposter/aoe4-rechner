#!/usr/bin/env bash
# Holt die neuesten Spieldaten und baut die fertige Website nach dist/
set -euo pipefail
rm -rf dist data; mkdir -p dist data
git clone -q --depth 50 --filter=blob:none --no-checkout https://github.com/aoe4world/data data/repo
git -C data/repo show HEAD:units/all.json > data/units.json
git -C data/repo show HEAD:technologies/all.json > data/technologies.json
git -C data/repo log --format=%s | grep -oE '[0-9]+\.[0-9]+\.[0-9]{3,}' | head -1 > data/patch.txt || true
[ -s data/patch.txt ] || echo "unbekannt" > data/patch.txt
python3 build/units.py
node build/combos.js 2>/dev/null
node build/gegner.js
node build/pruefen.js
node build/pages.js

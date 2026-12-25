#!/usr/bin/env bash
# Build the website into one flat folder, ready for Cloudflare Pages.
# In the repo every game has its own folder; <game>/index.html becomes <game>.html, served at /<game>.
# Usage: ./build.sh <outdir>      (<outdir> is emptied first)
# IMPRINT_OWNER="name, place" goes into the imprint; without it the page says that it is not configured.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:?usage: build.sh <outdir>}"
games=(jahreshauptversammlung zufahrt laesterrunde sessel gartenzaun manfred landesgericht schnitzeljagd)
node "$here/clubabend/tools/build.mjs" "$out"         # empties <outdir> first
mv "$out/index.html" "$out/schnitzelabend.html"       # the Clubabend lives at /schnitzelabend
for g in "${games[@]}"; do
  cp "$here/$g/index.html" "$out/$g.html"
  cp "$here/$g/$g-og.jpg" "$out/"
done
cp "$here"/start/*.html "$here"/start/og.jpg "$here"/shared/*.woff2 "$out/"
IMPRINT_OWNER="${IMPRINT_OWNER:-nicht konfiguriert}" node - "$out/index.html" <<'JS'
const fs = require('node:fs'), file = process.argv[2], html = fs.readFileSync(file, 'utf8');
const owner = process.env.IMPRINT_OWNER.trim().replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
if (!html.includes('{{IMPRINT_OWNER}}')) throw new Error('no {{IMPRINT_OWNER}} in start/index.html');
fs.writeFileSync(file, html.replaceAll('{{IMPRINT_OWNER}}', () => owner));
JS
echo "$(ls "$out" | wc -l) files in $out"

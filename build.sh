#!/usr/bin/env bash
# Build the website into one flat folder, ready for Cloudflare Pages.
# In the repo every game has its own folder; <game>/index.html becomes <game>.html, served at /<game>.
# Usage: ./build.sh <outdir>      (<outdir> is emptied first)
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
echo "$(ls "$out" | wc -l) files in $out"

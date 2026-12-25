#!/usr/bin/env bash
# Build the two upload sets for afc-spittal.at (Cloudflare Workers static assets):
#   <outdir>/main  worker `schnitzelabend`: start page, all games except the Schnitzeljagd
#   <outdir>/jagd  worker `afcschnitzel`: Schnitzeljagd (/schnitzeljagd*)
# In the repo every game has its own folder; the upload sets are flat (<game>/index.html -> <game>.html).
# An upload replaces all assets of a worker, so always upload a whole set.
# Usage: ./build.sh <outdir>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:?usage: build.sh <outdir>}"
games=(jahreshauptversammlung zufahrt laesterrunde sessel gartenzaun manfred landesgericht)
mkdir -p "$out/jagd"
node "$here/clubabend/tools/build.mjs" "$out/main"             # empties <outdir>/main first
mv "$out/main/index.html" "$out/main/schnitzelabend.html"      # the Clubabend lives at /schnitzelabend
for g in "${games[@]}"; do
  cp "$here/$g/index.html" "$out/main/$g.html"
  cp "$here/$g/$g-og.jpg" "$out/main/"
done
cp "$here"/start/index.html "$here"/start/og.jpg "$here"/shared/*.woff2 "$out/main/"
cp "$here"/schnitzeljagd/* "$out/jagd/"
echo "main: $(ls "$out/main" | wc -l) files, jagd: $(ls "$out/jagd" | wc -l) files"

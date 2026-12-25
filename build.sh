#!/usr/bin/env bash
# Build the two upload sets for afc-spittal.at (Cloudflare Workers static assets):
#   <outdir>/main  worker `schnitzelabend`: start page, all single-file games, the Clubabend as schnitzelabend.html
#   <outdir>/jagd  worker `afcschnitzel`: Schnitzeljagd (/schnitzeljagd*)
# An upload replaces all assets of a worker, so always upload a whole set, flat.
# Usage: ./build.sh <outdir>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:?usage: build.sh <outdir>}"
mkdir -p "$out/jagd"
node "$here/clubabend/tools/build.mjs" "$out/main"
mv "$out/main/index.html" "$out/main/schnitzelabend.html"
cp "$here"/site/*.html "$here"/site/*.jpg "$here"/site/*.woff2 "$out/main/"
cp "$here"/schnitzeljagd/* "$out/jagd/"
echo "main: $(ls "$out/main" | wc -l) files, jagd: $(ls "$out/jagd" | wc -l) files"

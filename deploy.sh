#!/usr/bin/env bash
# Build and upload both Cloudflare workers of afc-spittal.at. Domains and routes stay as they are.
# Needs a login once: npx wrangler@4 login --scopes account:read user:read workers_scripts:write
# A CLOUDFLARE_API_TOKEN in the environment is ignored, so that a token for something else does not get in the way.
# Usage: ./deploy.sh [--dry-run]
set -euo pipefail
unset CLOUDFLARE_API_TOKEN
here="$(cd "$(dirname "$0")" && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
"$here/build.sh" "$tmp/out"
cp "$tmp/out/jagd/index.html" "$tmp/out/jagd/schnitzeljagd.html"     # served at /schnitzeljagd
for w in main:schnitzelabend jagd:afcschnitzel; do
  dir="${w%%:*}"; name="${w##*:}"
  cat > "$tmp/$dir.json" <<J
{ "name": "$name", "compatibility_date": "2026-12-01", "workers_dev": true, "preview_urls": true,
  "assets": { "directory": "./out/$dir" } }
J
  (cd "$tmp" && npx -y wrangler@4 deploy -c "$dir.json" "$@")
done

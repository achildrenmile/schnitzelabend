#!/usr/bin/env bash
# Build, check and upload both Cloudflare workers of afc-spittal.at. Domains and routes stay as they are.
# Normally GitHub does this after every merge to main (.github/workflows/site.yml). By hand:
# Needs a login once: npx wrangler@4 login --scopes account:read user:read workers_scripts:write
# By hand a CLOUDFLARE_API_TOKEN in the environment is ignored, it may be meant for something else.
# Usage: ./deploy.sh [--dry-run]
set -euo pipefail
[ -n "${GITHUB_ACTIONS:-}" ] || unset CLOUDFLARE_API_TOKEN
here="$(cd "$(dirname "$0")" && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
"$here/build.sh" "$tmp/out"
node "$here/tools/check.mjs" "$tmp/out"
cp "$tmp/out/jagd/index.html" "$tmp/out/jagd/schnitzeljagd.html"     # served at /schnitzeljagd
for w in main:schnitzelabend jagd:afcschnitzel; do
  dir="${w%%:*}"; name="${w##*:}"
  cat > "$tmp/$dir.json" <<J
{ "name": "$name", "compatibility_date": "2026-12-01", "workers_dev": true, "preview_urls": true,
  "assets": { "directory": "./out/$dir" } }
J
  (cd "$tmp" && npx -y wrangler@4.177.0 deploy -c "$dir.json" "$@")
done
case " $* " in *" --dry-run "*) ;; *) node "$here/tools/check.mjs" "$tmp/out" --live ;; esac

#!/usr/bin/env bash
# Build, check and upload https://schnitzelarcade.pages.dev (Cloudflare Pages project "schnitzelarcade").
# Normally GitHub does this after every merge to main (.github/workflows/site.yml). By hand:
# Needs a login once: npx wrangler@4 login --scopes account:read user:read pages:write
# By hand a CLOUDFLARE_API_TOKEN in the environment is ignored, it may be meant for something else.
# Usage: IMPRINT_OWNER="name, place" ./deploy.sh
set -euo pipefail
[[ "${IMPRINT_OWNER:-}" =~ [^[:space:]] ]] || { echo "IMPRINT_OWNER is not set: the site must not go live without an imprint" >&2; exit 1; }
export IMPRINT_OWNER
[ -n "${GITHUB_ACTIONS:-}" ] || unset CLOUDFLARE_API_TOKEN
here="$(cd "$(dirname "$0")" && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
project=schnitzelarcade
wrangler() { (cd "$tmp" && npx -y wrangler@4.177.0 "$@"); }
"$here/build.sh" "$tmp/site"
node "$here/tools/check.mjs" "$tmp/site"
wrangler pages project list | grep -qw "$project" || wrangler pages project create "$project" --production-branch main
wrangler pages deploy "$tmp/site" --project-name "$project" --branch main --commit-dirty=true
node "$here/tools/check.mjs" "$tmp/site" --live

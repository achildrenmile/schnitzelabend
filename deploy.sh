#!/usr/bin/env bash
# Build, check and upload https://schnitzelarcade.pages.dev (Cloudflare Pages project "schnitzelarcade").
# Normally GitHub does this after every merge to main (.github/workflows/site.yml). By hand:
# Needs a login once: npx wrangler@4 login --scopes account:read user:read pages:write
# By hand a CLOUDFLARE_API_TOKEN in the environment is ignored, it may be meant for something else.
# Usage: ./deploy.sh
set -euo pipefail
[ -n "${GITHUB_ACTIONS:-}" ] || unset CLOUDFLARE_API_TOKEN
here="$(cd "$(dirname "$0")" && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
project=schnitzelarcade
wrangler() { (cd "$tmp" && npx -y wrangler@4.177.0 "$@"); }
"$here/build.sh" "$tmp/site"
node "$here/tools/check.mjs" "$tmp/site"
wrangler pages project list | grep -qw "$project" || wrangler pages project create "$project" --production-branch main
wrangler pages deploy "$tmp/site" --project-name "$project" --branch main --commit-dirty=true
node "$here/tools/check.mjs" "$tmp/site" --live

#!/bin/sh
# Builds the upload package: ../events-hub-cms-deploy-<date>.zip
# Unzip it INTO public_html/events/ (or a test folder). It contains a fresh one-time setup key in _app/setup.key.
set -e
cd "$(dirname "$0")/.."
ROOT="$(pwd)"
OUT="$ROOT/../events-hub-cms-deploy-$(date +%Y-%m-%d).zip"
node "$ROOT/tools/sync.mjs" >/dev/null
(cd "$ROOT/../web" && node scripts/export-content.mjs >/dev/null)
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
rsync -a --exclude '.DS_Store' --exclude '_data/' --exclude 'assets/uploads/' --exclude '_app/setup.key' "$ROOT/public/" "$STAGE/"
KEY="$(LC_ALL=C tr -dc 'a-z0-9' </dev/urandom | head -c 24)"
printf '%s\n' "$KEY" > "$STAGE/_app/setup.key"
rm -f "$OUT"
(cd "$STAGE" && zip -qr "$OUT" . -x '*.DS_Store')
echo "built: $OUT ($(du -h "$OUT" | cut -f1)); setup key is inside the zip at _app/setup.key"

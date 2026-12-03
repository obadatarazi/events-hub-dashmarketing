#!/bin/sh
# Local test server: http://127.0.0.1:8099/events/  (data in .devdata/, untracked)
cd "$(dirname "$0")/.." || exit 1
ROOT="$(pwd)"
WWW="$ROOT/.devwww"
mkdir -p "$WWW" "$ROOT/.devdata"
[ -e "$WWW/events" ] || ln -s "$ROOT/public" "$WWW/events"
export EVENTS_DATA_DIR="$ROOT/.devdata"
exec php -S 127.0.0.1:${PORT:-8099} -t "$WWW" "$ROOT/tools/dev-router.php"

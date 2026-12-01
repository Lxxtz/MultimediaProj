#!/usr/bin/env sh
set -eu

PORT="${PORT:-3000}"
SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$SCRIPT_DIR"

if command -v node >/dev/null 2>&1; then
  echo "Starting PageCraft with Node.js at http://localhost:$PORT ..."
  exec env PORT="$PORT" HOST="0.0.0.0" node server.js
elif command -v python3 >/dev/null 2>&1; then
  echo "Starting PageCraft with Python 3 at http://localhost:$PORT ..."
  exec python3 -m http.server "$PORT" --bind 0.0.0.0
elif command -v python >/dev/null 2>&1; then
  echo "Starting PageCraft with Python at http://localhost:$PORT ..."
  exec python -m http.server "$PORT" --bind 0.0.0.0
else
  echo "Neither Node.js nor Python found. Opening index.html directly in browser..."
  if command -v open >/dev/null 2>&1; then
    open "$SCRIPT_DIR/index.html"
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$SCRIPT_DIR/index.html"
  else
    echo "Open this file in any browser: $SCRIPT_DIR/index.html"
  fi
fi

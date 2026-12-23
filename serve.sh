#!/bin/sh
# Serve the project over HTTP exactly like GitHub Pages does (static files).
# Usage: ./serve.sh [port]   (default port: 9627)
cd "$(dirname "$0")" || exit 1
PORT="${1:-${PORT:-9627}}"
echo "Serving at http://localhost:$PORT/"
exec python3 -m http.server "$PORT"

#!/usr/bin/env bash
# Serve OCR Reader locally and open it in Google Chrome.
# Usage: ./run.sh [port]   (default 8000)
set -euo pipefail

cd "$(dirname "$0")"
PORT="${1:-8000}"

port_in_use() {
  (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null
}

# If the port is taken, use the next free one
while port_in_use "$PORT"; do
  echo "Cổng $PORT đang bận, thử $((PORT + 1))…"
  PORT=$((PORT + 1))
done
URL="http://localhost:${PORT}"

python3 -m http.server "$PORT" --bind 127.0.0.1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null' EXIT INT TERM

# Wait until the server is up (max ~5s)
for _ in $(seq 1 50); do
  curl -s -o /dev/null "$URL" && break
  sleep 0.1
done

open_browser() {
  for b in google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$b" >/dev/null 2>&1; then
      "$b" --new-tab "$URL" >/dev/null 2>&1 &
      return
    fi
  done
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
  elif command -v open >/dev/null 2>&1; then
    open "$URL"
  else
    echo "Mở trình duyệt tại: $URL"
  fi
}

open_browser
echo "OCR Reader đang chạy tại $URL  (Ctrl+C để dừng)"
wait "$SERVER_PID"

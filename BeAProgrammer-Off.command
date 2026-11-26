#!/usr/bin/env bash
# Be A Programmer - macOS "Off" button. Double-click in Finder.
ROOT="$(cd "$(dirname "$0")" && pwd)"
RUN="$ROOT/.run"

echo "Stopping Be A Programmer (backend + frontend)..."
for name in backend frontend; do
  if [ -f "$RUN/$name.pid" ]; then
    pid="$(cat "$RUN/$name.pid")"
    pkill -TERM -P "$pid" 2>/dev/null
    kill -TERM "$pid" 2>/dev/null
    rm -f "$RUN/$name.pid"
  fi
done
# catch anything still listening (e.g. vite started by npm, or a manual start)
for port in 8095 5178; do
  pids="$(lsof -nP -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null)"
  [ -n "$pids" ] && kill -TERM $pids 2>/dev/null
done
sleep 2
for port in 8095 5178; do
  pids="$(lsof -nP -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null)"
  [ -n "$pids" ] && kill -KILL $pids 2>/dev/null
done
echo "Be A Programmer is stopped. Your data is safe in backend/data."

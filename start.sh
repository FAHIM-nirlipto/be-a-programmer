#!/usr/bin/env bash
# Be A Programmer - start backend (8095) and frontend (5178). Ctrl+C stops both.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
JAR="$ROOT/backend/target/be-a-programmer-backend-1.0.0-SNAPSHOT.jar"
if [ ! -f "$JAR" ] || [ ! -d "$ROOT/frontend/node_modules" ]; then "$ROOT/setup.sh"; fi
if [ -f "$ROOT/.env" ]; then set -a; . "$ROOT/.env"; set +a; fi

echo "Starting the backend on http://localhost:8095 (log: backend/run.log)..."
(cd "$ROOT/backend" && java -jar "$JAR" > run.log 2>&1) &
BACKEND=$!
echo "Starting the frontend on http://localhost:5178..."
(cd "$ROOT/frontend" && npm run dev > ../frontend-dev.log 2>&1) &
FRONTEND=$!
cleanup() { echo; echo "Stopping..."; kill "$BACKEND" "$FRONTEND" 2>/dev/null || true; pkill -P "$FRONTEND" 2>/dev/null || true; }
trap cleanup EXIT INT TERM

echo "Waiting for the backend (the first start can take a minute)..."
for _ in $(seq 1 120); do
  if curl -fs http://localhost:8095/actuator/health >/dev/null 2>&1; then break; fi
  kill -0 "$BACKEND" 2>/dev/null || { echo "Backend failed to start:"; tail -n 25 "$ROOT/backend/run.log"; exit 1; }
  sleep 2
done
echo
echo "Be A Programmer is running: http://localhost:5178"
echo "Demo accounts: learner / learner12345   admin / admin12345"
echo "API docs: http://localhost:8095/swagger-ui.html"
(command -v xdg-open >/dev/null && xdg-open http://localhost:5178) || (command -v open >/dev/null && open http://localhost:5178) || true
wait "$BACKEND"

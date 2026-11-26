#!/usr/bin/env bash
# Be A Programmer - macOS "On" button. Double-click in Finder.
# Starts backend (8095) and frontend (5178) in the background; they keep running after this window closes.
# Stop them with BeAProgrammer-Off.command.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
RUN="$ROOT/.run"
JAR="$ROOT/backend/target/be-a-programmer-backend-1.0.0-SNAPSHOT.jar"
mkdir -p "$RUN"
cd "$ROOT"

echo "Be A Programmer - starting (first start can take 1-3 minutes)..."
echo

port_in_use() { lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }

if [ ! -f "$JAR" ] || [ ! -d "$ROOT/frontend/node_modules" ]; then
  echo "First run: building backend and installing frontend..."
  bash "$ROOT/setup.sh" || { echo; echo "Setup failed. Fix the problem above and double-click again."; read -n 1 -s -r -p "Press any key to close..."; exit 1; }
fi
if [ -f "$ROOT/.env" ]; then set -a; . "$ROOT/.env"; set +a; fi

if port_in_use 8095; then
  echo "Backend already running on 8095."
else
  echo "Starting backend on http://localhost:8095 (log: backend/run.log)..."
  (cd "$ROOT/backend" && nohup java -jar "$JAR" > run.log 2>&1 & echo $! > "$RUN/backend.pid")
fi

if port_in_use 5178; then
  echo "Frontend already running on 5178."
else
  echo "Starting frontend on http://localhost:5178 (log: frontend-dev.log)..."
  (cd "$ROOT/frontend" && nohup npm run dev > ../frontend-dev.log 2>&1 & echo $! > "$RUN/frontend.pid")
fi

echo
echo "Waiting for the backend..."
ok=0
for _ in $(seq 1 120); do
  if curl -fs http://localhost:8095/actuator/health >/dev/null 2>&1; then ok=1; break; fi
  sleep 2
done
echo
if [ "$ok" -eq 1 ]; then
  echo "Be A Programmer is running: http://localhost:5178"
  echo "Demo accounts: learner / learner12345   admin / admin12345"
  open http://localhost:5178
else
  echo "Backend did not come up in 4 minutes. Last log lines:"
  tail -n 25 "$ROOT/backend/run.log" 2>/dev/null
fi
echo
echo "You can close this window. Use BeAProgrammer-Off.command to stop."

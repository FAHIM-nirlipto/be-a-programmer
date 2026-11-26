#!/usr/bin/env bash
# Be A Programmer - one-time setup for Linux and macOS. Safe to run again.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
ok()   { printf '  \033[32m[ok]\033[0m %s\n' "$1"; }
warn() { printf '  \033[33m[!] \033[0m %s\n' "$1"; }
fail() { printf '  \033[31m[x] \033[0m %s\n' "$1"; }

echo; echo "Be A Programmer - setup"; echo
missing=0
if command -v java >/dev/null 2>&1; then
  v=$(java -version 2>&1 | head -n1)
  major=$(echo "$v" | sed -E 's/.*version "([0-9]+).*/\1/')
  if [ "${major:-0}" -ge 21 ]; then ok "Java: $v"; else fail "Java 21+ required, found: $v"; missing=1; fi
else fail "Java 21 (JDK) not found - see docs/LINUX_SETUP.md"; missing=1; fi
if command -v mvn >/dev/null 2>&1; then ok "Maven: $(mvn -v | head -n1)"; else fail "Maven 3.9+ not found"; missing=1; fi
if command -v node >/dev/null 2>&1; then ok "Node.js: $(node --version)"; else fail "Node.js 20+ not found"; missing=1; fi
if command -v python3 >/dev/null 2>&1; then ok "Python: $(python3 --version) (runs Python and SQL exercises)"
else warn "Python 3 not found - Python and SQL exercises will show 'runtime not available'."; fi
if command -v docker >/dev/null 2>&1; then ok "Docker found (optional: EXECUTION_MODE=docker)"
else warn "Docker not found - code runs in local sandboxed processes."; fi
[ "$missing" -eq 0 ] || { echo; fail "Install the missing tools above, then run ./setup.sh again."; exit 1; }

echo; echo "Building the backend (first time downloads dependencies)..."
(cd "$ROOT/backend" && mvn -q -DskipTests package)
ok "Backend built"
echo; echo "Installing the frontend..."
(cd "$ROOT/frontend" && npm install --no-audit --no-fund)
ok "Frontend installed"
[ -f "$ROOT/.env" ] || { cp "$ROOT/.env.example" "$ROOT/.env"; ok "Created .env from .env.example"; }
if command -v python3 >/dev/null 2>&1; then python3 "$ROOT/scripts/validate_curriculum.py" | tail -n1; fi
echo; ok "Setup complete. Start with: ./start.sh"

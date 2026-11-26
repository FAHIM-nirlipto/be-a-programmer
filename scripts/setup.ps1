# Be A Programmer - one-time setup for Windows (PowerShell 5.1+).
# Checks the tools, builds the backend and installs the frontend. Safe to run again.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
. "$PSScriptRoot\env.ps1"

function Ok($m) { Write-Host "  [ok] $m" -ForegroundColor Green }
function Warn($m) { Write-Host "  [!]  $m" -ForegroundColor Yellow }
function Fail($m) { Write-Host "  [x]  $m" -ForegroundColor Red }

Write-Host "`nBe A Programmer - setup`n" -ForegroundColor Cyan
$missing = $false

if (Get-Command java -ErrorAction SilentlyContinue) {
    $v = (& java -version 2>&1 | Select-Object -First 1).ToString()
    if ($v -match '"(\d+)') { if ([int]$Matches[1] -ge 21) { Ok "Java: $v" } else { Fail "Java 21+ required, found: $v"; $missing = $true } }
} else { Fail "Java 21 (JDK) not found. See docs/WINDOWS_SETUP.md"; $missing = $true }

if (Get-Command mvn -ErrorAction SilentlyContinue) { Ok "Maven: $((& mvn -v | Select-Object -First 1))" }
else { Fail "Maven 3.9+ not found. See docs/WINDOWS_SETUP.md"; $missing = $true }

if (Get-Command node -ErrorAction SilentlyContinue) { Ok "Node.js: $(& node --version)" }
else { Fail "Node.js 20+ not found. See docs/WINDOWS_SETUP.md"; $missing = $true }

$py = $null
foreach ($c in "python", "py") {
    if (Get-Command $c -ErrorAction SilentlyContinue) {
        $out = (& $c --version 2>&1).ToString()
        if ($out -match "Python 3") { $py = $c; Ok "Python: $out (runs Python and SQL exercises)"; break }
    }
}
if (-not $py) { Warn "Python 3 not found - Python and SQL exercises will show 'runtime not available'." }

if (Get-Command docker -ErrorAction SilentlyContinue) { Ok "Docker found (optional: EXECUTION_MODE=docker for container isolation)" }
else { Warn "Docker not found - code runs in local sandboxed processes (fine for learning on your own PC)." }

if ($missing) { Write-Host "`nInstall the missing tools above, then run setup again.`n" -ForegroundColor Red; exit 1 }

Write-Host "`nBuilding the backend (first time downloads dependencies, a few minutes)..." -ForegroundColor Cyan
Push-Location "$Root\backend"
& mvn -q -DskipTests package
if ($LASTEXITCODE -ne 0) { Pop-Location; Fail "Backend build failed"; exit 1 }
Pop-Location
Ok "Backend built: backend\target\be-a-programmer-backend-1.0.0-SNAPSHOT.jar"

Write-Host "`nInstalling the frontend..." -ForegroundColor Cyan
Push-Location "$Root\frontend"
& npm install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { Pop-Location; Fail "npm install failed"; exit 1 }
Pop-Location
Ok "Frontend installed"

if (-not (Test-Path "$Root\.env") -and (Test-Path "$Root\.env.example")) {
    Copy-Item "$Root\.env.example" "$Root\.env"
    Ok "Created .env from .env.example (edit it to enable an AI provider)"
}

if ($py) {
    Write-Host "`nValidating the curriculum (structure only)..." -ForegroundColor Cyan
    & $py "$Root\scripts\validate_curriculum.py" | Select-Object -Last 1
}
Write-Host "`nSetup complete. Start the academy with:  start.bat`n" -ForegroundColor Green

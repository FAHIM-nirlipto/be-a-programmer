# Be A Programmer - start the backend (port 8095) and the frontend (port 5178), then open the browser.
# Close this window (or press Ctrl+C) to stop both.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
. "$PSScriptRoot\env.ps1"

$jar = "$Root\backend\target\be-a-programmer-backend-1.0.0-SNAPSHOT.jar"
if (-not (Test-Path $jar) -or -not (Test-Path "$Root\frontend\node_modules")) {
    Write-Host "First run detected - running setup..." -ForegroundColor Cyan
    & "$PSScriptRoot\setup.ps1"
    if ($LASTEXITCODE -ne 0) { exit 1 }
}

function PortBusy($port) { return [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) }
if (PortBusy 8095) { Write-Host "Port 8095 is already in use - is the backend already running?" -ForegroundColor Yellow }
if (PortBusy 5178) { Write-Host "Port 5178 is already in use - is the frontend already running?" -ForegroundColor Yellow }

Write-Host "Starting the backend on http://localhost:8095 (log: backend\run.log) ..." -ForegroundColor Cyan
$backend = Start-Process -FilePath "java" -ArgumentList "-jar", "`"$jar`"" -WorkingDirectory "$Root\backend" `
    -RedirectStandardOutput "$Root\backend\run.log" -RedirectStandardError "$Root\backend\run.err" -WindowStyle Hidden -PassThru

Write-Host "Starting the frontend on http://localhost:5178 ..." -ForegroundColor Cyan
$frontend = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "npm run dev" -WorkingDirectory "$Root\frontend" -WindowStyle Hidden -PassThru

Write-Host "Waiting for the backend to be ready (the first start can take 1-2 minutes)..."
$ready = $false
for ($i = 0; $i -lt 120; $i++) {
    try { $h = Invoke-RestMethod "http://localhost:8095/actuator/health" -TimeoutSec 2; if ($h.status -eq "UP") { $ready = $true; break } } catch { }
    if ($backend.HasExited) { break }
    Start-Sleep -Seconds 2
}
if (-not $ready) {
    Write-Host "The backend did not start. Last log lines:" -ForegroundColor Red
    Get-Content "$Root\backend\run.log" -Tail 25
    Stop-Process -Id $frontend.Id -ErrorAction SilentlyContinue
    exit 1
}
Write-Host "`nBe A Programmer is running:  http://localhost:5178" -ForegroundColor Green
Write-Host "Demo accounts: learner / learner12345   admin / admin12345   (or create your own)"
Write-Host "API docs: http://localhost:8095/swagger-ui.html"
Write-Host "Press Ctrl+C or close this window to stop.`n"
Start-Process "http://localhost:5178"
try {
    while (-not $backend.HasExited) { Start-Sleep -Seconds 2 }
} finally {
    Write-Host "Stopping..."
    Stop-Process -Id $backend.Id -ErrorAction SilentlyContinue
    Get-CimInstance Win32_Process -Filter "ParentProcessId=$($frontend.Id)" -ErrorAction SilentlyContinue |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Stop-Process -Id $frontend.Id -ErrorAction SilentlyContinue
}

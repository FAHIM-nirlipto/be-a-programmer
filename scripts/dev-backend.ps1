# Starts the Be A Programmer backend in the background (port 8095) and returns.
# Builds the jar first if it does not exist yet. Used by F:\local-dev (BeAProgrammer-On.cmd).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
. "$PSScriptRoot\env.ps1"

$jar = "$Root\backend\target\be-a-programmer-backend-1.0.0-SNAPSHOT.jar"
if (-not (Test-Path $jar)) {
    Write-Host "Building the backend (one time)..."
    Push-Location "$Root\backend"
    & mvn -q -DskipTests package
    Pop-Location
    if (-not (Test-Path $jar)) { throw "Backend build failed - run setup.bat to see the error." }
}
$java = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME "bin\java.exe" } else { "java" }
Start-Process -FilePath $java -ArgumentList "-jar", "`"$jar`"" -WorkingDirectory "$Root\backend" `
    -RedirectStandardOutput "$Root\backend\run.log" -RedirectStandardError "$Root\backend\run.err" -WindowStyle Hidden
Write-Host "Backend starting (log: $Root\backend\run.log)"

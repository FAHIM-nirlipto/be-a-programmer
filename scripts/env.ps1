# Dot-source me: . .\scripts\env.ps1
# Puts a JDK and Maven on PATH when they are not already there (portable installs under %USERPROFILE%\tools are
# detected automatically), and loads settings from the repository's .env file into this PowerShell session.
$Root = Split-Path -Parent $PSScriptRoot

if (-not (Get-Command java -ErrorAction SilentlyContinue) -or -not $env:JAVA_HOME) {
    $jdk = Get-ChildItem "$env:USERPROFILE\tools" -Directory -Filter "jdk-21*" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($jdk) { $env:JAVA_HOME = $jdk.FullName; $env:PATH = "$($jdk.FullName)\bin;$env:PATH" }
}
if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
    $mvn = Get-ChildItem "$env:USERPROFILE\tools" -Directory -Filter "apache-maven-*" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($mvn) { $env:PATH = "$($mvn.FullName)\bin;$env:PATH" }
}

$envFile = Join-Path $Root ".env"
if (Test-Path $envFile) {
    foreach ($line in Get-Content $envFile) {
        if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$' -and $line -notmatch '^\s*#') {
            $value = $Matches[2].Trim('"').Trim("'")
            if ($value -ne "") { Set-Item -Path "env:$($Matches[1])" -Value $value }
        }
    }
}

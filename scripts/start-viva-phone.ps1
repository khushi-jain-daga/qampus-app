param([string]$Database = "local_data/viva-phone.sqlite")
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
if (-not (Test-Path ".venv\Scripts\python.exe")) {
    py -3.12 -m venv .venv
    if ($LASTEXITCODE -ne 0) { throw "Install Python 3.12 first." }
}
$python = Join-Path (Get-Location) ".venv\Scripts\python.exe"
& $python -m pip install -r backend/requirements.txt
if ($LASTEXITCODE -ne 0) { throw "Dependency installation failed." }
if (-not (Get-Command adb -ErrorAction SilentlyContinue)) { throw "Install Android SDK Platform Tools and add adb to PATH." }
& adb devices
& adb reverse tcp:8000 tcp:8000
if ($LASTEXITCODE -ne 0) { throw "Connect one Android phone by USB, enable USB debugging, and authorize your laptop." }
$env:QAMPUS_LEARNING_DB = $Database
$env:QAMPUS_ENABLE_LOCAL_ACCOUNTS = "0"
$env:QAMPUS_ENABLE_GENERATIVE_AI = "false"
$env:QAMPUS_ENABLE_LEARNING_DEMO = "1"
if (-not (Test-Path $Database)) {
    & $python -m backend.learning_store --db $Database seed
    if ($LASTEXITCODE -ne 0) { throw "Could not initialize fictional learning database." }
}
Write-Host "Use only fictional generated demo credentials. Set QAMPUS backend to http://127.0.0.1:8000." -ForegroundColor Green
Write-Host "If passwords are lost, use a fresh database filename with -Database."
try {
    & $python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-proxy-headers
} finally {
    & adb reverse --remove tcp:8000
    $env:QAMPUS_ENABLE_LEARNING_DEMO = "0"
}

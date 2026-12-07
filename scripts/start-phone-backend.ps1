param([string]$BackendHost = "")
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
$python = $null
if ($env:VIRTUAL_ENV) {
    $candidate = Join-Path $env:VIRTUAL_ENV "Scripts\python.exe"
    if (Test-Path $candidate) { $python = $candidate }
}
if (-not $python -and (Test-Path ".venv\Scripts\python.exe")) {
    $python = (Resolve-Path ".venv\Scripts\python.exe").Path
}
if (-not $python) {
    $command = Get-Command python -ErrorAction SilentlyContinue
    if (-not $command) { throw "Python is not available. Activate your existing environment or install a supported Python version." }
    $python = $command.Source
}
& $python -c "import sys; assert sys.version_info >= (3, 10), 'Python 3.10+ required'; print(sys.executable)"
if ($LASTEXITCODE -ne 0) { throw "A working Python 3.10+ interpreter is required." }
& $python -m pip install -r backend/requirements.txt
if ($LASTEXITCODE -ne 0) { throw "Backend dependency installation failed." }
if (-not $BackendHost) {
    $wifi = Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi" -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -notlike "169.254.*" } | Select-Object -First 1
    if (-not $wifi) { throw "Find your laptop IPv4 with ipconfig and rerun with -BackendHost YOUR_IPV4." }
    $BackendHost = $wifi.IPAddress
}
if ($BackendHost -notmatch '^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)\d{1,3}(\.\d{1,3}){0,2}$') {
    throw "Use a private Wi-Fi IPv4 address only."
}
$env:QAMPUS_ENABLE_LOCAL_ACCOUNTS = "0"
$env:QAMPUS_ENABLE_LEARNING_DEMO = "0"
$env:QAMPUS_ENABLE_GENERATIVE_AI = "false"
Write-Host "QAMPUS backend: http://${BackendHost}:8000" -ForegroundColor Green
Write-Host "In QAMPUS Profile, enter the address above and select Save & test connection."
Write-Host "Phone browser test: http://${BackendHost}:8000/api/health"
& $python -m uvicorn backend.main:app --host $BackendHost --port 8000 --no-proxy-headers

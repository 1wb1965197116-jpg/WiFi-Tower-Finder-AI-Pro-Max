$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js 22 or newer is required. Install it from https://nodejs.org/ and run this script again."
}
$nodeVersion = (& node -p "process.versions.node").Trim()
$major = [int]($nodeVersion.Split('.')[0])
if ($major -lt 22) { throw "Node.js 22 or newer is required. Detected $nodeVersion." }

if (-not (Test-Path ".env")) {
  $bytes = New-Object byte[] 48
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  $token = [Convert]::ToBase64String($bytes).Replace('+','-').Replace('/','_').TrimEnd('=')
  @"
BRIDGE_API_TOKEN=$token
APP_ORIGIN=https://wifi-tower-finder-ai-pro-max.onrender.com
BRIDGE_HOST=127.0.0.1
BRIDGE_PORT=8787
STARLINK_ROUTER_HOST=192.168.1.1
STARLINK_ROUTER_PORT=9000
STARLINK_DISH_HOST=192.168.100.1
STARLINK_DISH_PORT=9200
"@ | Set-Content -Path ".env" -Encoding ascii
  Write-Host "Created bridge/.env with a private random access token."
} else {
  Write-Host "Existing bridge/.env found; leaving it unchanged."
}

npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
Write-Host ""
Write-Host "Installation complete. Start the bridge with .\start.ps1"
Write-Host "Keep bridge/.env private. Never upload it to GitHub or send its token in chat."

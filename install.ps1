# RigCare Windows One-Line Installer
# Usage: irm https://zeeinz-ux.github.io/RigCare-Releases/install.ps1 | iex

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$RepoApiUrl = 'https://api.github.com/repos/zeeinz-ux/RigCare-Releases/releases/latest'
$Headers = @{
    'User-Agent' = 'RigCare-PowerShell-Installer'
    'Accept'     = 'application/vnd.github+json'
}

Write-Host ''
Write-Host 'RigCare Installer' -ForegroundColor Cyan
Write-Host 'Checking latest release metadata...' -ForegroundColor Gray

try {
    $release = Invoke-RestMethod -Uri $RepoApiUrl -Headers $Headers -UseBasicParsing
}
catch {
    Write-Host "Failed to fetch release metadata from GitHub: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'Check https://github.com/zeeinz-ux/RigCare-Releases/releases for manual download.' -ForegroundColor Yellow
    return
}

if (-not $release -or -not $release.assets) {
    Write-Host 'No release assets found in the latest release.' -ForegroundColor Red
    Write-Host 'Visit https://github.com/zeeinz-ux/RigCare-Releases/releases for manual download.' -ForegroundColor Yellow
    return
}

$version = if ($release.tag_name) { $release.tag_name } else { 'latest' }
# Release assets keep installers from previous tags, and the API lists them in
# upload order. Prefer the asset named after this tag, then the newest upload.
$bareVersion = $version -replace '^v', ''
$setupAssets = @($release.assets | Where-Object { $_.name -match '-setup\.exe$' })

$asset = $null
if ($bareVersion -and $bareVersion -ne 'latest') {
    $asset = @($setupAssets | Where-Object { $_.name -like "*$bareVersion*" } | Sort-Object -Property created_at -Descending) | Select-Object -First 1
}
if (-not $asset) {
    $asset = @($setupAssets | Sort-Object -Property created_at -Descending) | Select-Object -First 1
}
if (-not $asset) {
    $asset = @($release.assets | Where-Object { $_.name -match '\.exe$' } | Sort-Object -Property created_at -Descending) | Select-Object -First 1
}

if (-not $asset) {
    Write-Host "No Windows .exe installer asset found in release $version." -ForegroundColor Red
    Write-Host 'Visit https://github.com/zeeinz-ux/RigCare-Releases/releases for manual download.' -ForegroundColor Yellow
    return
}
$fileName = $asset.name
$downloadUrl = $asset.browser_download_url
$tempDir = $env:TEMP
$installerPath = Join-Path -Path $tempDir -ChildPath $fileName

Write-Host "Found RigCare $version ($fileName)" -ForegroundColor Green
Write-Host "Downloading to $installerPath ..." -ForegroundColor Gray

$previousProgressPreference = $ProgressPreference
$ProgressPreference = 'Continue'

try {
    Invoke-WebRequest -Uri $downloadUrl -OutFile $installerPath -Headers @{ 'User-Agent' = 'RigCare-PowerShell-Installer' } -UseBasicParsing
}
catch {
    $ProgressPreference = $previousProgressPreference
    Write-Host "Download failed: $($_.Exception.Message)" -ForegroundColor Red
    return
}
finally {
    $ProgressPreference = $previousProgressPreference
}

if (-not (Test-Path -Path $installerPath)) {
    Write-Host 'Installer file was not saved to TEMP.' -ForegroundColor Red
    return
}

Write-Host 'Download complete. Launching RigCare installer...' -ForegroundColor Cyan

try {
    Start-Process -FilePath $installerPath -Wait
    Write-Host "RigCare $version installer finished successfully." -ForegroundColor Green
}
catch {
    Write-Host "Failed to start installer: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "You can run the downloaded file manually at: $installerPath" -ForegroundColor Yellow
}

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
try {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js 24 kurulu degil.' }
    if (-not (Test-Path 'backend/node_modules/express') -or -not (Test-Path 'backend/node_modules/better-sqlite3-multiple-ciphers')) { throw 'Backend paketleri eksik. Once npm --prefix backend install calistirin.' }
    if (-not (Test-Path 'frontend/dist/index.html')) { throw 'Arayuz derlenmemis. Once npm --prefix frontend install ve npm --prefix frontend run build calistirin.' }
    if ((Test-Path 'backend/database/hbird.db') -and -not (Test-Path 'backend/database/hbird.encrypted.db')) { throw 'Eski veriler bulundu. Once npm --prefix backend run db:migrate calistirin.' }
    $selectedPort = $null
    foreach ($candidatePort in 5200..5299) {
        $probe = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse('127.0.0.1'), $candidatePort)
        try { $probe.Start(); $selectedPort = $candidatePort; break } catch {} finally { $probe.Stop() }
    }
    if (-not $selectedPort) { throw '5200-5299 araliginda bos port bulunamadi.' }
    $env:PORT = [string]$selectedPort
    $logBase = Join-Path $env:TEMP "hbird-$selectedPort"
    $process = Start-Process -FilePath 'node' -ArgumentList 'backend/server.js' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput "$logBase-out.log" -RedirectStandardError "$logBase-err.log"
    $uri = "http://127.0.0.1:$selectedPort"
    $ready = $false
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Milliseconds 250
        if ($process.HasExited) { break }
        try { if ((Invoke-RestMethod "$uri/api/health" -TimeoutSec 1).status -eq 'online') { $ready = $true; break } } catch {}
    }
    if (-not $ready) { throw "Sunucu hazir olmadi. Hata gunlugu: $logBase-err.log" }
    Write-Host "H-bird hazir: $uri"
    Start-Process $uri
} catch {
    Write-Host "HATA: $($_.Exception.Message)"
    exit 1
}

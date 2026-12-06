<#
.SYNOPSIS
  Static web server for previewing Gospel Harmony Reader (no admin rights, no URL ACLs).

.DESCRIPTION
  Serves the repository root over HTTP using System.Net.Sockets.TcpListener.
  Prints http://localhost:<port>/ and every LAN IPv4 address (http://<ip>:<port>/) so a phone or
  tablet on the same Wi-Fi can open the app. Stop with Ctrl+C.

  - Serves only files under the repository root; ".." traversal is refused, and so are hidden (dot)
    names, "~" short names and names ending in "." or " " (Windows aliases), so .git and
    node_modules are never served. tests\fixtures is served (the tests need it).
  - Correct MIME types (.js text/javascript, .json, .webmanifest, .svg, .css, .html, .png, .ico,
    .csv/.txt/.usfm text/plain).
  - Every response has Content-Length and "Connection: close"; the request head is read fully,
    and each connection runs on its own runspace so idle browser pre-connections never block
    other requests (safe for Playwright).
  - Works in Windows PowerShell 5.1 and pwsh.

  NOTE: a managed (corporate) laptop's firewall may block LAN access to the port. Localhost
  always works; if a phone cannot connect, allow the port in the firewall or ask IT.

.PARAMETER Port
  TCP port to listen on (default 8080).

.PARAMETER LocalOnly
  Bind to 127.0.0.1 only (not reachable from other devices; no LAN addresses are printed).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/preview.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/preview.ps1 -Port 8765 -LocalOnly
#>
[CmdletBinding()]
param(
  [int]$Port = 8080,
  [switch]$LocalOnly
)

$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if (-not $root.EndsWith([string][System.IO.Path]::DirectorySeparatorChar)) { $root = $root + [System.IO.Path]::DirectorySeparatorChar }

$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.htm' = 'text/html; charset=utf-8'
  '.js' = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'; '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.svg' = 'image/svg+xml'
  '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.ico' = 'image/x-icon'; '.webp' = 'image/webp'
  '.csv' = 'text/plain; charset=utf-8'; '.txt' = 'text/plain; charset=utf-8'; '.usfm' = 'text/plain; charset=utf-8'
  '.md' = 'text/plain; charset=utf-8'; '.map' = 'application/json; charset=utf-8'
}

# One connection = one runspace job.
$handler = {
  param($client, $root, $queue, $mime)
  $status = 0; $line = ''
  $send = {
    param($stream, $code, $reason, $type, $bytes, $headOnly)
    $h = "HTTP/1.1 $code $reason`r`nContent-Type: $type`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`nCache-Control: no-cache`r`nX-Content-Type-Options: nosniff`r`n`r`n"
    $hb = [System.Text.Encoding]::ASCII.GetBytes($h)
    $stream.Write($hb, 0, $hb.Length)
    if (-not $headOnly -and $bytes.Length -gt 0) { $stream.Write($bytes, 0, $bytes.Length) }
    $stream.Flush()
  }
  $text = {
    param($s) [System.Text.Encoding]::UTF8.GetBytes($s)
  }
  try {
    $client.ReceiveTimeout = 4000
    $client.SendTimeout = 10000
    $stream = $client.GetStream()
    $buf = New-Object byte[] 4096
    $ms = New-Object System.IO.MemoryStream
    $complete = $false
    while (-not $complete -and $ms.Length -lt 32768) {
      $n = $stream.Read($buf, 0, $buf.Length)
      if ($n -le 0) { break }
      $ms.Write($buf, 0, $n)
      $all = $ms.ToArray()
      for ($i = [Math]::Max(0, $all.Length - $n - 3); $i -le $all.Length - 4; $i++) {
        if ($all[$i] -eq 13 -and $all[$i + 1] -eq 10 -and $all[$i + 2] -eq 13 -and $all[$i + 3] -eq 10) { $complete = $true; break }
      }
    }
    if (-not $complete) { return }   # idle or incomplete connection: close silently
    $head = [System.Text.Encoding]::ASCII.GetString($ms.ToArray())
    $first = ($head -split "`r`n")[0]
    $parts = $first.Split(' ')
    if ($parts.Length -lt 2) { & $send $stream 400 'Bad Request' 'text/plain; charset=utf-8' (& $text 'Bad request') $false; $status = 400; return }
    $method = $parts[0].ToUpperInvariant(); $target = $parts[1]
    $line = "$method $target"
    $headOnly = ($method -eq 'HEAD')
    if ($method -ne 'GET' -and $method -ne 'HEAD') {
      & $send $stream 405 'Method Not Allowed' 'text/plain; charset=utf-8' (& $text 'Method not allowed') $false; $status = 405; return
    }
    $raw = $target
    foreach ($c in @('?', '#')) { $k = $raw.IndexOf($c); if ($k -ge 0) { $raw = $raw.Substring(0, $k) } }
    try { $dec = [System.Uri]::UnescapeDataString($raw) } catch { $dec = $null }
    if ($null -eq $dec -or $dec.IndexOf([char]0) -ge 0 -or $dec.Contains('\') -or $dec.Contains(':')) {
      & $send $stream 400 'Bad Request' 'text/plain; charset=utf-8' (& $text 'Bad request') $headOnly; $status = 400; return
    }
    $segs = @($dec.Split('/') | Where-Object { $_ -ne '' -and $_ -ne '.' })
    $bad = $false; $blocked = $false
    foreach ($s in $segs) {
      if ($s -eq '..') { $bad = $true }
      # Windows resolves 8.3 short names (GIT~1) and drops trailing dots/spaces (.git.), so refuse
      # every hidden (dot) segment, every '~', and every segment ending in '.' or ' '.
      if ($s.StartsWith('.') -or $s.Contains('~') -or $s.EndsWith('.') -or $s.EndsWith(' ') -or $s -ieq 'node_modules') { $blocked = $true }
    }
    if ($bad -or $blocked) {
      & $send $stream 403 'Forbidden' 'text/plain; charset=utf-8' (& $text 'Forbidden') $headOnly; $status = 403; return
    }
    $path = $root
    if ($segs.Count -gt 0) { $path = [System.IO.Path]::GetFullPath((Join-Path $root ($segs -join '\'))) }
    if (-not ($path + '\').StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
      & $send $stream 403 'Forbidden' 'text/plain; charset=utf-8' (& $text 'Forbidden') $headOnly; $status = 403; return
    }
    # Check the resolved path again, segment by segment, relative to the root.
    $rel = $path.Substring($root.Length).TrimStart('\')
    foreach ($s in @($rel.Split('\') | Where-Object { $_ -ne '' })) {
      if ($s.StartsWith('.') -or $s.Contains('~') -or $s -ieq 'node_modules') { $blocked = $true }
    }
    if ($blocked) {
      & $send $stream 403 'Forbidden' 'text/plain; charset=utf-8' (& $text 'Forbidden') $headOnly; $status = 403; return
    }
    if (Test-Path -LiteralPath $path -PathType Container) { $path = Join-Path $path 'index.html' }
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
      & $send $stream 404 'Not Found' 'text/plain; charset=utf-8' (& $text 'Not found') $headOnly; $status = 404; return
    }
    $ext = [System.IO.Path]::GetExtension($path).ToLowerInvariant()
    $type = $mime[$ext]
    if (-not $type) { $type = 'application/octet-stream' }
    $bytes = [System.IO.File]::ReadAllBytes($path)
    & $send $stream 200 'OK' $type $bytes $headOnly
    $status = 200
  } catch {
    $status = -1
  } finally {
    try { $client.Close() } catch { }
    if ($line -ne '') { $queue.Enqueue("$line -> $status") }
  }
}

if ($LocalOnly) { $addr = [System.Net.IPAddress]::Loopback } else { $addr = [System.Net.IPAddress]::Any }
$listener = New-Object System.Net.Sockets.TcpListener($addr, $Port)
try { $listener.Start() } catch {
  Write-Host "Cannot listen on port ${Port}: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host 'Choose another port with -Port <number>.'
  exit 1
}

$queue = New-Object System.Collections.Concurrent.ConcurrentQueue[string]
$pool = [System.Management.Automation.Runspaces.RunspaceFactory]::CreateRunspacePool(1, 8)
$pool.Open()
$jobs = New-Object System.Collections.ArrayList

Write-Host "Serving $root"
Write-Host "  http://localhost:$Port/"
if (-not $LocalOnly) {
  foreach ($nic in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
    if ($nic.OperationalStatus -ne 'Up' -or $nic.NetworkInterfaceType -eq 'Loopback') { continue }
    foreach ($ua in $nic.GetIPProperties().UnicastAddresses) {
      if ($ua.Address.AddressFamily -ne 'InterNetwork') { continue }
      $ip = $ua.Address.IPAddressToString
      if ($ip.StartsWith('169.254.')) { continue }
      Write-Host "  http://${ip}:$Port/"
    }
  }
  Write-Host 'A managed laptop firewall may block other devices from reaching this port.'
}
Write-Host 'Press Ctrl+C to stop.'

try {
  while ($true) {
    if ($listener.Pending()) {
      $client = $listener.AcceptTcpClient()
      $ps = [System.Management.Automation.PowerShell]::Create()
      $ps.RunspacePool = $pool
      [void]$ps.AddScript($handler).AddArgument($client).AddArgument($root).AddArgument($queue).AddArgument($mime)
      [void]$jobs.Add([pscustomobject]@{ PS = $ps; Handle = $ps.BeginInvoke() })
    } else {
      Start-Sleep -Milliseconds 15
    }
    $msg = $null
    while ($queue.TryDequeue([ref]$msg)) { Write-Host $msg }
    for ($i = $jobs.Count - 1; $i -ge 0; $i--) {
      if ($jobs[$i].Handle.IsCompleted) {
        try { $jobs[$i].PS.EndInvoke($jobs[$i].Handle) } catch { }
        $jobs[$i].PS.Dispose()
        $jobs.RemoveAt($i)
      }
    }
  }
} finally {
  $listener.Stop()
  $pool.Close()
  Write-Host 'Stopped.'
}

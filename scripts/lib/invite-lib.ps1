# invite-lib.ps1 - shared helpers for new-code.ps1 and revoke-code.ps1 (dot-sourced).
# Windows PowerShell 5.1 and pwsh compatible. ASCII only.

$script:InviteAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'   # ARCHITECTURE 2.7 (32 characters)
$script:InviteAlgorithm = "sha256-hex(salt + ':' + code)"

function Resolve-RepoPath {
  param([string]$Path, [string]$Repo)
  if ([System.IO.Path]::IsPathRooted($Path)) { return [System.IO.Path]::GetFullPath($Path) }
  return [System.IO.Path]::GetFullPath((Join-Path $Repo $Path))
}

function Test-InsideRepo {
  param([string]$Path, [string]$Repo)
  $r = [System.IO.Path]::GetFullPath($Repo).TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar
  return ([System.IO.Path]::GetFullPath($Path) + [System.IO.Path]::DirectorySeparatorChar).StartsWith($r, [System.StringComparison]::OrdinalIgnoreCase)
}

function Get-RandomBytes {
  param([int]$Count)
  $b = New-Object byte[] $Count
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($b) } finally { $rng.Dispose() }
  return , $b
}

function ConvertTo-Hex {
  param([byte[]]$Bytes)
  return (-join ($Bytes | ForEach-Object { $_.ToString('x2') }))
}

function New-InviteCode {
  # 32-character alphabet and (byte AND 31): every character is equally likely.
  $b = Get-RandomBytes 8
  $chars = foreach ($x in $b) { $script:InviteAlphabet[$x -band 31] }
  $s = -join $chars
  return "GHR-$($s.Substring(0, 4))-$($s.Substring(4, 4))"
}

function ConvertTo-NormalizedCode {
  param([string]$Code)
  $s = ($Code.Trim().ToUpperInvariant() -replace '\s', '')
  if ($s -match '^GHR-?([A-Z0-9]{4})-?([A-Z0-9]{4})$') { $s = "GHR-$($Matches[1])-$($Matches[2])" }
  return $s
}

function Get-InviteHash {
  param([string]$Salt, [string]$Code)
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try { $h = $sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($Salt + ':' + $Code)) } finally { $sha.Dispose() }
  return (ConvertTo-Hex $h)
}

function Read-InviteList {
  param([string]$File)
  $list = New-Object System.Collections.ArrayList
  if (Test-Path -LiteralPath $File) {
    $json = [System.IO.File]::ReadAllText($File) | ConvertFrom-Json
    foreach ($c in @($json.codes)) {
      if ($null -ne $c) { [void]$list.Add([pscustomobject]@{ id = [string]$c.id; salt = [string]$c.salt; hash = [string]$c.hash }) }
    }
  }
  return , $list
}

function Write-InviteList {
  # Same layout as JSON.stringify(obj, null, 2): 2-space JSON, stable order, UTF-8 without BOM.
  param([string]$File, $List)
  $nl = "`n"
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.Append('{' + $nl)
  [void]$sb.Append('  "version": 1,' + $nl)
  [void]$sb.Append('  "algorithm": "' + $script:InviteAlgorithm + '",' + $nl)
  if ($List.Count -eq 0) {
    [void]$sb.Append('  "codes": []' + $nl)
  } else {
    [void]$sb.Append('  "codes": [' + $nl)
    for ($i = 0; $i -lt $List.Count; $i++) {
      $c = $List[$i]
      [void]$sb.Append('    {' + $nl)
      [void]$sb.Append('      "id": "' + $c.id + '",' + $nl)
      [void]$sb.Append('      "salt": "' + $c.salt + '",' + $nl)
      [void]$sb.Append('      "hash": "' + $c.hash + '"' + $nl)
      if ($i -lt $List.Count - 1) { [void]$sb.Append('    },' + $nl) } else { [void]$sb.Append('    }' + $nl) }
    }
    [void]$sb.Append('  ]' + $nl)
  }
  [void]$sb.Append('}' + $nl)
  $dir = Split-Path -Parent $File
  if ($dir -and -not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  [System.IO.File]::WriteAllText($File, $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
}

function ConvertTo-CsvField {
  param([string]$Value)
  # Formula injection: Excel runs a field that starts with = + - @ (or a tab / CR) as a formula,
  # so such a field gets a single quote in front. A field that already starts with the quote is left alone.
  if ($Value -match '^[=+\-@\t\r]') { $Value = "'" + $Value }
  if ($Value -match '[",\r\n]') { return '"' + ($Value -replace '"', '""') + '"' }
  return $Value
}

function Split-CsvLine {
  param([string]$Line)
  $fields = New-Object System.Collections.ArrayList
  $cur = New-Object System.Text.StringBuilder
  $q = $false
  for ($i = 0; $i -lt $Line.Length; $i++) {
    $ch = $Line[$i]
    if ($q) {
      if ($ch -eq '"') {
        if ($i + 1 -lt $Line.Length -and $Line[$i + 1] -eq '"') { [void]$cur.Append('"'); $i++ } else { $q = $false }
      } else { [void]$cur.Append($ch) }
    } elseif ($ch -eq '"') { $q = $true }
    elseif ($ch -eq ',') { [void]$fields.Add($cur.ToString()); [void]$cur.Clear() }
    else { [void]$cur.Append($ch) }
  }
  [void]$fields.Add($cur.ToString())
  return , $fields
}

function Get-MaxCodeNumber {
  # Highest c#### number seen in the invite file and the private list (ids are never reused).
  param($List, [string]$PrivateList)
  $max = 0
  foreach ($c in $List) { if ($c.id -match '^c(\d+)$') { $n = [int]$Matches[1]; if ($n -gt $max) { $max = $n } } }
  if (Test-Path -LiteralPath $PrivateList) {
    foreach ($line in [System.IO.File]::ReadAllLines($PrivateList)) {
      if ($line -match '^c(\d+),') { $n = [int]$Matches[1]; if ($n -gt $max) { $max = $n } }
    }
  }
  return $max
}

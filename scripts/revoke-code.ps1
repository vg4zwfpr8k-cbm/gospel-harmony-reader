<#
.SYNOPSIS
  Revokes an invite code by id (-Id c0001) or by the code itself (-Code GHR-XXXX-XXXX).
.DESCRIPTION
  Removes the hash entry from data\invite-codes.json (the app re-checks this file on every online
  launch, so the code stops working) and marks the row in the private list as revoked (a "revoked"
  column holding the date). Commit and publish data\invite-codes.json afterwards.
.PARAMETER Id
  Code id, e.g. c0003.
.PARAMETER Code
  The code itself (case and spaces are normalised).
.PARAMETER PrivateList
  Private CSV (default ..\gospel-harmony-private\invite-codes.csv, relative to the repo).
.PARAMETER InviteFile
  Hash list (default data\invite-codes.json, relative to the repo).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/revoke-code.ps1 -Id c0003
#>
[CmdletBinding(DefaultParameterSetName = 'ById')]
param(
  [Parameter(Mandatory = $true, ParameterSetName = 'ById')][string]$Id,
  [Parameter(Mandatory = $true, ParameterSetName = 'ByCode')][string]$Code,
  [string]$PrivateList = '..\gospel-harmony-private\invite-codes.csv',
  [string]$InviteFile = 'data\invite-codes.json'
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'lib\invite-lib.ps1')
$repo = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$private = Resolve-RepoPath $PrivateList $repo
$invite = Resolve-RepoPath $InviteFile $repo
if (Test-InsideRepo $private $repo) { throw "Refusing: the private list ($private) must be outside the repository ($repo)." }

$list = Read-InviteList $invite
$target = $null

if ($PSCmdlet.ParameterSetName -eq 'ByCode') {
  $norm = ConvertTo-NormalizedCode $Code
  foreach ($c in $list) { if ((Get-InviteHash $c.salt $norm) -eq $c.hash.ToLowerInvariant()) { $target = $c.id; break } }
  if (-not $target -and (Test-Path -LiteralPath $private)) {
    foreach ($line in [System.IO.File]::ReadAllLines($private)) { $f = Split-CsvLine $line; if ($f.Count -ge 2 -and $f[1] -eq $norm) { $target = $f[0]; break } }
  }
  if (-not $target) { throw 'No invite entry matches that code.' }
} else {
  $target = $Id.Trim()
}

$removed = 0
$kept = New-Object System.Collections.ArrayList
foreach ($c in $list) { if ($c.id -eq $target) { $removed++ } else { [void]$kept.Add($c) } }

$marked = 0
if (Test-Path -LiteralPath $private) {
  $today = (Get-Date).ToString('yyyy-MM-dd')
  $lines = [System.IO.File]::ReadAllLines($private)
  $out = New-Object System.Collections.ArrayList
  for ($i = 0; $i -lt $lines.Length; $i++) {
    $f = Split-CsvLine $lines[$i]
    if ($i -eq 0) {
      while ($f.Count -lt 5) { [void]$f.Add('') }
      $f[4] = 'revoked'
    } else {
      while ($f.Count -lt 5) { [void]$f.Add('') }
      if ($f[0] -eq $target) { $f[4] = $today; $marked++ }
    }
    [void]$out.Add((($f | ForEach-Object { ConvertTo-CsvField $_ }) -join ','))
  }
  [System.IO.File]::WriteAllText($private, (($out -join "`n") + "`n"), (New-Object System.Text.UTF8Encoding($false)))
} else {
  Write-Warning "Private list not found at $private; only the hash entry was handled."
}

if ($removed -eq 0 -and $marked -eq 0) { throw "No entry with id $target." }
if ($removed -gt 0) { Write-InviteList $invite $kept }
Write-Host "Revoked $target (hash entries removed: $removed; private rows marked: $marked)."
if ($removed -gt 0) { Write-Host 'Commit and publish data/invite-codes.json so the change takes effect.' }

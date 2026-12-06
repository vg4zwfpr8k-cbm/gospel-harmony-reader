<#
.SYNOPSIS
  Creates a new invite code: GHR-XXXX-XXXX.
.DESCRIPTION
  Generates the code with a cryptographic RNG (ARCHITECTURE 2.7 alphabet), a random 16-byte salt
  (32 hex), and sha256-hex(salt + ':' + code). Adds {id, salt, hash} to data\invite-codes.json
  (UTF-8 without BOM, 2-space JSON, ids c0001, c0002, ...) and appends "id,code,name,created" to the
  PRIVATE list, which must live outside the repository. Prints the code once; only the hash is
  stored in the repo.
.PARAMETER Name
  Who the code is for (stored only in the private list).
.PARAMETER PrivateList
  Private CSV (default ..\gospel-harmony-private\invite-codes.csv, relative to the repo). Refused if inside the repo.
.PARAMETER InviteFile
  Hash list (default data\invite-codes.json, relative to the repo).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/new-code.ps1 -Name "Example Person"
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$Name,
  [string]$PrivateList = '..\gospel-harmony-private\invite-codes.csv',
  [string]$InviteFile = 'data\invite-codes.json'
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'lib\invite-lib.ps1')
$repo = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$private = Resolve-RepoPath $PrivateList $repo
$invite = Resolve-RepoPath $InviteFile $repo

if (Test-InsideRepo $private $repo) { throw "Refusing: the private list ($private) must be outside the repository ($repo)." }
if ($Name -match '[\r\n]') { throw 'Name must be one line.' }
if ([string]::IsNullOrWhiteSpace($Name)) { throw 'Name must not be empty.' }

$list = Read-InviteList $invite
$next = (Get-MaxCodeNumber $list $private) + 1
$id = 'c{0:D4}' -f $next

$existingCodes = @()
if (Test-Path -LiteralPath $private) {
  foreach ($line in [System.IO.File]::ReadAllLines($private)) { $f = Split-CsvLine $line; if ($f.Count -ge 2) { $existingCodes += $f[1] } }
}
do { $code = New-InviteCode } while ($existingCodes -contains $code)

$salt = ConvertTo-Hex (Get-RandomBytes 16)
$hash = Get-InviteHash $salt $code
[void]$list.Add([pscustomobject]@{ id = $id; salt = $salt; hash = $hash })

# Private list first: if this fails nothing is published in the repo.
$utf8 = New-Object System.Text.UTF8Encoding($false)
$privDir = Split-Path -Parent $private
if (-not (Test-Path -LiteralPath $privDir)) { New-Item -ItemType Directory -Force -Path $privDir | Out-Null }
if (-not (Test-Path -LiteralPath $private)) { [System.IO.File]::WriteAllText($private, "id,code,name,created`n", $utf8) }
$row = (ConvertTo-CsvField $id) + ',' + (ConvertTo-CsvField $code) + ',' + (ConvertTo-CsvField $Name.Trim()) + ',' + (Get-Date).ToString('yyyy-MM-dd')
[System.IO.File]::AppendAllText($private, $row + "`n", $utf8)
Write-InviteList $invite $list

Write-Host "Invite code for $($Name.Trim()): $code"
Write-Host "id: $id"
Write-Host "Stored: hash in $invite; code and name in the private list only."

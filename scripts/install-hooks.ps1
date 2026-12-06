<#
.SYNOPSIS
  Installs scripts/hooks/pre-commit as .git/hooks/pre-commit (LF line endings, as sh requires).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/install-hooks.ps1
#>
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$source = Join-Path $PSScriptRoot 'hooks\pre-commit'
if (-not (Test-Path -LiteralPath $source)) { throw "Missing $source" }
$gitDir = Join-Path $repo '.git'
if (-not (Test-Path -LiteralPath $gitDir -PathType Container)) { throw "No .git folder in $repo (run git init first)" }
$hooksDir = Join-Path $gitDir 'hooks'
New-Item -ItemType Directory -Force -Path $hooksDir | Out-Null
$text = [System.IO.File]::ReadAllText($source) -replace "`r`n", "`n"
$target = Join-Path $hooksDir 'pre-commit'
[System.IO.File]::WriteAllText($target, $text, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Installed pre-commit hook: $target"

# Puts the vault key saved by backup-vault-key.ps1 back into WSL. Never overwrites a file.
param(
    [string]$Target = '.config/clinicup/vault_pass'  # relative to the WSL home directory
)
$ErrorActionPreference = 'Stop'
$backup = "$env:USERPROFILE\.clinicup\vault_pass.dpapi"

$secure = Get-Content $backup | ConvertTo-SecureString
$key = [Net.NetworkCredential]::new('', $secure).Password

# The script has no dollar signs or double quotes: PowerShell 5.1 and wsl.exe would change them
$write = "cd && umask 077 && set -C && mkdir -p '$(Split-Path $Target | ForEach-Object { $_ -replace '\\', '/' })' && tr -d '\r\n' > '$Target'"
$key | wsl -d Ubuntu-24.04 -- sh -c $write
if ($LASTEXITCODE -ne 0) { throw "Could not write ~/$Target. Does it already exist?" }
Write-Output "Restored ~/$Target"

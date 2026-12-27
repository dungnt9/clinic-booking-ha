# Saves an encrypted copy of the Ansible Vault key outside WSL.
# Only this Windows account on this computer can decrypt it (Windows DPAPI), so it covers a
# lost WSL distribution, not a lost computer. Keep another copy in a password manager.
$ErrorActionPreference = 'Stop'
$backup = "$env:USERPROFILE\.clinicup\vault_pass.dpapi"

$key = (wsl -d Ubuntu-24.04 -- sh -c 'cat ~/.config/clinicup/vault_pass' | Out-String).Trim()
if (-not $key) { throw 'No vault key found in WSL' }

New-Item -ItemType Directory -Force (Split-Path $backup) | Out-Null
ConvertTo-SecureString $key -AsPlainText -Force | ConvertFrom-SecureString |
    Set-Content $backup -Encoding ascii
Write-Output "Saved $backup"

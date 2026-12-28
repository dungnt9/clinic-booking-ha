#!/usr/bin/env bash
# Creates a vault for a lab of your own: a new key, random passwords and a self-signed certificate.
# For a fresh clone. The vault in the repository only opens with the key of its owner.
# Run in WSL with the Ansible environment active. Never replaces an existing key.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../.."
vault=${1:-inventories/lab/group_vars/all/vault.yml}
key=~/.config/clinicup/vault_pass

if [[ -e $key ]]; then
  echo "STOP: $key exists. This computer already has a vault." >&2
  exit 1
fi

umask 077
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

openssl req -x509 -newkey rsa:2048 -nodes -days 825 -subj /CN=clinicup.lab \
  -addext 'subjectAltName=DNS:clinicup.lab,IP:192.168.77.10' \
  -keyout "$work/tls.key" -out "$work/tls.crt" 2>/dev/null

{
  echo '---'
  echo "vault_clinicup_database_password: $(openssl rand -hex 24)"
  echo "vault_postgresql_replication_password: $(openssl rand -hex 24)"
  echo "vault_grafana_admin_password: $(openssl rand -hex 24)"
  echo "vault_backup_encryption_passphrase: $(openssl rand -hex 32)"
  echo 'vault_haproxy_tls_certificate: |'
  sed 's/^/  /' "$work/tls.crt" "$work/tls.key"
} >"$work/vault.yml"

mkdir -p "$(dirname "$key")"
openssl rand -base64 48 | tr -d '\n' >"$key"
ansible-vault encrypt --vault-password-file "$key" --output - "$work/vault.yml" >"$work/encrypted"
cat "$work/encrypted" >"$vault"
echo "Wrote $vault. Its key is $key: save a copy in a password manager."

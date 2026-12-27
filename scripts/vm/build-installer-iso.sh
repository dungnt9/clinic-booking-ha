#!/usr/bin/env bash
# Repacks the Ubuntu Server ISO so that it installs the VM template without questions.
# Run in WSL. Needs xorriso and the key ~/.ssh/clinicup.pub.
set -euo pipefail

source_iso=${1:-/mnt/d/VMs/iso/ubuntu-24.04.5-live-server-amd64.iso}
output_iso=${2:-/mnt/d/VMs/clinicup/installer.iso}
here=$(cd "$(dirname "$0")" && pwd)
public_key=$(cat ~/.ssh/clinicup.pub)

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

sed "s|@SSH_PUBLIC_KEY@|$public_key|" "$here/user-data" >"$work/user-data"
touch "$work/meta-data"

cat >"$work/grub.cfg" <<'GRUB'
set timeout=1
menuentry "Install the Clinic Booking template" {
    linux /casper/vmlinuz autoinstall ds=nocloud\;s=/cdrom/nocloud/ ---
    initrd /casper/initrd
}
GRUB

mkdir -p "$(dirname "$output_iso")"
rm -f "$output_iso"
xorriso -indev "$source_iso" -outdev "$output_iso" \
  -map "$work/user-data" /nocloud/user-data \
  -map "$work/meta-data" /nocloud/meta-data \
  -map "$work/grub.cfg" /boot/grub/grub.cfg \
  -boot_image any replay

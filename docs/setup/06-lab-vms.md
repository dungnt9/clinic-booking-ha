# Tạo, bật và tắt 6 VM

## 1. Tải ISO Ubuntu Server

```powershell
New-Item -ItemType Directory -Force D:\VMs\iso
curl.exe -L -o D:\VMs\iso\ubuntu-24.04.5-live-server-amd64.iso https://releases.ubuntu.com/24.04/ubuntu-24.04.5-live-server-amd64.iso
Get-FileHash D:\VMs\iso\ubuntu-24.04.5-live-server-amd64.iso -Algorithm SHA256
```

Hash phải là (không phân biệt hoa thường):

```text
97f3d7ffb032c3eb3b23d2c8be9cc76e60c2c1f2c0146ba5ba9fe01cafae0fd8
```

## 2. Tạo VM mẫu (một lần)

1. Trong WSL: `bash scripts/vm/build-installer-iso.sh`, đóng gói ISO tự cài, không cần bấm phím.
2. Trong PowerShell: `powershell -ExecutionPolicy Bypass -File scripts\vm\create-template.ps1`

6 VM là *linked clone*: chỉ lưu phần khác với VM mẫu. **Xoá `D:\VMs\clinicup\template` là hỏng cả 6 VM.**

## 3. Bật

Cần khoảng 5 GB RAM trống:

```powershell
[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB,1)
powershell -ExecutionPolicy Bypass -File scripts\vm\create-vms.ps1     # VM thiếu thì tạo mới
```

## 4. Cấu hình

Trong WSL, ở thư mục gốc repo:

```bash
source ~/.venvs/clinicup/bin/activate
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ansible all -m ping
ansible-playbook playbooks/site.yml     # lần đầu khoảng 15 phút, các lần sau khoảng 3 phút
```

## 5. Tắt

```bash
ansible all -b -m community.general.shutdown
```

## Lưu ý

- Mỗi lúc chỉ bật một lab: ticketrush cũng dùng mạng này (`.41` đến `.43`) và cùng RAM.
- Không chạy `scripts/test-platform.sh` khi VM đang bật: trùng dải mạng.
- WSL báo `Exec format error` khi gọi `.exe`: xem [sự cố](../incidents/2026-12-27-wsl-exec-format-error.md).

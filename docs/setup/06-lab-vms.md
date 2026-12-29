# Tạo, bật và tắt 6 VM

Các script dùng ổ `D:`. Máy chỉ có ổ `C:` thì xem mục cuối. Mọi lệnh chạy ở thư mục gốc repo: `cd C:\Projects\clinic-booking-ha`
trong PowerShell, `cd /mnt/c/Projects/clinic-booking-ha` trong Ubuntu.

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

Đợi đến khi cả 6 máy báo `ready` rồi mới sang bước 4.

## 4. Cấu hình

Build ứng dụng một lần, trong **Git Bash**, cần Docker Desktop:

```bash
bash scripts/build-app.sh
```

Rồi trong **Ubuntu**, ở thư mục gốc repo:

```bash
source ~/.venvs/clinicup/bin/activate
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ssh-keyscan -t ed25519 192.168.77.{11,12,21,22,31,32} >> ~/.ssh/known_hosts     # chỉ sau khi tạo VM mới
ansible all -m ping
ansible-playbook playbooks/site.yml     # lần đầu khoảng 15 phút, các lần sau khoảng 3 phút
```

Chạy lại lần nữa phải thấy `changed=0`.

Lịch backup chạy lúc 01:00 và 02:00, nên lab mới chưa có bản nào và sẽ báo `BackupTooOld`. Tạo bản đầu tiên ngay, từng kho một:

```bash
ansible backup -f 1 -b -m command -a "systemctl start pgbackrest-backup@full"
ansible backup -b --become-user pgbackrest -m command -a "pgbackrest --stanza=clinicup info"   # phải thấy: status: ok
```

Cảnh báo tự hết sau vài phút, vì tuổi của backup chỉ được đo 5 phút một lần.

## 5. Vào từng máy

Trong Ubuntu, dùng tên đã đặt ở [bài 3](03-wsl.md):

```bash
ssh lb1                                  # dấu nhắc đổi thành ops@lb1
systemctl status haproxy --no-pager      # lệnh này chạy trên lb1
exit                                     # quay về Ubuntu
```

`sudo` trên các VM không hỏi mật khẩu.

## 6. Mở thử

| Trang | Địa chỉ | Đăng nhập |
|---|---|---|
| Đặt lịch | <https://192.168.77.10> | Không cần. Trình duyệt cảnh báo vì chứng chỉ tự ký |
| Grafana | <http://192.168.77.12:3000> | `admin`, mật khẩu `vault_grafana_admin_password` trong [vault](05-vault-key.md) |
| Prometheus | <http://192.168.77.12:9090> | Không cần |
| Alertmanager | <http://192.168.77.12:9093> | Không cần |

## 7. Tắt

```bash
ansible all -b -m community.general.shutdown
```

## Lưu ý

- Mỗi lúc chỉ bật một lab: ticketrush cũng dùng mạng này (`.41` đến `.43`) và cùng RAM.
- Không chạy `scripts/test-platform.sh` khi VM đang bật: trùng dải mạng.
- WSL báo `Exec format error` khi gọi `.exe`: xem [sự cố](../incidents/2026-12-27-wsl-exec-format-error.md).

## Máy chỉ có ổ C:

```bash
# Ubuntu: ISO gốc, rồi nơi ghi ISO tự cài
bash scripts/vm/build-installer-iso.sh /mnt/c/VMs/iso/ubuntu-24.04.5-live-server-amd64.iso /mnt/c/VMs/clinicup/installer.iso
export CLINICUP_VMS='C:\VMs\clinicup'       # cho measure-database-failover.sh
```

```powershell
powershell -ExecutionPolicy Bypass -File scripts\vm\create-template.ps1 -Root C:\VMs\clinicup
powershell -ExecutionPolicy Bypass -File scripts\vm\create-vms.ps1 -Root C:\VMs\clinicup
```

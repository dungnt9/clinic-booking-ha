# Cài đặt máy làm việc (Windows 11)

Đã chạy trên máy này: mục 2.3 và 2.4. Chưa chạy: 2.1, 2.5, 2.6.

## 1. Hiện trạng (khảo sát 26/12/2026)

| Hạng mục | Kết quả |
|---|---|
| CPU | i3-1125G4, 4 nhân / 8 luồng |
| RAM | 15.7 GB, chỉ trống khoảng 1 GB lúc khảo sát |
| Ổ đĩa trống | C: 77 GB, D: 222 GB |
| Git, VS Code, Docker Desktop, .NET, Node | Đã có |
| WSL | Đã có 3.0.5, chưa có Ubuntu |
| VMware Workstation | **Chưa có** |

VM đặt ở `D:\VMs\clinicup`.

## 2. Cần cài

| Công cụ | Phiên bản | Dùng để làm gì |
|---|---|---|
| VMware Workstation Pro | 26H2 | Chạy 6 VM. Miễn phí, cần tài khoản Broadcom |
| Ubuntu Server ISO | 24.04.5 | Hệ điều hành cho VM |
| Ubuntu trên WSL | 24.04 | Máy điều khiển; Ansible không chạy trực tiếp trên Windows |
| ansible-core | 2.21.7 | Cấu hình các VM |
| ansible-lint, yamllint | 26.11.1, 1.38.0 | Kiểm tra lỗi và quy ước |
| Molecule | 26.12.0 | Test role trong container |
| Docker Desktop | đã có | Build app và chạy test. Node.js 24 và .NET SDK 10 nằm trong container, không cần cài |
| GitHub CLI | mới nhất | Tạo repo, xem CI |

Không dùng ansible-core 2.22: bản này đòi Python 3.13, còn Ubuntu 24.04 có 3.12.

### 2.1 VMware Workstation Pro

1. Đăng nhập <https://support.broadcom.com>, tìm "VMware Workstation Pro", tải 26H2
   cho Windows. winget không có gói này.
2. Cài đặt. Nếu trình cài đặt hỏi về Windows Hypervisor Platform thì đồng ý, vì
   máy đang dùng WSL. Khởi động lại nếu được yêu cầu.
   Cách khác: `scripts/workstation/install-vmware.ps1` (quyền admin) làm bước 2 và 3 tự động. Mã
   thoát 3010 mà VMware chưa có trên máy nghĩa là phải khởi động lại Windows rồi chạy lại.
3. Mở **Virtual Network Editor** bằng quyền admin, chọn VMnet8:
   - Subnet IP `192.168.77.0`, mask `255.255.255.0`
   - NAT Settings: gateway `192.168.77.2`
   - DHCP Settings: `192.168.77.128` đến `192.168.77.254`

Kiểm tra trong PowerShell, kết quả cần là `192.168.77.1`:

```powershell
Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "*VMnet8*" | Select-Object IPAddress
```

### 2.2 Ubuntu Server ISO

```powershell
New-Item -ItemType Directory -Force D:\VMs\iso
curl.exe -L -o D:\VMs\iso\ubuntu-24.04.5-live-server-amd64.iso https://releases.ubuntu.com/24.04/ubuntu-24.04.5-live-server-amd64.iso
Get-FileHash D:\VMs\iso\ubuntu-24.04.5-live-server-amd64.iso -Algorithm SHA256
```

Hash phải là (không phân biệt hoa thường):

```text
97f3d7ffb032c3eb3b23d2c8be9cc76e60c2c1f2c0146ba5ba9fe01cafae0fd8
```

Chưa cần tạo VM. Giai đoạn 2 sẽ tạo một VM mẫu rồi clone.

### 2.3 Ubuntu trên WSL

```powershell
wsl --install Ubuntu-24.04
```

Tạo user khi được hỏi. Sau đó, trong Ubuntu:

```bash
sudo apt update
sudo apt install -y python3-venv git openssh-client
```

Mở `/etc/wsl.conf` bằng `sudo nano /etc/wsl.conf`. Giữ nội dung có sẵn và thêm:

```ini
[automount]
options = "metadata,umask=022"
```

Thiếu phần này, thư mục dưới `/mnt/c` cho mọi user ghi và Ansible sẽ bỏ qua
`ansible.cfg`. Để áp dụng, chạy `wsl --shutdown` trong PowerShell. Lệnh này dừng
cả Docker Desktop, nên hãy dừng container đang dùng trước.

### 2.4 Ansible và công cụ kiểm tra

Trong Ubuntu:

```bash
python3 -m venv ~/.venvs/clinicup
source ~/.venvs/clinicup/bin/activate
pip install -r /mnt/c/Users/Dung/Downloads/Project/clinicup/requirements.txt
ansible-galaxy collection install --timeout 300 -r /mnt/c/Users/Dung/Downloads/Project/clinicup/requirements.yml
```

Kiểm tra:

```bash
ansible --version
ansible-lint --version
yamllint --version
molecule --version
```

### 2.5 SSH key

Trong Ubuntu, đặt passphrase khi được hỏi:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/clinicup -C clinicup
ls -l ~/.ssh/clinicup*
```

Không chép `~/.ssh/clinicup` (private key) vào repo hoặc gửi cho ai.

### 2.6 GitHub CLI

```powershell
winget install --id GitHub.cli
```

Mở terminal mới:

```powershell
gh auth login
gh auth status
```

## 3. Giải phóng RAM

6 VM cần 6.5 GB. Tạo `C:\Users\Dung\.wslconfig` để giới hạn WSL:

```ini
[wsl2]
memory=2GB
```

Giới hạn này áp dụng cho **cả Docker Desktop**, nên ticketrush có thể thiếu RAM.
Khi làm ticketrush, tăng `memory` rồi chạy `wsl --shutdown`.

Trước khi bật đủ 6 VM: thoát Docker Desktop, đóng Chrome và cửa sổ VS Code thừa.
Cần trống ít nhất 7.5 GB:

```powershell
[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB,1)
```

## 4. Khoá mở Ansible Vault

Mật khẩu của hệ thống nằm trong `inventories/lab/group_vars/all/vault.yml`, đã mã hoá.
Khoá mở nằm ở `~/.config/clinicup/vault_pass` trong WSL. **Hãy sao lưu khoá này** vào trình
quản lý mật khẩu và không đưa vào repo.

```bash
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ansible-vault view inventories/lab/group_vars/all/vault.yml
ansible-vault edit inventories/lab/group_vars/all/vault.yml
```

Bản sao trên Windows, chạy trong PowerShell tại thư mục repo:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\workstation\backup-vault-key.ps1
powershell -ExecutionPolicy Bypass -File scripts\workstation\restore-vault-key.ps1   # khi WSL mất khoá
```

Bản sao nằm ở `%USERPROFILE%\.clinicup\vault_pass.dpapi`, chỉ mở được bằng đúng tài khoản Windows
này trên máy này. Nó cứu được khi hỏng WSL, **không cứu được** khi hỏng ổ đĩa hoặc cài lại
Windows. Vì vậy vẫn cần thêm một bản trong trình quản lý mật khẩu.

## 5. Cảnh báo qua Telegram (không bắt buộc)

Thiếu bước này, cảnh báo chỉ hiện trên trang Alertmanager và Grafana.

1. Trong Telegram, nhắn `@BotFather`, gửi `/newbot` và lưu token.
2. Nhắn một tin bất kỳ cho bot mới, mở `https://api.telegram.org/bot<TOKEN>/getUpdates`, lấy
   số ở `chat.id`.
3. Thêm hai dòng vào Vault bằng `ansible-vault edit` ở mục 4:

   ```yaml
   vault_telegram_bot_token: "<TOKEN>"
   vault_telegram_chat_id: <CHAT_ID>
   ```

4. Chạy `ansible-playbook playbooks/monitoring.yml`.

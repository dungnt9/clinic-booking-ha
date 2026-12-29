# Ubuntu trên WSL (máy điều khiển)

Ansible chạy từ đây và SSH vào 6 VM.

## 1. Cài Ubuntu

Trong PowerShell:

```powershell
wsl --install Ubuntu-24.04
```

Tạo user và mật khẩu khi được hỏi. Từ nay mở lại bằng `wsl -d Ubuntu-24.04`. Trong Ubuntu:

```bash
sudo apt update
sudo apt install -y python3-venv git openssh-client openssl xorriso
```

## 2. Sửa quyền của thư mục Windows

Mở `sudo nano /etc/wsl.conf`, giữ nội dung có sẵn và thêm:

```ini
[automount]
options = "metadata,umask=022"
```

Thiếu phần này, thư mục dưới `/mnt/c` cho mọi user ghi và Ansible bỏ qua `ansible.cfg`. Để áp dụng, chạy
`wsl --shutdown` trong PowerShell. Lệnh này dừng cả Docker Desktop, nên hãy dừng container đang dùng trước.

Kiểm tra, dòng đầu phải là `drwxr-xr-x`:

```bash
ls -ld /mnt/c/Projects/clinic-booking-ha
```

## 3. SSH key cho VM

Để trống passphrase thì Ansible chạy không cần hỏi:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/clinicup -C clinicup
```

Đặt tên ngắn cho 6 máy, để sau này chỉ cần gõ `ssh lb1`:

```bash
cat >> ~/.ssh/config <<'END'
Host lb1
  HostName 192.168.77.11
Host lb2
  HostName 192.168.77.12
Host app1
  HostName 192.168.77.21
Host app2
  HostName 192.168.77.22
Host db1
  HostName 192.168.77.31
Host db2
  HostName 192.168.77.32
Host lb1 lb2 app1 app2 db1 db2 192.168.77.*
  User ops
  IdentityFile ~/.ssh/clinicup
END
chmod 600 ~/.ssh/config
```

Không chép `~/.ssh/clinicup` (private key) vào repo hoặc gửi cho ai.

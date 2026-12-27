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

Không chép `~/.ssh/clinicup` (private key) vào repo hoặc gửi cho ai.

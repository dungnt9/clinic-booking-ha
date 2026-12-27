# Ubuntu trên WSL (máy điều khiển)

```powershell
wsl --install Ubuntu-24.04
```

Tạo user khi được hỏi. Sau đó, trong Ubuntu:

```bash
sudo apt update
sudo apt install -y python3-venv git openssh-client xorriso
```

Mở `/etc/wsl.conf` bằng `sudo nano /etc/wsl.conf`. Giữ nội dung có sẵn và thêm:

```ini
[automount]
options = "metadata,umask=022"
```

Thiếu phần này, thư mục dưới `/mnt/c` cho mọi user ghi và Ansible sẽ bỏ qua
`ansible.cfg`. Để áp dụng, chạy `wsl --shutdown` trong PowerShell. Lệnh này dừng
cả Docker Desktop, nên hãy dừng container đang dùng trước.

## SSH key

Key trên máy này không có passphrase để Ansible chạy tự động; muốn đặt thêm thì
chạy `ssh-keygen -p -f ~/.ssh/clinicup`:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/clinicup -C clinicup
ls -l ~/.ssh/clinicup*
```

Không chép `~/.ssh/clinicup` (private key) vào repo hoặc gửi cho ai.

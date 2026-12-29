# Git, Docker, tải repo

## 1. Cài

Mở **PowerShell** (`winget` có sẵn trong Windows 11):

```powershell
wsl --install --no-distribution          # Docker cần WSL. Khởi động lại máy nếu được yêu cầu
winget install -e --id Git.Git
winget install -e --id Docker.DockerDesktop
```

Windows hỏi *Do you want to allow this app to make changes* thì chọn **Yes**.

Mở Docker Desktop một lần, chờ đến khi báo *Engine running*. Mở PowerShell mới rồi kiểm tra:

```powershell
git --version
docker run --rm hello-world
```

## 2. Tải repo

Các bài sau giả định repo nằm ở `C:\Projects\clinic-booking-ha`. Đặt chỗ khác thì thay đường dẫn cho đúng.

```powershell
New-Item -ItemType Directory -Force C:\Projects
cd C:\Projects
git clone https://github.com/dungnt9/clinic-booking-ha.git
```

## 3. Chạy thử

Mở **Git Bash** (không phải PowerShell):

```bash
cd /c/Projects/clinic-booking-ha
bash scripts/test.sh haproxy        # test một role
bash scripts/build-app.sh           # tạo dist/appointments-api.tar.gz
bash scripts/test-platform.sh       # dựng cả 6 máy trong container, rồi tắt từng máy
```

Lần đầu chậm vì phải tải image. Test tự dọn container khi xong. Ý nghĩa của từng test:
[bài 08](../learn/08-testing-ci.md).

## Không bắt buộc

`winget install -e --id OpenJS.NodeJS.LTS`: chỉ cần để xem kết quả CI bằng `scripts/watch-ci.mjs`.

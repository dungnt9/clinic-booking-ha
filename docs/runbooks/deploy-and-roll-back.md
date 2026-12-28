# Runbook: deploy bản mới và quay lại bản cũ

Trạng thái: đã chạy trên VM ngày 28/12/2026, có yêu cầu gửi liên tục (5 lần mỗi giây).

## Deploy

Build trong Git Bash, rồi chạy trong WSL ở thư mục gốc repo:

```bash
bash scripts/build-app.sh
```

```bash
source ~/.venvs/clinicup/bin/activate
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ansible-playbook playbooks/app.yml
```

Từng máy một: rút khỏi HAProxy → chờ yêu cầu đang chạy xong → khởi động lại → chờ `/readyz` trả 200 → đưa vào lại.

Cả hai load balancer phải đang bật. Thiếu một máy thì sửa máy đó trước, đừng deploy khi hệ thống đang mất dự phòng.

## Khi bản mới hỏng

Playbook dừng ở app1 với lỗi `Wait until this server can take traffic`. app1 nằm ngoài HAProxy, **app2 vẫn chạy bản
cũ và phục vụ bình thường**. Xem lỗi:

```bash
ansible app1 -b -m command -a "journalctl -u appointments-api -n 30 --no-pager"
```

## Quay lại bản cũ

Các bản đã cài vẫn nằm trên máy, mới nhất ở trên cùng:

```bash
ansible app -m command -a "ls -lt /opt/appointments-api/releases"
ansible app -m command -a "readlink /opt/appointments-api/current"
ansible-playbook playbooks/app.yml -e app_release=<tên thư mục>
```

Lần diễn tập mất 29 giây. Máy đang chạy đúng bản đó thì không bị khởi động lại.

Chỉ quay lại **ứng dụng**, không quay lại dữ liệu. Nếu bản mới đã đổi cấu trúc bảng thì bản cũ phải còn đọc được
cấu trúc đó; vì vậy hãy thêm cột mới trước, xoá cột cũ ở một lần deploy sau.

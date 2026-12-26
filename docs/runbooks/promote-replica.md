# Runbook: promote replica khi primary chết

Ví dụ này giả định **db1 là primary đã chết, db2 là replica**. Nếu ngược lại, đổi vai
trò hai máy trong mọi lệnh.

Mục tiêu: ghi lại được trong ≤ 10 phút (C2). Trạng thái: **chưa diễn tập trên VM**.

Chạy các lệnh trong WSL, ở thư mục gốc repo. `curl -k` vì chứng chỉ của lab là tự ký. Chuẩn bị:

```bash
source ~/.venvs/clinicup/bin/activate
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
date    # ghi lại giờ bắt đầu
```

## 1. Xác nhận primary chết thật

```bash
ansible db1 -m ping
ansible db1 -b -m command -a "systemctl is-active postgresql@16-main"
curl -ki https://192.168.77.10/api/appointments
```

- SSH được và PostgreSQL chỉ bị dừng: thử khởi động lại trước, **không promote**.
- Không SSH được: có thể chỉ đứt mạng. Xem màn hình db1 trong VMware.

## 2. Cô lập primary cũ

**Không được bỏ qua.** Nếu db1 còn chạy sau khi db2 được promote, app có thể ghi vào cả
hai máy và dữ liệu bị chia đôi.

Tắt nguồn db1 trong VMware (Power Off), xác nhận trạng thái là *Powered off*.

## 3. Promote db2

```bash
ansible db2 -b --become-user postgres -m command -a "psql -Atc 'SELECT pg_last_wal_replay_lsn(), pg_last_xact_replay_timestamp()'"
ansible db2 -b --become-user postgres -m command -a "psql -Atc 'SELECT pg_promote()'"
ansible db2 -b --become-user postgres -m command -a "psql -Atc 'SELECT pg_is_in_recovery()'"
```

Lệnh cuối phải trả về `f`. Lưu output của lệnh đầu để tính RPO.

## 4. Kiểm tra app

App tự tìm primary mới, không cần sửa cấu hình:

```bash
curl -ki -X POST https://192.168.77.10/api/appointments \
  -H 'Content-Type: application/json' \
  -d '{"patientName":"Sau failover","scheduledAt":"2027-01-05T09:00:00+07:00"}'
date
```

Phải nhận `201`. Đây là thời điểm kết thúc RTO.

## 5. Cập nhật inventory

Trong `inventories/lab/hosts.yml`, chuyển db2 sang `database_primary`, db1 sang
`database_replica`, rồi commit. Nếu quên, role `postgresql` sẽ dừng lại và báo lỗi thay
vì ghi đè dữ liệu.

## 6. Đưa db1 trở lại làm replica

Hiện **không còn replica**, nên làm bước này sớm.

1. Trong VMware, ngắt card mạng của db1 (bỏ chọn *Connected* và *Connect at power on*)
   rồi mới bật máy. PostgreSQL tự khởi động cùng máy nên phải chặn mạng trước.
2. Đăng nhập trên màn hình db1, dừng PostgreSQL và giữ lại dữ liệu cũ:

   ```bash
   sudo systemctl disable --now postgresql@16-main
   sudo mv /var/lib/postgresql/16/main "/var/lib/postgresql/16/main.old-$(date +%F-%H%M)"
   ```

3. Nối lại card mạng, rồi chạy trong WSL:

   ```bash
   ansible-playbook playbooks/database.yml
   ansible db2 -b --become-user postgres -m command -a "psql -xc 'SELECT client_addr, state, sync_state FROM pg_stat_replication'"
   ```

   Phải thấy `state | streaming`.

Chỉ xoá `main.old-*` sau khi đã đối chiếu các lịch hẹn bị mất. Đây có thể là bản duy nhất
còn chứa chúng.

## 7. Sau sự cố

Ghi RTO, RPO và viết post-mortem trong `docs/postmortems/`.

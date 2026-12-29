# Runbook: promote replica khi primary chết

Ví dụ này giả định **db1 là primary đã chết, db2 là replica**. Nếu ngược lại, đổi vai
trò hai máy trong mọi lệnh.

Mục tiêu: ghi lại được trong ≤ 10 phút (C2). Trạng thái: đã diễn tập trên VM
ngày 27/12/2026, cả hai chiều.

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

Phải nhận `201`. Theo dõi thêm **ít nhất một phút** rồi mới coi là xong: ngày 27/12/2026 website đã hỏng lại
sau lần thành công đầu tiên ([post-mortem](../postmortems/2026-12-27-dead-database-took-the-site-down.md)).

## 5. Cập nhật inventory

Trong `inventories/lab/hosts.yml`, chuyển db2 sang `database_primary`, db1 sang
`database_replica`, rồi commit (lần đầu dùng Git thì khai báo `git config --global user.name` và `user.email` trước). Nếu quên, role `postgresql` sẽ dừng lại và báo lỗi thay
vì ghi đè dữ liệu.

## 6. Đưa db1 trở lại làm replica

Hiện **không còn replica**, nên làm bước này sớm.

1. Bật db1. PostgreSQL trên db1 hỏi db2 trước khi chạy, thấy db2 đang là primary nên không khởi động. Xác nhận:

   ```bash
   ansible db1 -b -m command -a "systemctl show -p ActiveState,Result postgresql@16-main"
   ```

   Phải thấy `ActiveState=inactive` và `Result=exec-condition`. Nếu là `active` thì dừng ngay:
   `sudo systemctl stop postgresql@16-main`.
2. Trên db1 (`ssh -i ~/.ssh/clinicup ops@192.168.77.31`), giữ lại dữ liệu cũ:

   ```bash
   sudo mv /var/lib/postgresql/16/main "/var/lib/postgresql/16/main.old-$(date +%F-%H%M)"
   ```

3. Chạy trong WSL:

   ```bash
   ansible-playbook playbooks/database.yml
   ansible db2 -b --become-user postgres -m command -a "psql -xc 'SELECT client_addr, state, sync_state FROM pg_stat_replication'"
   ```

   Phải thấy `state | streaming`.

Chỉ xoá `main.old-*` sau khi đã đối chiếu các lịch hẹn bị mất. Đây có thể là bản duy nhất
còn chứa chúng.

## 7. Sau sự cố

Ghi RTO, RPO và viết post-mortem trong `docs/postmortems/`.

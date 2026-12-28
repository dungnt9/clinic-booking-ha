# Runbook: khôi phục dữ liệu từ backup

Dùng khi dữ liệu bị xoá hoặc sửa nhầm. Replica **không** cứu được trường hợp này, vì lệnh
xoá cũng được sao chép sang nó ngay lập tức.

Ví dụ giả định db1 là primary, db2 là replica. Mục tiêu: ≤ 15 phút (D2).
Trạng thái: đã diễn tập trên VM ngày 27/12/2026, mở lại dịch vụ sau 24 giây với 30 MB dữ liệu. Ngày 28/12/2026
diễn tập thêm lúc lb2 đã chết, khôi phục từ app2 mất 32 giây.

**lb2 chết?** Vẫn theo các bước dưới đây, chỉ khác ba chỗ:

- Bước 2 và 8: làm trên app2.
- Bước 3: `check` sẽ báo lỗi vì không tới được lb2. Thay vào đó chờ khoảng 2 phút sau `pg_switch_wal()`.
  `systemctl stop` cũng lâu hơn, khoảng 20 giây.
- Bước 4: thêm `--repo=2` vào lệnh `restore`.

> Khôi phục đưa **cả cụm database** về thời điểm đã chọn. Mọi thay đổi sau thời điểm đó sẽ
> mất khỏi hệ thống đang chạy.

## 1. Dừng ghi dữ liệu

Trong WSL, ở thư mục gốc repo:

```bash
source ~/.venvs/clinicup/bin/activate
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ansible app -b -m service -a "name=appointments-api state=stopped"
```

## 2. Chọn thời điểm khôi phục

Chọn ngay **trước** lúc xảy ra lỗi, có kèm múi giờ, ví dụ `2027-01-05 09:14:30+07`.
Kiểm tra trên lb2 rằng có bản backup hoàn thành trước thời điểm đó:

```bash
sudo -u pgbackrest pgbackrest --stanza=clinicup info
```

## 3. Lưu trạng thái hiện tại

Trên db1. Bản sao này là đường lui nếu chọn sai thời điểm:

```bash
df -h /var/lib/postgresql          # phải còn đủ chỗ cho một bản sao
sudo -u postgres psql -c "SELECT pg_switch_wal()"
sudo -u postgres pgbackrest --stanza=clinicup check
sudo systemctl stop postgresql@16-main
sudo cp -a /var/lib/postgresql/16/main "/var/lib/postgresql/16/main.before-restore"
```

`check` phải thành công thì WAL mới nhất mới chắc chắn nằm trong kho.

## 4. Khôi phục

Trên db1, thay thời điểm cho đúng:

```bash
sudo -u postgres pgbackrest --stanza=clinicup --delta \
  --type=time --target="2027-01-05 09:14:30+07" \
  --target-timeline=current --target-action=promote restore
sudo systemctl start postgresql@16-main
sudo -u postgres psql -Atc "SELECT pg_is_in_recovery()"
```

`--target-timeline=current` đi theo nhánh lịch sử của chính bản backup. Thiếu nó, PostgreSQL theo nhánh mới
nhất trong kho và báo `requested timeline ... is not a child` nếu nhánh đó do một máy promote nhầm tạo ra.
Nếu thời điểm cần khôi phục nằm **sau** một lần promote mà bản backup lại có **trước** lần đó thì bỏ tuỳ chọn này.

Chờ đến khi lệnh cuối trả về `f`, rồi xoá mục tiêu khôi phục mà pgBackRest để lại. Nếu còn, replica clone
ở bước 7 sẽ chép theo, dừng ở đúng mốc đó và **tự promote thành primary thứ hai**:

```bash
sudo -u postgres psql -c "ALTER SYSTEM RESET recovery_target_time" -c "ALTER SYSTEM RESET recovery_target_action" -c "ALTER SYSTEM RESET recovery_target_timeline"
```

## 5. Kiểm tra dữ liệu trước khi mở lại

```bash
sudo -u postgres psql clinicup -c "SELECT count(*), max(created_at) FROM appointments"
```

Sai thời điểm: dừng PostgreSQL rồi lặp lại bước 4 với thời điểm khác.

## 6. Mở lại dịch vụ

```bash
ansible app -b -m service -a "name=appointments-api state=started"
curl -ki https://192.168.77.10/api/appointments
```

## 7. Tạo lại replica

db2 vẫn theo lịch sử cũ nên phải clone lại. Trên db2:

```bash
sudo systemctl stop postgresql@16-main
sudo mv /var/lib/postgresql/16/main "/var/lib/postgresql/16/main.old-$(date +%F-%H%M)"
```

Trong WSL:

```bash
ansible-playbook playbooks/database.yml
ansible db2 -b --become-user postgres -m command -a "psql -Atc 'SELECT pg_is_in_recovery()'"
```

Phải trả về `t`. Kiểm tra lại sau 2 phút, và Alertmanager không được có `MultiplePrimaries`.

## 8. Tạo bản backup mới

Trên lb2, xong thì trên app2:

```bash
sudo systemctl start pgbackrest-backup@full.service
```

Khi mọi thứ ổn định mới xoá `main.before-restore` và `main.old-*`.

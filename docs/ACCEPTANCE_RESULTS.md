# Kết quả đo trên VM (27/12/2026)

Định nghĩa và ngưỡng của từng mã: [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).

6 VM trên một laptop (i3-1125G4, 16 GB RAM), tải nhẹ, khoảng 30 MB dữ liệu. Nhóm B tính từ lúc gửi request
lỗi đầu tiên đến lúc nhận câu trả lời thành công đầu tiên sau lần lỗi cuối.

| ID | Kết quả | Đo bằng |
|---|---|---|
| A1 | TESTED: 15 phút 23 giây, `failed=0`. lb1 đã chạy `base.yml` trước đó | `ansible-playbook playbooks/site.yml` |
| A2 | TESTED: `changed=0` trên 6 máy, 173 giây | Chạy lần hai |
| B1 | TESTED: 3,1 / 3,1 / **4,2** giây | `scripts/vm/measure-outage.sh` + `vmrun stop hard` |
| B2 | TESTED: 2,1 / **2,3** / 1,9 giây. Trước khi sửa Keepalived: 5,1 giây, không đạt | `measure-outage.sh` + `systemctl stop haproxy` |
| B3 | TESTED: 0 giây cả 3 lần, IP ảo về lb1 | `measure-outage.sh` + `vmrun start` |
| B4 | TESTED: 5,5 / **6,1** / 5,9 giây | `measure-outage.sh` + `vmrun stop hard` |
| C1 | TESTED: `streaming`, trễ cao nhất 5,2 ms trong 25 mẫu | `pg_stat_replication.replay_lag` khi đang đặt lịch |
| C2 | TESTED: 14,1 giây khi script gõ lệnh. Người làm theo runbook sẽ lâu hơn | `scripts/vm/measure-database-failover.sh db2 db1` |
| C3 | TESTED: RPO 0, mất 0/68 lịch đã xác nhận. Replication bất đồng bộ nên tải nặng vẫn có thể mất | Như C2 |
| C4 | TESTED: primary cũ từ chối khởi động, Prometheus thấy tối đa 1 primary | Bật lại db2 sau C2 |
| D1 | Một phần: full chạy được, timer đã đặt. Chưa chờ tới lịch đêm | `systemctl list-timers`, `pgbackrest info` |
| D2 | TESTED: 678/678 dòng, checksum khớp, 24 giây | [Runbook khôi phục](runbooks/restore-database.md) |
| D3 | Chỉ có unit test của luật cảnh báo | `promtool test rules` trên CI |
| E1 | TESTED: 54 giây | Dừng `appointments-api` trên app1 |
| E2 | TESTED: 52 giây | Như C2 |
| E3 | TESTED: tự hết sau 14 giây | Bật lại app1 |
| E4 | 3 dashboard có trong Grafana. Chưa ai xem giao diện trên VM | API của Grafana |
| E5 | NOT STARTED: cần bot Telegram | |
| F1 | TESTED trên 6 máy, đăng nhập không có key bị từ chối | `sshd -T` |
| F2 | TESTED: mỗi cổng đang lắng nghe được thử từ một máy app và từ lb2, khớp thiết kế | `ss -ltn` + kết nối thử |
| F3 | TESTED: HTTP trả 301, TLS 1.0 và 1.1 bị từ chối | `curl` |
| F4 | TESTED trên lb1 và db1: mã thoát 0 | `unattended-upgrade --dry-run` |
| G1 | TESTED: đã tập cả hai, sửa cả hai sau khi tập | [runbooks](runbooks/) |
| G2 | 2 post-mortem | [postmortems](postmortems/) |

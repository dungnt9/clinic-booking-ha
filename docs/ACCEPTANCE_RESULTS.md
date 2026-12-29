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
| D1 | TESTED trên VM: full chạy được. Timer diff tự chạy theo lịch tạm lúc 21:24 ngày 27/12/2026. Lịch thật 01:00 ngày 28/12 bị lỡ vì máy tắt; bật máy lúc 19:01 thì nó tự chạy bù, backup thành công | `systemctl list-timers`, `journalctl -u pgbackrest-backup@diff`, `pgbackrest info` |
| D2 | TESTED: 678/678 dòng, checksum khớp, 24 giây | [Runbook khôi phục](runbooks/restore-database.md) |
| D3 | TESTED: backup bị chặn thì service báo lỗi và mốc "lần cuối thành công" không đổi. Giả mốc đó thành 27 giờ trước thì `BackupTooOld` tới Alertmanager sau 307 giây, hết sau 15 giây. Backup lỗi không báo ngay mà chờ đủ 26 giờ | `pgbackrest stop`, sửa `clinicup_backup.prom` trên lb2 |
| E1 | TESTED: 54 giây | Dừng `appointments-api` trên app1 |
| E2 | TESTED: 52 giây | Như C2 |
| E3 | TESTED: tự hết sau 14 giây | Bật lại app1 |
| E4 | TESTED: 3 dashboard hiển thị đủ 6 máy, không bảng nào thiếu dữ liệu | Chụp màn hình bằng trình duyệt |
| E5 | TESTED trên VM: dừng PostgreSQL trên db2, Alertmanager gửi sau 52 giây; đã xem cả tin báo lỗi và tin hết lỗi trong Telegram | dừng `postgresql@16-main` |
| F1 | TESTED trên 6 máy, đăng nhập không có key bị từ chối | `sshd -T` |
| F2 | TESTED: mỗi cổng đang lắng nghe được thử từ một máy app và từ lb2, khớp thiết kế | `ss -ltn` + kết nối thử |
| F3 | TESTED: HTTP trả 301, TLS 1.0 và 1.1 bị từ chối | `curl` |
| F4 | TESTED trên lb1 và db1: mã thoát 0 | `unattended-upgrade --dry-run` |
| G1 | TESTED: đã tập cả hai, sửa cả hai sau khi tập | [runbooks](runbooks/) |
| G2 | 2 post-mortem | [postmortems](postmortems/) |

## Dựng lại từ đầu (28/12/2026)

Ubuntu, bản clone, vault và 6 VM đều mới, làm theo [hướng dẫn cài đặt](setup/README.md). RAM trống có lúc chỉ
còn 0,5 GB. Hai lỗi của hướng dẫn đã lộ ra và được sửa: [SSH quá sớm](incidents/2026-12-28-first-connection-too-early.md),
thiếu bản backup đầu tiên.

| ID | Kết quả |
|---|---|
| A1, A2 | 13 phút 53 giây, `failed=0`; lần hai `changed=0`, 169 giây |
| B1, B4 | 3,3 giây; 6,4 giây (mỗi loại đo một lần) |
| C2 | 42,8 / 12,6 / 14,2 giây. Lần đầu và lần ba app1 đang tắt sẵn |
| C3 | Không mất lịch nào trong 55, 54 và 66 lịch đã xác nhận trước khi tắt máy |

Vì sao có số 42,8 giây: máy chủ trả lời lỗi lần cuối ở giây 14, sau đó đúng cả 471 yêu cầu nhận được. Một yêu
cầu ở khoảng giây 42 không tới được HAProxy nên bị tính là lỗi. Chưa rõ nguyên nhân, hai lần đo sau không lặp lại.

## Deploy, kho backup thứ hai, cảnh báo website (28/12/2026)

Deploy đo với 5 yêu cầu mỗi giây, lúc lb2 đang tắt.

| ID | Kết quả | Đo bằng |
|---|---|---|
| A2 | TESTED: `changed=0` trên 6 máy sau khi thêm các phần dưới đây | `playbooks/site.yml` lần hai |
| D4 | TESTED: tắt nguồn lb2, ghi thêm 25 lịch, xoá bảng, khôi phục từ app2: 752/752 dòng, checksum khớp, 32 giây. WAL mất 70 giây mới tới kho 2 | [Runbook khôi phục](runbooks/restore-database.md) với `--repo=2` |
| E6 | TESTED: `SiteReturnsErrors` tới Alertmanager sau 87 giây | Đổi tên bảng `appointments` để API trả 500 |
| H1 | TESTED: 0/283 yêu cầu lỗi | `playbooks/app.yml` |
| H2, H3 | TESTED: bản hỏng dừng ở app1, app2 giữ bản cũ; quay lại mất 29 giây; 0/745 yêu cầu lỗi cho cả chuỗi | [Runbook deploy](runbooks/deploy-and-roll-back.md) |

CI làm lại H1 đến H3 trên container ở mỗi lần push, với cả hai load balancer.

## Dựng lại từ đầu lần hai (29/12/2026)

Ubuntu, bản clone, vault và 6 VM đều mới, sau khi đã có kho backup thứ hai và cách deploy mới. VM mẫu dùng lại.

| ID | Kết quả |
|---|---|
| A1, A2 | 12 phút 42 giây, `failed=0`; lần hai `changed=0`, 261 giây |
| D1 | Bản full đầu tiên thành công ở cả hai kho, đều mã hoá |
| Dùng thử | Trang web trả 200, đặt một lịch được 201, `ssh lb1` vào được |

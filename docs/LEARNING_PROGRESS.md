# Tiến độ học

- **NOT STARTED**: chưa làm
- **IMPLEMENTED**: có code, chưa kiểm chứng đủ
- **TESTED**: đã chạy thật, có lệnh và output
- **UNDERSTOOD**: tự giải thích và làm lại được.

| Phần | Trạng thái | Bằng chứng |
|---|---|---|
| Máy điều khiển (WSL, Ansible) | TESTED (2026-12-26) | `ansible --version` → core 2.21.7; `ansible-lint` đạt profile production |
| VM và mạng VMware | TESTED (2026-12-27) | 6 VM tạo bằng `scripts/vm/` |
| Ansible: inventory, role, Vault | TESTED trên VM (2026-12-27) | A1, A2: [kết quả đo](ACCEPTANCE_RESULTS.md) |
| common, hardening | TESTED trên VM (2026-12-27) | F1–F4: [kết quả đo](ACCEPTANCE_RESULTS.md) |
| HAProxy | TESTED trên VM (2026-12-27) | B4: [kết quả đo](ACCEPTANCE_RESULTS.md) |
| Keepalived, VRRP | TESTED trên VM (2026-12-27) | B1–B3: [kết quả đo](ACCEPTANCE_RESULTS.md) |
| App .NET, trang web React | TESTED trong container (2026-12-26) | 20 yêu cầu cùng một giờ: 1 × 201, 19 × 409; `scripts/test-api-failover.sh`: PASS, ghi lại sau 9 giây |
| Role `app` (systemd) | TESTED trên VM (2026-12-27) | B4, C2: [kết quả đo](ACCEPTANCE_RESULTS.md) |
| PostgreSQL replication | TESTED trên VM (2026-12-27) | C1–C4: [kết quả đo](ACCEPTANCE_RESULTS.md) |
| Backup và restore | TESTED trên VM (2026-12-27) | D2: [kết quả đo](ACCEPTANCE_RESULTS.md); lịch đêm chưa kiểm chứng |
| Prometheus, Alertmanager, Grafana | TESTED trên VM (2026-12-27) | E1–E3: [kết quả đo](ACCEPTANCE_RESULTS.md); chưa xem giao diện |
| Molecule, GitHub Actions | TESTED (2026-12-27) | [CI xanh 9/9 job](https://github.com/dungnt9/clinicup/actions/runs/51980529055) |
| Điều tra sự cố, post-mortem | IMPLEMENTED (2026-12-27) | 2 bài trong `docs/postmortems/` |

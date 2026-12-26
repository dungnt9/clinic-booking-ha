# Tiến độ học

- **NOT STARTED**: chưa làm
- **IMPLEMENTED**: có code, chưa kiểm chứng đủ
- **TESTED**: đã chạy thật, có lệnh và output
- **UNDERSTOOD**: tự giải thích và làm lại được.

| Phần | Trạng thái | Bằng chứng |
|---|---|---|
| Máy điều khiển (WSL, Ansible) | TESTED (2026-12-26) | `ansible --version` → core 2.21.7; `ansible-lint` đạt profile production |
| VM và mạng VMware | NOT STARTED | |
| Ansible: inventory, role, Vault | IMPLEMENTED | Vault mã hoá và đọc được; chưa chạy toàn bộ `site.yml` |
| common, hardening | IMPLEMENTED | Đã lint, chưa chạy trên máy nào |
| HAProxy | TESTED trong container (2026-12-26) | `molecule test`: idempotent, bỏ server chết; chưa chạy trên VM |
| Keepalived, VRRP | TESTED trong container (2026-12-26) | `molecule test`: IP ảo chuyển 1 → 2 → 1; chưa đo thời gian trên VM |
| App .NET, trang web React | TESTED trong container (2026-12-26) | 20 yêu cầu cùng một giờ: 1 × 201, 19 × 409; `scripts/test-api-failover.sh`: PASS, ghi lại sau 9 giây |
| Role `app` (systemd) | IMPLEMENTED | Chưa chạy |
| PostgreSQL replication | TESTED trong container (2026-12-26) | `molecule test`: streaming, promote, idempotent, chặn inventory cũ; chưa đo RPO/RTO trên VM |
| Backup và restore | TESTED trong container (2026-12-26) | `molecule test`: xoá bảng rồi khôi phục 101/101 dòng, checksum khớp; chưa đo thời gian trên VM |
| Prometheus, Alertmanager, Grafana | TESTED trong container (2026-12-26) | CI `molecule (monitoring)`: tắt exporter → `HostDown` tới Alertmanager trong ≤ 2 phút, bật lại → tự hết. Dashboard chưa làm |
| Molecule, GitHub Actions | TESTED (2026-12-26) | [CI xanh 7/7 job](https://github.com/dungnt9/clinicup/actions/runs/51963298843) |
| Điều tra sự cố, post-mortem | NOT STARTED | |

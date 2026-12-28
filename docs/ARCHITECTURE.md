# Kiến trúc hệ thống

Lý do của từng lựa chọn: [DECISIONS.md](DECISIONS.md).

## 1. Máy ảo

| VM | IP | RAM | vCPU | Đĩa (thin) | Vai trò |
|---|---|---|---|---|---|
| lb1 | 192.168.77.11 | 1 GB | 1 | 20 GB | HAProxy, Keepalived (MASTER) |
| lb2 | 192.168.77.12 | 1.5 GB | 1 | 30 GB | HAProxy, Keepalived (BACKUP), monitoring, kho backup 1 |
| app1 | 192.168.77.21 | 1 GB | 1 | 20 GB | .NET API |
| app2 | 192.168.77.22 | 1 GB | 1 | 20 GB | .NET API, kho backup 2 |
| db1 | 192.168.77.31 | 1 GB | 1 | 20 GB | PostgreSQL primary |
| db2 | 192.168.77.32 | 1 GB | 1 | 20 GB | PostgreSQL replica |
| **VIP** | 192.168.77.10 | | | | IP ảo, do Keepalived quản lý |

Tổng RAM cấp cho VM: **6.5 GB**.

Mạng: VMnet8 (NAT), subnet `192.168.77.0/24`, gateway `192.168.77.2`.
DHCP của VMware chỉ cấp `.128-.254` để không đụng IP tĩnh.

## 2. Luồng truy cập

| Từ | Đến | Cổng | Mục đích |
|---|---|---|---|
| Client | VIP | 443, 80 | Truy cập web; cổng 80 chỉ chuyển sang HTTPS |
| lb1 ↔ lb2 | nhau | VRRP (IP protocol 112) | Bầu chọn máy giữ VIP |
| lb1, lb2 | app1, app2 | 8080 | Proxy và health check |
| app1, app2 | db1, db2 | 5432 | Truy vấn |
| db1 ↔ db2 | nhau | 5432 | Streaming replication |
| db1, db2 ↔ lb2, app2 | nhau | 22 | pgBackRest |
| lb2 | mọi VM | 9100 | node_exporter |
| lb2 | db1, db2 | 9187 | postgres_exporter |
| lb2 | lb1, lb2 | 8405 | Metrics của HAProxy |
| Máy quản trị | mọi VM | 22 | Ansible |
| Máy quản trị | lb2 | 3000, 9090, 9093 | Grafana, Prometheus, Alertmanager |

ufw chặn mặc định mọi kết nối vào và chỉ mở đúng bảng này.

## 3. Phiên bản

| Thành phần | Phiên bản | Nguồn |
|---|---|---|
| Ubuntu Server | 24.04.5 | ISO chính thức |
| HAProxy | 2.8.x | apt Ubuntu |
| Keepalived | 2.2.8 | apt Ubuntu |
| PostgreSQL | 16.x | apt Ubuntu |
| pgBackRest | 2.50 | apt Ubuntu |
| Prometheus | 3.17.0 | GitHub release, kiểm tra checksum |
| Alertmanager | 0.35.1 | GitHub release, kiểm tra checksum |
| node_exporter | 1.13.1 | GitHub release, kiểm tra checksum |
| postgres_exporter | 0.21.1 | GitHub release, kiểm tra checksum |
| Grafana | 12.4.18 | apt Grafana |

Dịch vụ lõi lấy từ apt Ubuntu để unattended-upgrades vá lỗi bảo mật được.

## 4. Cấu trúc repo

```text
clinicup/
├── ansible.cfg
├── requirements.txt          # gói Python cho máy điều khiển
├── requirements.yml          # collection Ansible
├── inventories/lab/
│   ├── hosts.yml
│   ├── group_vars/
│   └── host_vars/
├── playbooks/
├── roles/                    # common, hardening, haproxy, keepalived,
│                             # app, postgresql, backup, exporters,
│                             # monitoring, prometheus_binary
├── app/                      # API .NET, trang web React, schema
├── scripts/                  # build, test, tạo VM, đo thời gian gián đoạn
├── tests/                    # môi trường chạy test
├── docs/                     # learn/, setup/, runbooks/, incidents/, postmortems/
└── .github/workflows/
```

## 5. Bí mật

- Mật khẩu DB, Grafana và khoá riêng của chứng chỉ HTTPS nằm trong file mã hoá bằng Ansible Vault.
- Mật khẩu mở Vault nằm ở `~/.config/clinicup/vault_pass` trong WSL, ngoài repo.
- SSH private key chỉ nằm trong WSL.

## 6. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Thiếu RAM trên host 16 GB | Mỗi lúc chỉ bật một lab, cần khoảng 5 GB trống |
| VMware chạy chậm vì dùng chung hypervisor với WSL | Đo thời gian trên chính lab, không so với production |
| Mọi VM nằm trên một laptop | Lab chỉ chứng minh chịu lỗi mức VM, không phải mức máy vật lý |

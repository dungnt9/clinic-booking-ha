# Kiến trúc ClinicUp

Trạng thái: **đang phát triển, chưa triển khai lên VM**.

## 1. Máy ảo

| VM | IP | RAM | vCPU | Đĩa (thin) | Vai trò |
|---|---|---|---|---|---|
| lb1 | 192.168.77.11 | 1 GB | 1 | 20 GB | HAProxy, Keepalived (MASTER) |
| lb2 | 192.168.77.12 | 1.5 GB | 1 | 30 GB | HAProxy, Keepalived (BACKUP), monitoring, kho backup |
| app1 | 192.168.77.21 | 1 GB | 1 | 20 GB | .NET API |
| app2 | 192.168.77.22 | 1 GB | 1 | 20 GB | .NET API |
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
| db1, db2 ↔ lb2 | nhau | 22 | pgBackRest |
| lb2 | mọi VM | 9100 | node_exporter |
| lb2 | db1, db2 | 9187 | postgres_exporter |
| lb2 | lb1, lb2 | 8405 | Metrics của HAProxy |
| Máy quản trị | mọi VM | 22 | Ansible |
| Máy quản trị | lb2 | 3000, 9090, 9093 | Grafana, Prometheus, Alertmanager |

ufw chặn mặc định mọi kết nối vào và chỉ mở đúng bảng này.

## 3. Quyết định thiết kế

### 6 VM thay vì 5
2 LB + 2 app + 2 DB = 6. Bớt một DB thì không thể thử promote replica; bớt một
app thì app thành điểm chết duy nhất.

### Monitoring và kho backup đặt trên lb2
Đủ RAM thì nên có VM riêng. lb2 được chọn vì vẫn sống khi ta tắt lb1, app hoặc
DB, tức là các sự cố chính cần quan sát.

**Đánh đổi:** lb2 chết thì mất cả giám sát lẫn kho backup. Inventory dùng group
riêng `monitoring` và `backup`, nên chuyển sang VM khác chỉ cần đổi inventory và
chuyển dữ liệu.

### Keepalived dùng unicast
Hai LB khai báo thẳng IP của nhau, không phụ thuộc multicast của mạng ảo.
Keepalived cũng theo dõi HAProxy: tiến trình HAProxy chết thì VIP phải chuyển,
dù VM vẫn sống. Không đặt mật khẩu VRRP vì nó đi qua mạng dạng rõ; thay vào đó ufw chỉ
nhận VRRP từ LB còn lại.

### Replication bất đồng bộ
Primary không chờ replica xác nhận, nên replica chết không làm treo lệnh ghi.
**Đánh đổi:** primary chết đột ngột có thể mất vài giao dịch cuối (RPO > 0). Ta sẽ
đo con số này.

### Promote thủ công
Hai node không đủ quorum: khi mất liên lạc, replica không biết primary đã chết
hay chỉ đứt mạng. Tự động promote có thể tạo ra hai primary (split-brain).
Runbook bắt buộc cô lập primary cũ (fencing) **trước** khi promote.

### App tự tìm primary
Connection string khai báo cả db1 và db2, kèm yêu cầu chỉ nối vào máy cho phép
ghi (Npgsql: `Target Session Attributes=read-write`). Sau khi promote không cần
sửa cấu hình app.

### HTTPS kết thúc tại HAProxy
Tên bệnh nhân không được đi qua mạng dạng rõ. Hai LB dùng chung một chứng chỉ cho VIP. Chứng
chỉ của lab là tự ký nên trình duyệt sẽ cảnh báo; môi trường thật cần chứng chỉ do CA cấp.
Chặng từ HAProxy vào app vẫn là HTTP trong mạng nội bộ.

### Không dùng fail2ban
SSH chỉ nhận key, và ufw chỉ cho máy quản trị cùng các máy backup kết nối. Không còn ai bên
ngoài để fail2ban chặn, nên thêm nó chỉ là thêm một thứ phải bảo trì.

### App mẫu nhỏ
API .NET đặt lịch khám và trang web React (`app/web`). API phục vụ luôn trang web nên không
cần thêm VM. `/healthz` cho biết tiến trình sống, `/readyz` cho biết nối được DB.

- Ràng buộc `UNIQUE (scheduled_at)` trong DB quyết định ai đặt được giờ, kể cả khi hai app
  nhận hai yêu cầu cùng lúc.
- Danh sách lịch là công khai nên không trả tên bệnh nhân.
- Mỗi lịch đã xác nhận có số thứ tự, dùng để đếm chính xác bản ghi bị mất khi đo RPO.
- Trang web hiện server nào đang trả lời (header `X-Served-By` do HAProxy thêm), để thấy
  failover ngay trên màn hình.

## 4. Phiên bản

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

Không dùng Grafana 13.4.1: trong dự án ticketrush, bản này bị liveness probe kill
liên tục trên cùng máy, còn 12.4.18 chạy ổn.

Dịch vụ lõi lấy từ apt Ubuntu để unattended-upgrades vá lỗi bảo mật được.

## 5. Cấu trúc repo dự kiến

Thư mục chỉ được tạo khi có nội dung.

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
├── docs/                     # learn/, runbooks/, postmortems/
└── .github/workflows/
```

`backup` là role bổ sung so với yêu cầu ban đầu, để role `postgresql` chỉ giữ một
trách nhiệm.

## 6. Bí mật

- Mật khẩu DB, Grafana và khoá riêng của chứng chỉ HTTPS nằm trong file mã hoá bằng Ansible Vault.
- Mật khẩu mở Vault nằm ở `~/.config/clinicup/vault_pass` trong WSL, ngoài repo.
- SSH private key chỉ nằm trong WSL.

## 7. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Thiếu RAM trên host 16 GB | Giới hạn WSL 2 GB, tắt Docker Desktop khi chạy đủ 6 VM |
| VMware chạy chậm vì dùng chung hypervisor với WSL | Đo thời gian trên chính lab, không so với production |
| WSL không tới được VMnet8 | Kiểm tra ngay khi có VM đầu tiên; dự phòng là `networkingMode=mirrored` |
| Mọi VM nằm trên một laptop | Lab chỉ chứng minh chịu lỗi mức VM, không phải mức máy vật lý |

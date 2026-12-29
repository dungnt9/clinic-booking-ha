# Học từ đầu

Mỗi bài một chủ đề, đọc 10 đến 15 phút, cùng một khung: là gì → nguyên lý → trong dự án → cách kiểm tra →
troubleshooting → câu hỏi phỏng vấn → tự luyện.

Lệnh ghi "trên lb1" nghĩa là vào máy đó trước: [cách vào từng máy](../setup/06-lab-vms.md#5-vào-từng-máy).

## 1. Hiểu bài toán

1. [Từ cần biết trước](00-terms.md): VM, SSH, VIP, WAL...
2. [README của repo](../../README.md): hệ thống làm gì, sơ đồ.
3. [Kiến trúc](../ARCHITECTURE.md): máy nào, cổng nào.

## 2. Học từng phần

Thứ tự theo đường đi của một lần đặt lịch, rồi đến phần vận hành.

| Bài | Trả lời câu hỏi | Code |
|---|---|---|
| [01 Ansible](01-ansible.md) | Dựng 6 server giống nhau bằng cách nào? | `playbooks/`, `inventories/` |
| [02 HAProxy](02-haproxy.md) | Một app chết thì sao? | `roles/haproxy` |
| [03 Keepalived](03-keepalived.md) | Load balancer chết thì sao? | `roles/keepalived` |
| [04 PostgreSQL replication](04-postgresql-replication.md) | Database chết thì sao? | `roles/postgresql` |
| [05 Backup, restore](05-backup-restore.md) | Xoá nhầm dữ liệu thì sao? | `roles/backup` |
| [06 Monitoring](06-monitoring.md) | Làm sao biết đang hỏng? | `roles/monitoring`, `roles/exporters` |
| [07 Hardening](07-hardening.md) | Giảm đường tấn công thế nào? | `roles/common`, `roles/hardening` |
| [08 Kiểm thử, CI](08-testing-ci.md) | Làm sao tin là nó chạy? | `tests/`, `.github/workflows/` |

## 3. Tự làm

1. [Cài máy và bật lab](../setup/README.md).
2. Tập [promote replica](../runbooks/promote-replica.md), rồi [khôi phục dữ liệu](../runbooks/restore-database.md).
3. So kết quả của bạn với [số đo ngày 27/12](../ACCEPTANCE_RESULTS.md).

## 4. Chuẩn bị phỏng vấn

1. [Quyết định thiết kế](../DECISIONS.md): vì sao chọn, đánh đổi gì.
2. Hai [post-mortem](../postmortems/): kể lại được không cần nhìn.
3. [Nhật ký sự cố](../incidents/README.md): các lỗi nhỏ hơn.

Tự giải thích và làm lại được phần nào thì đánh dấu `UNDERSTOOD` trong [tiến độ học](../LEARNING_PROGRESS.md).

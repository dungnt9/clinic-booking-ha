# Tiêu chí nghiệm thu

Một mục chỉ được ghi **TESTED** khi có lệnh và output thật kèm theo. Kết quả nằm
ở [ACCEPTANCE_RESULTS.md](ACCEPTANCE_RESULTS.md). Ngưỡng là mục tiêu thiết kế.

## A. Tự động hoá

| ID | Tiêu chí | Cách đo |
|---|---|---|
| A1 | Từ VM mới clone, một playbook dựng được toàn hệ thống | `ansible-playbook playbooks/site.yml`, `failed=0` |
| A2 | Idempotent | Chạy lần 2: mọi host `changed=0` |
| A3 | Không có bí mật dạng rõ trong repo | Quét lịch sử Git, file Vault bắt đầu bằng `$ANSIBLE_VAULT` |
| A4 | CI xanh | GitHub Actions: yamllint, ansible-lint, Molecule cho ít nhất 1 role |

## B. Tính sẵn sàng

Script gửi request đến VIP mỗi 200 ms và ghi thời điểm lỗi. Thời gian gián đoạn
tính từ request lỗi đầu tiên đến request thành công ổn định đầu tiên.

| ID | Tình huống | Ngưỡng |
|---|---|---|
| B1 | Tắt nguồn đột ngột lb1 | VIP sang lb2, gián đoạn ≤ 5 giây |
| B2 | Dừng riêng HAProxy trên lb1 | VIP sang lb2, gián đoạn ≤ 5 giây |
| B3 | Bật lại lb1 | Đúng một máy giữ VIP, gián đoạn ≤ 2 giây |
| B4 | Tắt nguồn đột ngột app1 | Hết lỗi sau ≤ 10 giây |

B1 và B4 chạy 3 lần, báo cáo cả ba số và lấy giá trị xấu nhất.

## C. Cơ sở dữ liệu

| ID | Tình huống | Ngưỡng |
|---|---|---|
| C1 | Replication hoạt động | `pg_stat_replication` là `streaming`, trễ < 1 giây khi tải nhẹ |
| C2 | Tắt nguồn db1, promote db2 theo runbook | RTO ≤ 10 phút, tính từ lúc tắt đến lần ghi thành công đầu tiên |
| C3 | Mất dữ liệu ở C2 | RPO ≤ 5 giây, kèm số bản ghi đã xác nhận nhưng bị mất |
| C4 | db1 quay lại làm replica | Không lúc nào có hai primary |

## D. Backup

| ID | Tình huống | Ngưỡng |
|---|---|---|
| D1 | Backup theo lịch | Full hằng tuần, differential hằng ngày, WAL liên tục |
| D2 | Xoá bảng rồi khôi phục về ngay trước thời điểm xoá | Số dòng và checksum khớp, ≤ 15 phút |
| D3 | Backup lỗi hoặc quá 26 giờ chưa có bản mới | Có cảnh báo |
| D4 | Mất hẳn lb2 (kho 1), rồi xoá bảng | Khôi phục được từ kho 2 trên app2, checksum khớp, ≤ 15 phút |

## E. Giám sát

| ID | Tình huống | Ngưỡng |
|---|---|---|
| E1 | App down | Alertmanager nhận cảnh báo trong ≤ 2 phút |
| E2 | PostgreSQL down | Alertmanager nhận cảnh báo trong ≤ 2 phút |
| E3 | Sự cố được khắc phục | Cảnh báo tự chuyển `resolved` |
| E4 | Grafana | Dashboard host, HAProxy, PostgreSQL có dữ liệu, được tạo bằng code |
| E5 | Cảnh báo tới điện thoại | Nhận được tin Telegram khi tắt DB |
| E6 | Website trả lỗi trên 5% yêu cầu | Alertmanager nhận cảnh báo trong ≤ 2 phút |

## F. Bảo mật

| ID | Tiêu chí | Cách đo |
|---|---|---|
| F1 | SSH chỉ dùng key, cấm root | `sshd -T`, và thử đăng nhập bằng mật khẩu phải bị từ chối |
| F2 | Chỉ mở cổng đã thiết kế | Quét từ VM khác, đối chiếu bảng cổng |
| F3 | Web chỉ dùng HTTPS | HTTP trả 301 sang HTTPS, TLS thấp hơn 1.2 bị từ chối |
| F4 | Tự cập nhật bản vá | `unattended-upgrade --dry-run` không lỗi |

## G. Tài liệu

| ID | Tiêu chí |
|---|---|
| G1 | Runbook promote replica và restore, đã làm theo từng bước ít nhất một lần |
| G2 | Ít nhất 2 post-mortem từ sự cố đã tạo và điều tra thật |
| G3 | Mỗi phần có tài liệu học trong `docs/learn/` |

## H. Deploy

| ID | Tình huống | Ngưỡng |
|---|---|---|
| H1 | Deploy bản mới khi đang có người dùng | 0 yêu cầu lỗi |
| H2 | Deploy bản hỏng | Dừng ở máy đầu tiên, 0 yêu cầu lỗi |
| H3 | Quay lại bản cũ | Một lệnh, 0 yêu cầu lỗi |

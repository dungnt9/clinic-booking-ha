# Prometheus, Alertmanager, Grafana

## Là gì, giải quyết vấn đề gì
- **Exporter** đưa số liệu của máy và PostgreSQL ra HTTP. HAProxy có sẵn tính năng này.
- **Prometheus** lấy số liệu mỗi 15 giây, lưu lại và tính luật cảnh báo.
- **Alertmanager** gom nhóm, chặn cảnh báo thừa và gửi đi.
- **Grafana** vẽ biểu đồ.

Mục đích là biết hệ thống hỏng trước khi bệnh nhân gọi điện.

## Nguyên lý
- **Pull**: Prometheus chủ động đi lấy, nên không lấy được cũng là một tín hiệu (`up == 0`).
- `rate(x[1m])`: tốc độ tăng mỗi giây của một bộ đếm.
- `for: 30s`: điều kiện phải đúng liên tục 30 giây mới báo, để tránh báo nhầm.
- Mẫu cũ quá 5 phút coi như mất. Điều này từng làm unit test của dự án sai.
- **Ai giám sát hệ thống giám sát?** lb2 chết thì không còn cảnh báo nào. Đây là hạn chế đã biết.

## Trong dự án
Role `roles/monitoring`, chạy trên lb2. Dashboard là file JSON trong repo, không tạo bằng tay.

![Dashboard web traffic: hai app lúc vừa bật máy rồi nhận tải đều nhau](../images/grafana-web-traffic.png)

## Cách kiểm tra
```bash
promtool check rules /etc/prometheus/alerts/*.yml
curl -s localhost:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health}'
curl -s localhost:9093/api/v2/alerts | jq '.[].labels.alertname'
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| Target `DOWN` | `curl <ip>:9100/metrics` từ lb2 | Exporter dừng hoặc ufw chặn |
| Biểu đồ `No data` | chạy câu lệnh trong trang Prometheus | Sai tên metric hoặc nhãn |
| Cảnh báo mãi `Pending` | trang `/alerts` | Chưa đủ thời gian `for`, hoặc số liệu chập chờn |
| Cảnh báo `Firing` nhưng không có tin nhắn | `journalctl -u alertmanager` | Chưa cấu hình Telegram, sai token |
| Biết chắc hỏng mà không có cảnh báo | tự hỏi metric lấy từ đâu | Metric do chính máy hỏng tự báo |

## Câu hỏi phỏng vấn
1. Pull khác push thế nào?
2. Cảnh báo tốt có đặc điểm gì? Vì sao `PostgresDown` có kèm runbook?
3. Vì sao `NoReplica` đo trên primary mà không đo trên replica?
4. `rate` và `increase` khác nhau ra sao?

## Tự luyện
1. Dừng PostgreSQL trên db2, bấm giờ đến khi có cảnh báo.
2. Đọc luật `SiteReturnsErrors` và unit test của nó. Vì sao cần thêm điều kiện "trên 5 lỗi"?

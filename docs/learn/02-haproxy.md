# HAProxy

## Là gì, giải quyết vấn đề gì
HAProxy chia request cho app1, app2 và bỏ qua app đang hỏng. Nó cũng giữ HTTPS. Nhờ vậy một app chết
thì bệnh nhân vẫn đặt được lịch.

## Nguyên lý
- **Health check:** gọi `/readyz` mỗi 2 giây, hỏng 2 lần liên tiếp thì bỏ server ra.
- `/readyz` kiểm tra cả database (*readiness*); `/healthz` chỉ kiểm tra tiến trình (*liveness*).
- **TLS termination:** HTTPS kết thúc tại HAProxy, chặng vào app là HTTP trong mạng nội bộ.
- **Không tự gửi lại lệnh ghi:** `retry-on conn-failure` chỉ thử lại khi request chưa tới server. Thử lại sau
  khi đã tới có thể ghi hai lần.
- **Thời gian chờ tầng trong phải nhỏ hơn tầng ngoài.** Sai điều này từng
  [làm sập website](../postmortems/2026-12-27-dead-database-took-the-site-down.md).

## Trong dự án
Role `roles/haproxy`, chạy trên lb1 và lb2 với cùng cấu hình.

## Cách kiểm tra
```bash
curl -kI https://192.168.77.10/readyz             # X-Served-By cho biết app nào trả lời
sudo haproxy -c -f /etc/haproxy/haproxy.cfg       # trên lb1
curl -s http://192.168.77.11:8405/metrics | grep server_status    # trên lb1 hoặc lb2
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| Trả 503 | xem `server_status` như trên | Mọi app đều hỏng `/readyz`, thường do DB |
| Sửa cấu hình không có tác dụng | `haproxy -c -f ...` | Cấu hình sai, reload bị từ chối |
| Trình duyệt báo không an toàn | `openssl s_client -connect 192.168.77.10:443` | Chứng chỉ tự ký, đúng thiết kế của lab |

## Câu hỏi phỏng vấn
1. Liveness và readiness khác nhau thế nào? Vì sao HAProxy dùng `/readyz`?
2. TLS termination là gì? Chặng HAProxy → app có cần mã hoá không?
3. Khi nào tự gửi lại request là an toàn?

## Tự luyện
1. Dừng app1 trong khi nhìn dải trạng thái trên trang web.
2. Đổi `fall` từ 2 thành 5, dự đoán rồi đo lại thời gian lỗi bằng `scripts/vm/measure-outage.sh`.

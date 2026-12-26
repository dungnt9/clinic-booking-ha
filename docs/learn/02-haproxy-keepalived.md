# HAProxy và Keepalived

## Là gì, giải quyết vấn đề gì
- **HAProxy** chia request cho app1, app2 và bỏ qua app đang hỏng. Nó cũng giữ HTTPS.
- **Keepalived** cho hai HAProxy dùng chung một IP ảo (VIP). Máy giữ VIP chết thì máy kia nhận.

Chỉ có HAProxy thì chính HAProxy trở thành điểm chết duy nhất.

## Nguyên lý
**Health check:** HAProxy gọi `/readyz` mỗi 2 giây, hỏng 2 lần liên tiếp thì bỏ server ra.
`/readyz` kiểm tra cả database; `/healthz` chỉ kiểm tra tiến trình.

**VRRP:** máy giữ VIP gửi gói tin mỗi 1 giây. Máy dự phòng không nhận được trong khoảng 3 giây
thì tự gắn VIP và gửi ARP để switch biết địa chỉ đã đổi chỗ.

**Track script:** Keepalived gọi `/health` của HAProxy. Hỏng thì ưu tiên giảm 20 (110 → 90),
thấp hơn lb2 (100), nên VIP chuyển dù VM lb1 vẫn sống.

**Vì sao không tự gửi lại lệnh ghi:** `retry-on conn-failure` chỉ thử lại khi request chưa tới
server. Thử lại sau khi đã tới có thể ghi hai lần.

## Cách kiểm tra
```bash
ip -4 addr show | grep 192.168.77.10              # máy nào đang giữ VIP
curl -kI https://192.168.77.10/readyz             # X-Served-By cho biết app nào trả lời
sudo haproxy -c -f /etc/haproxy/haproxy.cfg
sudo journalctl -u keepalived -n 30
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| Trả 503 | `curl localhost:8405/metrics \| grep server_status` | Mọi app đều hỏng `/readyz`, thường do DB |
| Cả hai LB cùng giữ VIP | `sudo tcpdump -ni any vrrp` | ufw chặn VRRP nên hai máy không thấy nhau |
| VIP không chuyển khi HAProxy chết | `journalctl -u keepalived` | Script kiểm tra lỗi hoặc user không có quyền |
| Sửa cấu hình không có tác dụng | `haproxy -c -f ...` | Cấu hình sai, reload bị từ chối |
| Trình duyệt báo không an toàn | `openssl s_client -connect 192.168.77.10:443` | Chứng chỉ tự ký, đúng thiết kế của lab |

## Câu hỏi phỏng vấn
1. Liveness và readiness khác nhau thế nào? Vì sao HAProxy dùng `/readyz`?
2. Split-brain của VIP là gì, phát hiện ra sao?
3. TLS termination là gì? Chặng HAProxy → app có cần mã hoá không?
4. Vì sao dùng unicast thay cho multicast?

## Tự luyện
1. Dừng HAProxy trên lb1, xem VIP chuyển và đọc log để giải thích từng dòng.
2. Dừng app1 trong khi nhìn dải trạng thái trên trang web.
3. Đổi `fall` từ 2 thành 5, dự đoán rồi đo lại thời gian lỗi.

# Keepalived và VRRP

## Là gì, giải quyết vấn đề gì
Chỉ có một HAProxy thì chính nó là điểm chết duy nhất. Keepalived cho lb1 và lb2 dùng chung một IP ảo (VIP)
`192.168.77.10`. Máy giữ VIP chết thì máy kia nhận.

## Nguyên lý
- **VRRP:** máy giữ VIP gửi gói tin mỗi 1 giây. Máy dự phòng không nhận được trong khoảng 3 giây thì tự gắn
  VIP và gửi ARP để mạng biết địa chỉ đã đổi chỗ.
- **Độ ưu tiên:** lb1 là 110, lb2 là 100, nên lb1 bật lại thì VIP về lb1.
- **Track script:** Keepalived gọi `/health` của HAProxy. Hỏng thì lb1 vào trạng thái `FAULT`, báo nhường và lb2
  nhận VIP ngay, dù VM lb1 vẫn sống.
- `weight 0` tạo ra trạng thái `FAULT`. Bản đầu dùng `weight -20`, chỉ hạ độ ưu tiên, nên lb2 phải chờ hết 3 giây
  và [vượt ngưỡng](../incidents/2026-12-27-keepalived-slow-failover.md).
- **Unicast:** hai máy khai báo thẳng IP của nhau, không phụ thuộc multicast.

## Trong dự án
Role `roles/keepalived`. Số đo: [B1 đến B3](../ACCEPTANCE_RESULTS.md).

## Cách kiểm tra
```bash
ip -4 addr show | grep 192.168.77.10              # máy nào đang giữ VIP
sudo journalctl -u keepalived -n 30
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| Cả hai LB cùng giữ VIP | `sudo tcpdump -ni any vrrp` | ufw chặn VRRP nên hai máy không thấy nhau |
| VIP không chuyển khi HAProxy chết | `journalctl -u keepalived` | Script kiểm tra lỗi hoặc user không có quyền |

## Câu hỏi phỏng vấn
1. Split-brain của VIP là gì, phát hiện ra sao?
2. Tắt nguồn lb1 và chỉ dừng HAProxy: trường hợp nào chuyển nhanh hơn, vì sao?
3. Vì sao dùng unicast thay cho multicast?

## Tự luyện
1. Dừng HAProxy trên lb1, xem VIP chuyển và đọc log để giải thích từng dòng.
2. Đo lại B2 với `keepalived_check_weight: -20` và so sánh.

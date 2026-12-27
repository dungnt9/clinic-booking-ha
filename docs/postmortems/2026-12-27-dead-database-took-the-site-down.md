# Database cũ đã tắt vẫn làm sập website

**Ngày:** 27/12/2026, trên 6 VM của lab. **Ảnh hưởng:** từ khoảng 13:29 đến 13:45, HAProxy coi cả hai
máy ứng dụng là hỏng gần như liên tục. Không có người dùng thật.

## Tóm tắt

Tắt nguồn db1, promote db2 xong thì đặt lịch lại được sau 6,9 giây, và bài diễn tập được ghi là
đạt. Vài giây sau website lại hỏng, kéo dài tới khi db1 được bật lại.

## Diễn biến

| Giờ | Sự kiện |
|---|---|
| khoảng 13:28 | Tắt nguồn db1, promote db2, đặt lịch lại được sau 6,9 giây |
| 13:28:44 | HAProxy không còn app nào khoẻ; sau đó chập chờn rồi ngừng hẳn |
| 13:30:08 | Prometheus bắt đầu tính `AppDown`. Không ai xem |
| 13:44 | Bật db1 để làm bước 6 của runbook |
| 13:45 | Kiểm tra Alertmanager sau khi dựng replica, thấy `AppDown` |

## Nguyên nhân

- App khai báo cả hai database. Cứ 2 giây (`Host Recheck Seconds=2`) nó thử lại db1.
- Máy tắt nguồn không trả lời gì, nên mỗi lần thử chờ hết `Timeout=3`.
- HAProxy chỉ cho mỗi lần kiểm tra 2 giây. Log: `Layer7 timeout, check duration: 2001ms`.
- 3 giây lớn hơn 2 giây, nên một database chết kéo theo cả hai app.

## Vì sao không phát hiện sớm

- CI tắt container: Docker gỡ luôn địa chỉ IP nên kết nối báo lỗi ngay. Máy tắt nguồn thì im lặng.
- Script đo dừng ngay sau vài lần đặt lịch thành công đầu tiên.
- Cảnh báo có kích hoạt nhưng không được xem trong lúc diễn tập.

## Khắc phục

- `Timeout=1`, `Host Recheck Seconds=10` trong `roles/app/templates/app.env.j2`.
- `scripts/vm/measure-database-failover.sh` ghi tiếp 60 giây sau khi promote, tính RTO đến sau lần lỗi
  **cuối cùng**.
- Diễn tập lại theo chiều ngược (tắt db2, promote db1): RTO 14,1 giây, RPO 0, mất 0/68 lịch đã xác nhận.

## Bài học

Thời gian chờ ở tầng trong phải nhỏ hơn tầng ngoài. "Hồi phục" nghĩa là ổn định, không phải lần
thành công đầu tiên.

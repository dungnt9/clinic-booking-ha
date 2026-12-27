# Trang đặt lịch

Trang web nhỏ, nhưng kể được vì sao hạ tầng phía sau tồn tại. Code: `app/web/src`.

## Câu chuyện

Tháng 7/2022, một phòng khám nhỏ ở New Zealand mất hai ngày hồ sơ vì máy chủ và bản sao lưu
[hỏng cùng lúc](https://www.pinnacle.co.nz/news/nightmare-server-crash-has-a-silver-lining). Dự án này trả lời câu
hỏi: phải dựng thế nào để cuốn sổ hẹn không bao giờ mất?

## Các phần và lý do

| Phần | Vì sao có |
|---|---|
| Khung đặt lịch ngay màn hình đầu | Đây là việc duy nhất người bệnh vào trang để làm |
| Giờ trống gần nhất | Người dùng muốn thấy [giờ gần nhất còn nhận](https://www.eleken.co/blog-posts/time-picker-ux), không phải tự dò |
| Ba bước: chọn giờ, thông tin, hoàn tất | Mỗi bước một việc. Phần "Kiểm tra lại" nằm cạnh nút xác nhận, vì NHS thấy xem lại trước khi xác nhận giúp [sửa dễ hơn và ít bỏ dở hơn](https://nhsdigital.github.io/design-history-nhsapp/gp-services/2025/10/appointment-booking-updates) |
| Giờ vừa bị người khác đặt | Quay lại bước chọn giờ kèm thông báo, giữ nguyên tên đã nhập |
| Phiếu hẹn: số hẹn, "Tiếp theo", thêm vào lịch | Theo mẫu [trang xác nhận của NHS](https://service-manual.nhs.uk/design-system/patterns/confirmation-page): nói rõ chuyện gì xảy ra kế tiếp |
| Mang gì khi đi khám | Chuẩn bị đủ giấy tờ giúp [đỡ phải chờ](https://medpro.vn/tin-tuc/cach-giam-cho-doi-khi-di-kham) |
| Thử làm hỏng một thứ | Biến [số đo thật](ACCEPTANCE_RESULTS.md) thành thứ xem được. Đây là mô phỏng, không tắt máy nào |
| Ngay lúc này | Gọi `/readyz` mỗi 2 giây, hiện máy nào trả lời. Tắt app1 là thấy ngay |

## Hình ảnh

Nền xanh dầu, khung làm việc trắng, màu san hô chỉ dành cho chỗ cần chú ý. Một phông chữ duy nhất, Be Vietnam Pro,
thiết kế cho tiếng Việt. Trên điện thoại, giờ đã chọn và nút "Tiếp tục" bám ở cạnh dưới màn hình.

## Quy ước

- Chữ tiếng Việt và tiếng Anh nằm riêng trong `content/vi.ts` và `content/en.ts`.
- Màu nằm trong `styles/tokens.css`, có bản sáng và tối.
- Số đo nằm trong `lib/measurements.ts`. Đo lại thì sửa cùng lúc với tài liệu kết quả.

## Chạy khi sửa giao diện

Cần Node.js 24 trở lên. Lab đang bật thì dùng luôn API trên VM (Git Bash):

```bash
cd app/web
npm ci
API=https://192.168.77.10 npm run dev      # mở http://localhost:5173
```

# VM khởi động với giờ nhanh 7 tiếng

**Ngày:** phát hiện 27/12/2026 trên VM của ticketrush, đưa vào script ngày 28/12/2026

- **Triệu chứng:** ngay sau khi bật, VM ở "tương lai" 7 tiếng rồi NTP kéo lùi lại. Timer, tên backup và khôi phục
  theo thời điểm đều dựa vào giờ này.
- **Nguyên nhân:** VMware đưa giờ địa phương của Windows (UTC+7) vào đồng hồ phần cứng ảo, còn Ubuntu hiểu đó là UTC.
- **Khắc phục:** `create-template.ps1` ghi `rtc.diffFromUTC = "0"` vào `.vmx`; các VM clone nhận theo.
- **Kiểm tra:** chạy `timedatectl` trên VM, `RTC time` phải bằng `Universal time`.
- **VM tạo trước khi sửa:** tắt VM, thêm dòng trên vào `.vmx` của từng máy.

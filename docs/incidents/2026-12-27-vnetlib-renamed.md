# Script báo VMware chưa cài dù bộ cài trả về mã 0

**Ngày:** 27/12/2026

- **Triệu chứng:** log ghi `STOP: VMware is not installed`, VMnet8 vẫn ở `192.168.75.0/24`.
- **Nguyên nhân:** script tìm `vnetlib64.exe`, còn bản 26H2 chỉ có `vnetlib.exe`.
- **Khắc phục:** tìm cả hai tên, và bỏ qua bước cài nếu VMware đã có. `vnetlib` trả về mã 1 ở mọi
  bước dù cấu hình đúng, nên phải kiểm tra bằng địa chỉ thật của VMnet8.

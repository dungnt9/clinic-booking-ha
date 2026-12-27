# VM clone có IP đúng nhưng SSH báo `Permission denied`

**Ngày:** 27/12/2026

- **Triệu chứng:** `lb1` mở cổng 22 ở `192.168.77.11`, user `ops` không đăng nhập được bằng key.
- **Nguyên nhân:** VM mẫu đã xoá `99-installer.cfg` để clone nhận cấu hình mới. Nhiều khả năng
  file này chứa cả phần tạo user `ops` và SSH key, vì bộ cài Ubuntu để việc đó cho lần boot đầu.
- **Khắc phục:** `create-vms.ps1` truyền user và key qua `guestinfo.userdata`. Tạo lại `lb1`, SSH
  vào được.

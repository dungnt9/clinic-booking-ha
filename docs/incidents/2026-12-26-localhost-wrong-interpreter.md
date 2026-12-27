# Tác vụ trên `localhost` báo `module interpreter ... was not found`

**Ngày:** 26/12/2026

- **Triệu chứng:** test toàn hệ thống dừng ở role `app`, bước đọc gói cài trên máy điều khiển.
- **Nguyên nhân:** kiểu kết nối Docker được truyền bằng `--extra-vars`. Biến này có độ ưu tiên
  cao nhất nên đè cả lên `localhost`, và Ansible tìm Python ở sai máy.
- **Khắc phục:** đặt biến vào `group_vars/all`. `localhost` tự có `ansible_connection: local` ở
  mức host nên không bị ảnh hưởng.

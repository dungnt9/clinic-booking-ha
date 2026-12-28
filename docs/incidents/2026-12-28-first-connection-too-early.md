# Ansible báo `Host key verification failed` ngay sau khi tạo VM

**Ngày:** 28/12/2026, khi làm lại hướng dẫn cài đặt từ đầu

- **Triệu chứng:** `ansible all -m ping` báo `UNREACHABLE` trên cả 6 máy. `~/.ssh/known_hosts` rỗng, dù lệnh
  `ssh-keyscan` trước đó không báo lỗi.
- **Nguyên nhân:** `create-vms.ps1` báo xong ngay khi bật VM. Lần khởi động đầu, VM cần thêm thời gian để tạo
  host key; `ssh-keyscan` chạy sớm hơn nên không lấy được gì.
- **Khắc phục:** script chờ đến khi từng máy trả lời SSH mới báo `ready`.

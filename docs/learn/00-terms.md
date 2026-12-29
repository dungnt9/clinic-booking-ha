# Từ cần biết trước

Đọc lướt một lần, gặp lại thì tra. Mỗi từ có bài riêng giải thích kỹ hơn.

| Từ | Nghĩa trong dự án |
|---|---|
| VM | Máy ảo: một máy tính chạy bên trong máy của bạn. Dự án có 6 VM |
| SSH | Mở dòng lệnh của máy khác qua mạng, đăng nhập bằng cặp khoá thay cho mật khẩu |
| systemd, service | systemd bật và giữ các chương trình chạy nền (service) trên Linux. `systemctl status <tên>` để xem |
| `journalctl` | Đọc log của service: `sudo journalctl -u <tên> -n 50` |
| Cổng (port) | Số để phân biệt chương trình trên một máy: 443 là web, 5432 là PostgreSQL |
| Firewall, ufw | Chặn mọi kết nối vào, chỉ mở cổng đã cho phép |
| Load balancer | Máy đứng trước, chia yêu cầu cho nhiều máy phía sau |
| VIP | IP ảo, không gắn cố định vào máy nào; máy giữ nó chết thì máy khác nhận |
| Failover | Chuyển sang máy dự phòng khi máy chính hỏng |
| Primary, replica | Database chính nhận lệnh ghi; database phụ chép theo |
| Promote | Đưa replica lên làm primary |
| Split-brain | Hai máy cùng tưởng mình là chính, dữ liệu bị tách đôi |
| WAL | Nhật ký PostgreSQL ghi trước mọi thay đổi; dùng để sao chép và khôi phục |
| RTO, RPO | Mất bao lâu để chạy lại; mất bao nhiêu dữ liệu |
| Role, playbook | Role: một nhiệm vụ cấu hình của Ansible. Playbook: máy nào nhận role nào |
| Idempotent | Chạy lại lần nữa thì không thay đổi gì |
| Drain | Ngừng gửi yêu cầu mới tới một máy, chờ yêu cầu cũ xong rồi mới bảo trì |
| CI | Máy của GitHub tự chạy test mỗi lần đẩy code |
| Runbook | Các bước xử lý đã viết sẵn cho một sự cố |
| Post-mortem | Bài phân tích sau sự cố: vì sao xảy ra, sửa gì |

Chưa quen dòng lệnh Linux: chỉ cần biết `cd`, `ls`, `cat`, `nano`, `sudo` là bắt đầu được.

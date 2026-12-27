# Bảo mật server cơ bản

## Giải quyết vấn đề gì
Giảm số đường vào hệ thống. Mỗi cổng mở và mỗi cách đăng nhập đều là thứ phải bảo vệ.

## Trong dự án
| Biện pháp | Chặn điều gì |
|---|---|
| SSH chỉ nhận key, cấm root | Dò mật khẩu |
| ufw chặn mặc định, mở theo từng địa chỉ nguồn | Truy cập thẳng vào DB, app, metrics |
| Tự cập nhật bản vá bảo mật | Lỗ hổng đã có bản sửa |
| HTTPS, tối thiểu TLS 1.2 | Đọc trộm tên bệnh nhân trên đường truyền |
| Service chạy bằng user riêng, không có shell | Chiếm được app cũng không thành root |
| Ansible Vault | Lộ mật khẩu qua Git |

Không dùng fail2ban: SSH chỉ mở cho địa chỉ đã biết và chỉ nhận key, nên không còn ai để chặn.

**Chi tiết dễ sai:** sshd lấy giá trị **đầu tiên** nó đọc được. File của ta tên
`00-hardening.conf` để đứng trước `50-cloud-init.conf`, vốn có thể bật lại đăng nhập mật khẩu.

## Cách kiểm tra
```bash
sudo sshd -T | grep -E 'passwordauthentication|permitrootlogin'
sudo ufw status numbered
ssh -o PubkeyAuthentication=no ops@192.168.77.11      # phải bị từ chối
sudo unattended-upgrade --dry-run
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| Mất SSH sau khi chạy playbook | màn hình VM: `sudo ufw status` | Địa chỉ quản trị không có trong `clinicup_admin_sources` |
| Vẫn đăng nhập được bằng mật khẩu | `sshd -T` | File khác được đọc trước |
| Hai máy không kết nối được | `sudo journalctl -k \| grep UFW` | Thiếu luật trong `firewall.yml` |

## Câu hỏi phỏng vấn
1. Vì sao kiểm tra bằng `sshd -T` mà không đọc file cấu hình?
2. Vì sao dự án không dùng fail2ban?
3. Tự cập nhật bản vá có rủi ro gì với hệ thống HA?

## Tự luyện
1. Từ app1, thử nối vào cổng 9100 của db1. Giải thích kết quả.
2. Đổi tên file SSH thành `99-hardening.conf`, xem `sshd -T` thay đổi ra sao, rồi sửa lại.

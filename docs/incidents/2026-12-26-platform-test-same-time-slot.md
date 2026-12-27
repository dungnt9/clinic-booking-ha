# Test báo hệ thống không hồi phục sau khi tắt lb1

**Ngày:** 26/12/2026

- **Triệu chứng:** `not writable again after 120 s`, dù Keepalived đã đạt test riêng.
- **Nguyên nhân:** biến đếm phút được tăng bên trong `$(book)`, tức là trong subshell, nên giá trị
  mới bị mất. Mọi lần thử đặt cùng một giờ và bị từ chối với mã 409, đúng thiết kế.
- **Khắc phục:** tăng biến ở ngoài subshell, và ghi thử khi hệ thống còn nguyên trước khi tắt máy.
- **Bài học:** test phải chứng minh nó đạt lúc mọi thứ bình thường. Nếu không, lỗi của test trông
  giống lỗi của hệ thống.

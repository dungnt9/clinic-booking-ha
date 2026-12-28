# Bản build hỏng làm sập cả website, Ansible vẫn báo thành công

**Ngày:** 28/12/2026, khi cố ý deploy một bản hỏng trên VM để thử

- **Triệu chứng:** `failed=0` trên cả app1 và app2, nhưng website trả `503`.
- **Nguyên nhân:** playbook làm từng máy một, nhưng chỉ ra lệnh khởi động lại rồi đi tiếp. systemd coi service là
  "đã khởi động" ngay khi tiến trình được tạo, dù nó thoát sau đó một giây. Máy thứ hai nhận luôn bản hỏng.
- **Khắc phục:** sau khi khởi động lại phải chờ `/readyz` trả 200 mới làm máy tiếp theo. Máy đang cập nhật được rút
  khỏi HAProxy trước.
- **Kiểm tra lại trên VM, cùng bản hỏng đó:** playbook dừng ở app1, app2 giữ bản cũ, 0/745 yêu cầu lỗi tính cả lần
  chạy lại và lần quay về bản cũ. CI làm lại bài này ở mỗi lần push.
- **Bài học:** "chạy lần lượt" chưa phải là "an toàn". Phải có bước kiểm tra giữa hai máy.

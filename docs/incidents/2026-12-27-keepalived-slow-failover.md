# Dừng HAProxy trên lb1 gây gián đoạn 5,1 giây, vượt ngưỡng 5 giây

**Ngày:** 27/12/2026

- **Triệu chứng:** tiêu chí B2 không đạt trên VM, dù Molecule đạt.
- **Điều tra:** log lb2 có ba dòng `received lower priority (90) advert ... - discarding` cách nhau 1 giây.
- **Nguyên nhân:** `weight -20` chỉ hạ độ ưu tiên của lb1. lb2 vẫn chờ hết đồng hồ VRRP (hơn 3 giây) mới
  nhận IP ảo, cộng thêm 2 giây phát hiện lỗi.
- **Khắc phục:** `weight 0`, để lb1 vào trạng thái `FAULT` và nhường ngay. Đo lại: 2,1 / 2,3 / 1,9 giây.

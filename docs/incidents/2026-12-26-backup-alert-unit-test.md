# Unit test `BackupTooOld` không kích hoạt cảnh báo

**Ngày:** 26/12/2026

- **Triệu chứng:** CI đỏ ở `molecule (monitoring)`. `promtool test rules` báo `exp: {} 1`,
  `got: nil`, trong khi các luật khác đạt.
- **Nguyên nhân:** dữ liệu giả cách nhau 1 giờ. Prometheus coi một mẫu là hết hạn sau 5 phút,
  nên điều kiện `for: 5m` không bao giờ đủ. Luật cảnh báo đúng, dữ liệu test sai.
- **Khắc phục:** cho dữ liệu giả mỗi phút một mẫu.

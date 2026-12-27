# `ansible-galaxy` báo `The read operation timed out`

**Ngày:** 26/12/2026

- **Triệu chứng:** cài collection trong WSL thất bại dù DNS vẫn hoạt động.
- **Nguyên nhân:** mạng chậm vì đang tải ISO cùng lúc, thời gian chờ mặc định quá ngắn.
- **Khắc phục:** thêm `--timeout 300`.

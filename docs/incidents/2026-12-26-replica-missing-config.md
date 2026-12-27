# `pg_createcluster` báo `required configuration file ... does not exist`

**Ngày:** 26/12/2026

- **Triệu chứng:** primary chạy đúng, replica dừng sau khi `pg_basebackup` đã thành công.
- **Nguyên nhân:** Ubuntu để cấu hình ở `/etc/postgresql`, ngoài thư mục dữ liệu, nên bản
  clone không có `postgresql.conf` để `pg_createcluster` dùng lại.
- **Khắc phục:** tạo cluster trước để có cấu hình, bỏ thư mục dữ liệu rỗng vừa tạo, rồi
  clone. Bước bỏ thư mục chỉ chạy khi chính lần chạy đó vừa tạo ra nó.

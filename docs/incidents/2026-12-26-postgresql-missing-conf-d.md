# PostgreSQL báo `Destination directory .../conf.d does not exist`

**Ngày:** 26/12/2026

- **Triệu chứng:** role `postgresql` dừng khi ghi cấu hình, dù cluster đã được tạo.
- **Nguyên nhân:** role ghi đè toàn bộ `/etc/postgresql-common/createcluster.conf`, làm mất
  thiết lập mặc định `add_include_dir = 'conf.d'`.
- **Khắc phục:** dùng `lineinfile` để chỉ sửa dòng `create_main_cluster`.
- **Bài học:** không thay cả file cấu hình của gói phần mềm khi chỉ cần đổi một giá trị.

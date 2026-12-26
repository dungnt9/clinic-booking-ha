# Nhật ký sự cố

Chỉ ghi sự cố thật đã gặp. Sự cố tạo có chủ đích ở giai đoạn 4 sẽ có post-mortem riêng.

## 2026-12-26: Molecule báo `The role 'haproxy' was not found`

- **Triệu chứng:** `molecule test` dừng ở bước `syntax`.
- **Nguyên nhân:** Molecule chạy trong `roles/<role>` và không đọc `roles_path` của
  `ansible.cfg` ở gốc repo.
- **Khắc phục:** đặt `ANSIBLE_ROLES_PATH: ${MOLECULE_PROJECT_DIRECTORY}/..` trong
  `molecule.yml`.

## 2026-12-26: Molecule báo `Unsupported parameters: networks.ipam_config`

- **Triệu chứng:** bước `create` của role `keepalived` thất bại.
- **Nguyên nhân:** module tạo container không nhận subnet ở vị trí đó.
- **Khắc phục:** bỏ subnet cố định, bài test tự tính IP ảo từ mạng Docker cấp.

## 2026-12-26: `ansible-galaxy` báo `The read operation timed out`

- **Triệu chứng:** cài collection trong WSL thất bại dù DNS vẫn hoạt động.
- **Nguyên nhân:** mạng chậm vì đang tải ISO cùng lúc, thời gian chờ mặc định quá ngắn.
- **Khắc phục:** thêm `--timeout 300`.

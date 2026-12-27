# Molecule báo `Unsupported parameters: networks.ipam_config`

**Ngày:** 26/12/2026

- **Triệu chứng:** bước `create` của role `keepalived` thất bại.
- **Nguyên nhân:** module tạo container không nhận subnet ở vị trí đó.
- **Khắc phục:** bỏ subnet cố định, bài test tự tính IP ảo từ mạng Docker cấp.

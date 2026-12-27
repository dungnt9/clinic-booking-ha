# Molecule báo `The role 'haproxy' was not found`

**Ngày:** 26/12/2026

- **Triệu chứng:** `molecule test` dừng ở bước `syntax`.
- **Nguyên nhân:** Molecule chạy trong `roles/<role>` và không đọc `roles_path` của
  `ansible.cfg` ở gốc repo.
- **Khắc phục:** đặt `ANSIBLE_ROLES_PATH: ${MOLECULE_PROJECT_DIRECTORY}/..` trong
  `molecule.yml`.

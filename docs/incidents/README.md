# Nhật ký sự cố

Lỗi thật đã gặp, mỗi file một lỗi: triệu chứng → nguyên nhân → khắc phục. Sự cố làm hệ thống ngừng có bài
phân tích dài hơn trong [postmortems/](../postmortems/).

| Ngày (2026) | Sự cố |
|---|---|
| 26/12 | [Molecule báo `The role 'haproxy' was not found`](2026-12-26-molecule-role-not-found.md) |
| 26/12 | [Molecule báo `Unsupported parameters: networks.ipam_config`](2026-12-26-molecule-network-ipam.md) |
| 26/12 | [`ansible-galaxy` báo `The read operation timed out`](2026-12-26-galaxy-read-timeout.md) |
| 26/12 | [PostgreSQL báo `Destination directory .../conf.d does not exist`](2026-12-26-postgresql-missing-conf-d.md) |
| 26/12 | [`pg_createcluster` báo `required configuration file ... does not exist`](2026-12-26-replica-missing-config.md) |
| 26/12 | [Unit test `BackupTooOld` không kích hoạt cảnh báo](2026-12-26-backup-alert-unit-test.md) |
| 26/12 | [Tác vụ trên `localhost` báo `module interpreter ... was not found`](2026-12-26-localhost-wrong-interpreter.md) |
| 26/12 | [Test báo hệ thống không hồi phục sau khi tắt lb1](2026-12-26-platform-test-same-time-slot.md) |
| 26/12 | [CI đỏ vì Ansible Galaxy trả về 503](2026-12-26-galaxy-503.md) |
| 27/12 | [Bộ cài VMware thoát sau 3 giây với mã 3010](2026-12-27-vmware-exit-3010.md) |
| 27/12 | [Script báo VMware chưa cài dù bộ cài trả về mã 0](2026-12-27-vnetlib-renamed.md) |
| 27/12 | [VM clone có IP đúng nhưng SSH báo `Permission denied`](2026-12-27-vm-clone-ssh-denied.md) |
| 27/12 | [Dừng HAProxy trên lb1 gây gián đoạn 5,1 giây, vượt ngưỡng 5 giây](2026-12-27-keepalived-slow-failover.md) |
| 27/12 | [WSL báo `Exec format error` khi gọi `vmrun.exe`](2026-12-27-wsl-exec-format-error.md) |
| 28/12 | [VM khởi động với giờ nhanh 7 tiếng](2026-12-28-vm-clock-seven-hours-ahead.md) |
| 28/12 | [Ansible báo `Host key verification failed` ngay sau khi tạo VM](2026-12-28-first-connection-too-early.md) |
| 28/12 | [Bản build hỏng làm sập cả website, Ansible vẫn báo thành công](2026-12-28-broken-release-took-the-site-down.md) |
| 28/12 | [Website chậm 1,9 giây mà cảnh báo không kêu](2026-12-28-slow-alert-stayed-silent.md) |
| 27/12 | Post-mortem: [Database cũ đã tắt vẫn làm sập website](../postmortems/2026-12-27-dead-database-took-the-site-down.md) |
| 27/12 | Post-mortem: [Khôi phục dữ liệu xong thì có hai primary](../postmortems/2026-12-27-restore-created-two-primaries.md) |

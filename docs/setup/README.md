# Cài đặt máy làm việc (Windows 11)

Làm theo thứ tự:

1. [VMware và mạng](01-vmware.md)
2. [Ubuntu trên WSL, SSH key](02-wsl.md)
3. [Ansible và công cụ kiểm tra](03-ansible.md)
4. [Khoá mở Ansible Vault](04-vault-key.md)
5. [Tạo, bật và tắt 6 VM](05-lab-vms.md)
6. [Cảnh báo Telegram](06-telegram.md), không bắt buộc

## Công cụ

| Công cụ | Phiên bản | Dùng để làm gì |
|---|---|---|
| VMware Workstation Pro | 26H2 | Chạy 6 VM. Miễn phí, cần tài khoản Broadcom |
| Ubuntu Server ISO | 24.04.5 | Hệ điều hành cho VM |
| Ubuntu trên WSL | 24.04 | Máy điều khiển; Ansible không chạy trực tiếp trên Windows |
| xorriso | apt Ubuntu | Đóng gói ISO cài tự động |
| ansible-core | 2.21.7 | Cấu hình các VM |
| ansible-lint, yamllint | 26.11.1, 1.38.0 | Kiểm tra lỗi và quy ước |
| Molecule | 26.12.0 | Test role trong container |
| Docker Desktop | đã có | Build app và chạy test. Node.js 24 và .NET SDK 10 nằm trong container |

## Máy đã dùng

i3-1125G4 (4 nhân, 8 luồng), 16 GB RAM. VM đặt ở `D:\VMs\clinicup`.

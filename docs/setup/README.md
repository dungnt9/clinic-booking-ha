# Cài đặt từ máy Windows trắng

Không cần có sẵn gì ngoài Windows 11. Có hai mức, làm mức 1 trước.

## Mức 1: chạy thử bằng Docker

Đủ để xem hệ thống chạy và các bài test, chưa cần máy ảo.

1. [Git, Docker, tải repo](01-windows-tools.md)

## Mức 2: lab 6 máy ảo

2. [VMware và mạng](02-vmware.md)
3. [Ubuntu trên WSL, SSH key](03-wsl.md)
4. [Ansible](04-ansible.md)
5. [Mật khẩu của hệ thống (Vault)](05-vault-key.md)
6. [Tạo, bật và tắt 6 VM](06-lab-vms.md)
7. [Cảnh báo Telegram](07-telegram.md), không bắt buộc

## Máy cần có

| Thứ | Mức 1 | Mức 2 |
|---|---|---|
| RAM | 8 GB, trống khoảng 4 GB khi chạy test toàn hệ thống | 16 GB, trống khoảng 5 GB khi bật 6 VM |
| Ổ đĩa trống | khoảng 20 GB | khoảng 80 GB |
| CPU | bật ảo hoá trong BIOS (Intel VT-x hoặc AMD-V) | như mức 1 |

Kiểm tra ảo hoá: Task Manager → Performance → CPU, dòng *Virtualization* phải là *Enabled*.

Đã chạy trên: Windows 11, i3-1125G4, 16 GB RAM. Ngày 28/12/2026 đã làm lại bài 3 đến 6 từ đầu, với Ubuntu, bản
clone, vault và 6 VM đều mới. Chưa làm lại: bài 1 và 2 (cài phần mềm trên một máy Windows trắng thật).

## Gõ lệnh ở đâu

Có ba cửa sổ dòng lệnh, mở từ menu Start. Mỗi bước đều ghi rõ dùng cửa sổ nào; gõ nhầm chỗ là lỗi hay gặp nhất.

| Cửa sổ | Nhận ra bằng dấu nhắc | Ổ `C:\Projects` viết là |
|---|---|---|
| PowerShell | `PS C:\>` | `C:\Projects` |
| Git Bash | có chữ `MINGW64` | `/c/Projects` |
| Ubuntu | `ten@may:~$` | `/mnt/c/Projects` |

## Công cụ

| Công cụ | Phiên bản | Dùng để làm gì |
|---|---|---|
| Git for Windows | mới nhất | Tải repo; kèm Git Bash để chạy các script `.sh` |
| Docker Desktop | mới nhất | Build app và chạy test. Node.js và .NET nằm trong container |
| VMware Workstation Pro | 26H2 | Chạy 6 VM. Miễn phí |
| Ubuntu trên WSL | 24.04 | Máy điều khiển; Ansible không chạy trực tiếp trên Windows |
| Ubuntu Server ISO | 24.04.5 | Hệ điều hành cho VM |
| xorriso | apt Ubuntu | Đóng gói ISO cài tự động |
| ansible-core | 2.21.7 | Cấu hình các VM |
| ansible-lint, yamllint | 26.11.1, 1.38.0 | Kiểm tra lỗi và quy ước |
| Molecule | 26.12.0 | Test role trong container |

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

Kiểm tra trước khi cài: mở **PowerShell**, dán cả khối. Nó chỉ đọc thông tin, không đổi gì trên máy.

```powershell
$c = Get-CimInstance Win32_ComputerSystem
[pscustomobject]@{
  Windows  = (Get-CimInstance Win32_OperatingSystem).Caption
  RamGB    = [math]::Round($c.TotalPhysicalMemory / 1GB)
  AoHoa    = $c.HypervisorPresent -or (Get-CimInstance Win32_Processor).VirtualizationFirmwareEnabled
  Winget   = [bool](Get-Command winget -ErrorAction SilentlyContinue)
  OTrongGB = (Get-PSDrive -PSProvider FileSystem | Where-Object Used | ForEach-Object { "$($_.Name): $([math]::Floor($_.Free / 1GB))" }) -join ', '
} | Format-List
```

- `AoHoa` là `False`: khởi động lại, vào BIOS (thường là F2 hoặc Del), bật *Intel VT-x* hoặc *AMD SVM*.
- `Winget` là `False`: mở Microsoft Store, cập nhật **App Installer**.

## Phần nào đã chạy thử từ đầu

| Bài | Trạng thái |
|---|---|
| 1, 2 | Các phần mềm đã cài và chạy trên máy này. **Chưa** cài lại trên Windows trắng thật. Link tải, tên gói và checksum ISO kiểm tra ngày 29/12/2026 |
| 3 đến 6 | Đã làm lại từ đầu ngày 28/12/2026 với Ubuntu, bản clone, vault và 6 VM đều mới. Kho backup thứ hai và cách deploy mới được thêm sau lần đó: đã chạy trên 6 VM cũ, và trên máy trắng dạng container trong CI |
| 7 | Đã nhận tin báo lỗi và hết lỗi thật trên Telegram |

Máy đã dùng: Windows 11, i3-1125G4, 16 GB RAM.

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

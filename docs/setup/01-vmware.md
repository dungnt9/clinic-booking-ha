# Cài VMware và mạng VMnet8

1. Đăng nhập <https://support.broadcom.com>, tìm "VMware Workstation Pro", tải 26H2
   cho Windows. winget không có gói này.
2. Cài đặt. Nếu trình cài đặt hỏi về Windows Hypervisor Platform thì đồng ý, vì
   máy đang dùng WSL. Khởi động lại nếu được yêu cầu.
   Cách khác: `scripts/workstation/install-vmware.ps1` (quyền admin) làm bước 2 và 3 tự động. Mã
   thoát 3010 mà VMware chưa có trên máy nghĩa là phải khởi động lại Windows rồi chạy lại.
3. Mở **Virtual Network Editor** bằng quyền admin, chọn VMnet8:
   - Subnet IP `192.168.77.0`, mask `255.255.255.0`
   - NAT Settings: gateway `192.168.77.2`
   - DHCP Settings: `192.168.77.128` đến `192.168.77.254`

Kiểm tra trong PowerShell, kết quả cần là `192.168.77.1`:

```powershell
Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "*VMnet8*" | Select-Object IPAddress
```

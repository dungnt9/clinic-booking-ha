# VMware và mạng VMnet8

## 1. Tải bộ cài

Tạo tài khoản miễn phí tại <https://support.broadcom.com>, tìm "VMware Workstation Pro", tải bản 26H2 cho
Windows. `winget` không có gói này.

## 2. Cài và cấu hình mạng

**Cách tự động.** Mở PowerShell bằng *Run as administrator*, thay tên file cho đúng:

```powershell
cd C:\Projects\clinicup
powershell -ExecutionPolicy Bypass -File scripts\workstation\install-vmware.ps1 -Installer C:\duong\dan\VMware-Workstation-Full-26H2.exe
```

Kết quả nằm trong `install-vmware.log` cạnh bộ cài. Mã thoát 3010 mà VMware chưa có trên máy nghĩa là phải khởi
động lại Windows rồi chạy lại ([sự cố](../incidents/2026-12-27-vmware-exit-3010.md)).

**Cách bằng tay.** Chạy bộ cài. Nếu được hỏi về Windows Hypervisor Platform thì đồng ý, vì máy dùng WSL. Sau đó
mở **Virtual Network Editor** bằng quyền admin, chọn VMnet8:

- Subnet IP `192.168.77.0`, mask `255.255.255.0`
- NAT Settings: gateway `192.168.77.2`
- DHCP Settings: `192.168.77.128` đến `192.168.77.254`

## 3. Kiểm tra

Kết quả phải là `192.168.77.1`:

```powershell
Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "*VMnet8*" | Select-Object IPAddress
```

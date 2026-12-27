# VMware và mạng VMnet8

## 1. Tải bộ cài

Cần bản 26H2 cho Windows, khoảng 280 MB. `winget` không có gói này. Chọn một trong hai nguồn:

**Broadcom.** Tạo tài khoản miễn phí tại <https://support.broadcom.com>, tìm "VMware Workstation Pro". Lưu file
vào `Downloads\vmware-installer\` với tên `VMware-Workstation-Full-26H2-25993741.exe`.

**archive.org, không cần tài khoản.** Đây là bản lưu do bên thứ ba đăng nên phải kiểm tra chữ ký. Mở PowerShell
thường:

```powershell
$dir = "$env:USERPROFILE\Downloads\vmware-installer"
$file = "$dir\VMware-Workstation-Full-26H2-25993741.exe"
New-Item -ItemType Directory -Force $dir
curl.exe -fL --retry 10 --retry-all-errors --retry-delay 5 -C - -o $file https://archive.org/download/vmwareworkstationarchive/26H2/VMware-Workstation-Full-26H2-25993741.exe
Get-AuthenticodeSignature $file | Format-List Status, SignerCertificate
```

`Status` phải là `Valid` và người ký phải là `CN=Broadcom Inc`; nếu không thì xoá file. Mạng rớt giữa chừng thì
chạy lại lệnh `curl.exe`, nó tải tiếp phần còn thiếu.

## 2. Cài và cấu hình mạng

**Cách tự động.** Mở PowerShell bằng *Run as administrator*:

```powershell
cd C:\Projects\clinic-booking-ha
powershell -ExecutionPolicy Bypass -File scripts\workstation\install-vmware.ps1
```

Script chỉ cài khi file có chữ ký Broadcom. File nằm ở chỗ khác thì thêm `-Installer <đường dẫn>`.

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

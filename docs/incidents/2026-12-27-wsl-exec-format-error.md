# WSL báo `Exec format error` khi gọi `vmrun.exe`

**Ngày:** 27/12/2026

- **Triệu chứng:** script đo dừng trước khi tắt máy nào, dù trước đó vẫn gọi được.
- **Nguyên nhân:** `WSLInterop` không còn trong `binfmt_misc`. Chưa rõ vì sao. Nghi ngờ container Molecule
  `privileged` vì lỗi đến ngay sau một lần chạy, nhưng lần chạy sau đó không gây lại lỗi.
- **Khắc phục:** `wsl -d Ubuntu-24.04 -u root -- sh -c 'echo ":WSLInterop:M::MZ::/init:PF" > /proc/sys/fs/binfmt_misc/register'`

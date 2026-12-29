# Mật khẩu của hệ thống (Ansible Vault)

Mật khẩu database, Grafana, khoá mã hoá backup và chứng chỉ HTTPS nằm trong `inventories/lab/group_vars/all/vault.yml`, đã mã hoá.
Khoá mở nằm ở `~/.config/clinicup/vault_pass` trong WSL, ngoài repo.

## Người mới: tạo vault của riêng bạn

File trong repo chỉ mở được bằng khoá của chủ repo, nên phải tạo file mới. Script sinh khoá, mật khẩu ngẫu nhiên
và chứng chỉ tự ký, rồi thay `vault.yml`. Nó dừng lại nếu máy đã có khoá.

```bash
source ~/.venvs/clinicup/bin/activate
bash scripts/workstation/create-vault.sh
```

`git status` sẽ báo `vault.yml` đã đổi. Đúng như vậy: đó là vault của bạn, đừng khôi phục lại bản cũ.

## Xem và sửa

```bash
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ansible-vault view inventories/lab/group_vars/all/vault.yml
ansible-vault edit inventories/lab/group_vars/all/vault.yml
```

Mỗi lần mở Ubuntu phải chạy lại dòng `export`.

## Sao lưu khoá

Mất khoá là không mở lại được vault, và **mọi bản backup cũng không đọc được nữa**. Lưu một bản vào trình quản lý mật khẩu, không đưa vào repo.

Bản sao trên Windows, chạy trong PowerShell tại thư mục repo:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\workstation\backup-vault-key.ps1
powershell -ExecutionPolicy Bypass -File scripts\workstation\restore-vault-key.ps1   # khi WSL mất khoá
```

Bản sao nằm ở `%USERPROFILE%\.clinicup\vault_pass.dpapi`, chỉ mở được bằng đúng tài khoản Windows
này trên máy này. Nó cứu được khi hỏng WSL, **không cứu được** khi hỏng ổ đĩa hoặc cài lại
Windows. Vì vậy vẫn cần thêm một bản trong trình quản lý mật khẩu.

# Khoá mở Ansible Vault

Mật khẩu của hệ thống nằm trong `inventories/lab/group_vars/all/vault.yml`, đã mã hoá.
Khoá mở nằm ở `~/.config/clinicup/vault_pass` trong WSL. **Hãy sao lưu khoá này** vào trình
quản lý mật khẩu và không đưa vào repo.

```bash
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
ansible-vault view inventories/lab/group_vars/all/vault.yml
ansible-vault edit inventories/lab/group_vars/all/vault.yml
```

Bản sao trên Windows, chạy trong PowerShell tại thư mục repo:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\workstation\backup-vault-key.ps1
powershell -ExecutionPolicy Bypass -File scripts\workstation\restore-vault-key.ps1   # khi WSL mất khoá
```

Bản sao nằm ở `%USERPROFILE%\.clinicup\vault_pass.dpapi`, chỉ mở được bằng đúng tài khoản Windows
này trên máy này. Nó cứu được khi hỏng WSL, **không cứu được** khi hỏng ổ đĩa hoặc cài lại
Windows. Vì vậy vẫn cần thêm một bản trong trình quản lý mật khẩu.

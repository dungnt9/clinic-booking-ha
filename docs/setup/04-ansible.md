# Ansible

Trong Ubuntu:

```bash
cd /mnt/c/Projects/clinic-booking-ha
python3 -m venv ~/.venvs/clinicup
source ~/.venvs/clinicup/bin/activate
pip install -r requirements.txt
ansible-galaxy collection install --timeout 300 -r requirements.yml
```

Kiểm tra, `config file` phải trỏ vào `ansible.cfg` của repo:

```bash
ansible --version
ansible-lint --version
molecule --version
```

Mỗi lần mở Ubuntu phải chạy lại dòng `source`.

Không dùng ansible-core 2.22: bản này đòi Python 3.13, còn Ubuntu 24.04 có 3.12.

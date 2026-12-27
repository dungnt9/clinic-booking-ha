# Ansible và công cụ kiểm tra

Trong Ubuntu:

```bash
python3 -m venv ~/.venvs/clinicup
source ~/.venvs/clinicup/bin/activate
pip install -r /mnt/c/Users/Dung/Downloads/Project/clinicup/requirements.txt
ansible-galaxy collection install --timeout 300 -r /mnt/c/Users/Dung/Downloads/Project/clinicup/requirements.yml
```

Kiểm tra:

```bash
ansible --version
ansible-lint --version
yamllint --version
molecule --version
```

Không dùng ansible-core 2.22: bản này đòi Python 3.13, còn Ubuntu 24.04 có 3.12.

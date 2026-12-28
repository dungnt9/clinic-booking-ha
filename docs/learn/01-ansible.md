# Ansible

## Là gì, giải quyết vấn đề gì
Công cụ cấu hình server qua SSH, không cần cài agent. Ta mô tả **trạng thái mong muốn**,
Ansible chỉ sửa phần chưa đúng. Không có nó, 6 server cấu hình tay sẽ dần lệch nhau và không
ai dám dựng lại.

## Nguyên lý
- **Inventory** (`inventories/lab/hosts.yml`): có máy nào, thuộc group nào.
- **Playbook** (`playbooks/`): group nào nhận role nào, theo thứ tự nào.
- **Role** (`roles/`): một nhiệm vụ. `defaults` là giá trị mặc định, `tasks` là việc cần làm,
  `templates` là file cấu hình, `handlers` chỉ chạy khi có thay đổi.
- **Idempotent**: chạy lần 2 phải `changed=0`. Module `apt`, `template` tự làm được. Với
  `command`, ta thêm `creates:` để nó bỏ qua khi kết quả đã có.
- **Độ ưu tiên biến**, thấp đến cao: `defaults` → `group_vars` → `host_vars` → `--extra-vars`.

## Trong dự án
- Vai trò primary/replica là **group**, nên failover là một thay đổi trong Git.
- `serial: 1` ở app và load balancer: sửa từng máy, máy còn lại vẫn phục vụ.
- Role `app` rút máy khỏi HAProxy, khởi động lại, chờ `/readyz` rồi mới làm máy tiếp theo. Vì sao cần bước chờ:
  [sự cố bản build hỏng](../incidents/2026-12-28-broken-release-took-the-site-down.md).
- Mật khẩu nằm trong Ansible Vault, khoá mở nằm ngoài repo.

## Cách kiểm tra
```bash
ansible-inventory --graph
ansible all -m ping
ansible-playbook playbooks/site.yml --check --diff
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| `UNREACHABLE` | `ssh -v ops@<ip>` | Sai key, sai user, ufw chặn |
| `role ... was not found` | `ansible-config dump --only-changed` | Sai `roles_path`, chạy sai thư mục |
| `ansible.cfg` bị bỏ qua | `ls -ld .` | Thư mục cho mọi user ghi, hay gặp ở `/mnt/c` |
| `no vault secrets found` | `echo $ANSIBLE_VAULT_PASSWORD_FILE` | Chưa export biến |
| Lần 2 vẫn `changed` | chạy với `--diff` | `command` thiếu `creates` hoặc `changed_when` |

## Câu hỏi phỏng vấn
1. Idempotent là gì, làm sao để một `command` idempotent?
2. Handler khác task thế nào? Khi nào cần `meta: flush_handlers`?
3. `--extra-vars` có rủi ro gì? (Xem nhật ký: nó từng đè lên cả `localhost`.)
4. Ansible khác Terraform ở đâu?

## Tự luyện
1. Thêm gói `htop` vào mọi máy, chạy hai lần và giải thích `changed`.
2. Đổi múi giờ chỉ cho db1 bằng `host_vars`.
3. Sửa tay một file trên server, chạy lại playbook và xem `--diff`.

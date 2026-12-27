# Nhật ký sự cố

Chỉ ghi sự cố thật đã gặp. Sự cố tạo có chủ đích ở giai đoạn 4 sẽ có post-mortem riêng.

## 2026-12-26: Molecule báo `The role 'haproxy' was not found`

- **Triệu chứng:** `molecule test` dừng ở bước `syntax`.
- **Nguyên nhân:** Molecule chạy trong `roles/<role>` và không đọc `roles_path` của
  `ansible.cfg` ở gốc repo.
- **Khắc phục:** đặt `ANSIBLE_ROLES_PATH: ${MOLECULE_PROJECT_DIRECTORY}/..` trong
  `molecule.yml`.

## 2026-12-26: Molecule báo `Unsupported parameters: networks.ipam_config`

- **Triệu chứng:** bước `create` của role `keepalived` thất bại.
- **Nguyên nhân:** module tạo container không nhận subnet ở vị trí đó.
- **Khắc phục:** bỏ subnet cố định, bài test tự tính IP ảo từ mạng Docker cấp.

## 2026-12-26: `ansible-galaxy` báo `The read operation timed out`

- **Triệu chứng:** cài collection trong WSL thất bại dù DNS vẫn hoạt động.
- **Nguyên nhân:** mạng chậm vì đang tải ISO cùng lúc, thời gian chờ mặc định quá ngắn.
- **Khắc phục:** thêm `--timeout 300`.

## 2026-12-26: PostgreSQL báo `Destination directory .../conf.d does not exist`

- **Triệu chứng:** role `postgresql` dừng khi ghi cấu hình, dù cluster đã được tạo.
- **Nguyên nhân:** role ghi đè toàn bộ `/etc/postgresql-common/createcluster.conf`, làm mất
  thiết lập mặc định `add_include_dir = 'conf.d'`.
- **Khắc phục:** dùng `lineinfile` để chỉ sửa dòng `create_main_cluster`.
- **Bài học:** không thay cả file cấu hình của gói phần mềm khi chỉ cần đổi một giá trị.

## 2026-12-26: `pg_createcluster` báo `required configuration file ... does not exist`

- **Triệu chứng:** primary chạy đúng, replica dừng sau khi `pg_basebackup` đã thành công.
- **Nguyên nhân:** Ubuntu để cấu hình ở `/etc/postgresql`, ngoài thư mục dữ liệu, nên bản
  clone không có `postgresql.conf` để `pg_createcluster` dùng lại.
- **Khắc phục:** tạo cluster trước để có cấu hình, bỏ thư mục dữ liệu rỗng vừa tạo, rồi
  clone. Bước bỏ thư mục chỉ chạy khi chính lần chạy đó vừa tạo ra nó.

## 2026-12-26: unit test `BackupTooOld` không kích hoạt cảnh báo

- **Triệu chứng:** CI đỏ ở `molecule (monitoring)`. `promtool test rules` báo `exp: {} 1`,
  `got: nil`, trong khi các luật khác đạt.
- **Nguyên nhân:** dữ liệu giả cách nhau 1 giờ. Prometheus coi một mẫu là hết hạn sau 5 phút,
  nên điều kiện `for: 5m` không bao giờ đủ. Luật cảnh báo đúng, dữ liệu test sai.
- **Khắc phục:** cho dữ liệu giả mỗi phút một mẫu.

## 2026-12-26: tác vụ trên `localhost` báo `module interpreter ... was not found`

- **Triệu chứng:** test toàn hệ thống dừng ở role `app`, bước đọc gói cài trên máy điều khiển.
- **Nguyên nhân:** kiểu kết nối Docker được truyền bằng `--extra-vars`. Biến này có độ ưu tiên
  cao nhất nên đè cả lên `localhost`, và Ansible tìm Python ở sai máy.
- **Khắc phục:** đặt biến vào `group_vars/all`. `localhost` tự có `ansible_connection: local` ở
  mức host nên không bị ảnh hưởng.

## 2026-12-26: test báo hệ thống không hồi phục sau khi tắt lb1

- **Triệu chứng:** `not writable again after 120 s`, dù Keepalived đã đạt test riêng.
- **Nguyên nhân:** biến đếm phút được tăng bên trong `$(book)`, tức là trong subshell, nên giá trị
  mới bị mất. Mọi lần thử đặt cùng một giờ và bị từ chối với mã 409, đúng thiết kế.
- **Khắc phục:** tăng biến ở ngoài subshell, và ghi thử khi hệ thống còn nguyên trước khi tắt máy.
- **Bài học:** test phải chứng minh nó đạt lúc mọi thứ bình thường. Nếu không, lỗi của test trông
  giống lỗi của hệ thống.

## 2026-12-26: CI đỏ vì Ansible Galaxy trả về 503

- **Triệu chứng:** job `lint` dừng ở `ansible-galaxy collection install`, các job sau bị bỏ qua.
  Commit đó không sửa gì liên quan. Chạy tại máy cũng lỗi: `HTTP Code: 503, Service Unavailable`.
- **Nguyên nhân:** `galaxy.ansible.com` ngừng phục vụ. CI và máy điều khiển đều phụ thuộc vào nó.
  `requirements.yml` còn chỉ ghi phiên bản tối thiểu, nên mỗi lần cài có thể ra bản khác nhau.
- **Khắc phục:** lấy collection từ GitHub theo tag cố định, đúng các phiên bản đã test. Cài và lint
  đạt trong lúc Galaxy vẫn trả về 503.
- **Đánh đổi:** không còn tự nhận bản mới, phải chủ động nâng tag.

## 2026-12-27: bộ cài VMware thoát sau 3 giây với mã 3010

- **Triệu chứng:** script cài chạy với quyền admin, không báo lỗi, nhưng VMware không có trên máy.
- **Điều tra:** `%TEMP%\vminst.log` ghi `Reboot required by [VC Redist]`. Log của Visual C++ ghi
  `restart: Required`, dù phiên bản cần thiết (14.51) đã có sẵn.
- **Nguyên nhân:** Visual C++ được cập nhật ngày 26/12 và Windows chưa khởi động lại từ đó. Bộ cài
  VMware dừng trước khi cài phần chính.
- **Khắc phục:** khởi động lại Windows rồi chạy lại script. Chưa kiểm chứng.

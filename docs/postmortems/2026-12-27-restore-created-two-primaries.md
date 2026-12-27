# Khôi phục dữ liệu xong thì có hai primary

**Ngày:** 27/12/2026, trên 6 VM của lab. **Ảnh hưởng:** hai primary từ 13:52:48 đến khoảng 13:56. 40 lịch
hẹn được ghi vào db1 và 45 lịch vào db2. Dữ liệu thử, không có người dùng thật.

## Tóm tắt

Runbook khôi phục chạy đúng từng bước, dữ liệu khớp, và bài diễn tập được ghi là đạt. 34 giây sau khi
được clone lại, db2 tự promote thành primary thứ hai.

## Diễn biến

| Giờ | Sự kiện |
|---|---|
| 13:51:15 | Xoá bảng, bắt đầu khôi phục db1 về 13:51:12 |
| 13:51:39 | Đặt lịch lại được, dữ liệu khớp 637/637 dòng |
| 13:52:14 | db2 chạy lại sau khi clone từ db1 |
| 13:52:48 | db2 kết thúc khôi phục, mở timeline 5 và nhận ghi |
| 13:53:07 | Prometheus thấy hai primary, `MultiplePrimaries` |
| khoảng 13:56 | Đo độ trễ replication hai lần không ra số, kiểm tra và dừng db2 |
| 13:57 | Tập lại: db2 rồi db1 không khởi động được, website ngừng |
| khoảng 14:03 | Khôi phục với `--target-timeline=current`, dữ liệu khớp 678/678 dòng |

## Nguyên nhân

1. `pgbackrest restore` ghi `recovery_target_time` và `recovery_target_action = 'promote'` vào
   `postgresql.auto.conf`, và chúng ở lại đó sau khi khôi phục xong.
2. `pg_basebackup` chép file này sang db2. db2 chạy tới một giao dịch sau mốc đó thì dừng và tự promote.
3. db2 đẩy timeline 5 lên kho backup. PostgreSQL mặc định theo timeline mới nhất, nên lần khôi phục sau
   báo `requested timeline 5 is not a child of this server's history`.

Lần ngừng thứ hai nặng thêm vì script diễn tập vẫn chạy tiếp sau khi bước dựng lại db2 đã lỗi.

## Khắc phục

- Role `postgresql` xoá mọi dòng `recovery_target*` trên replica trước khi khởi động.
- Runbook khôi phục: thêm `ALTER SYSTEM RESET`, thêm `--target-timeline=current`, và kiểm tra lại
  `pg_is_in_recovery()` sau 2 phút.
- Molecule clone replica từ một primary còn `recovery_target_time`. Bỏ phần sửa thì test báo đỏ vì replica tự
  promote.
- Tập lại trọn quy trình: khớp 678/678 dòng, mở lại dịch vụ sau 24 giây, db2 vẫn là replica khi kiểm tra
  ba lần trong hơn một phút.

## Còn thiếu

- Chốt chặn hai primary (`postgresql-single-primary`) chỉ kiểm tra lúc khởi động, nên không ngăn được một
  replica đang chạy tự promote. `MultiplePrimaries` là lớp phát hiện duy nhất.

## Bài học

Kiểm tra dữ liệu xong chưa phải là xong: phải theo dõi cả cụm sau khôi phục. Kết quả trống khi đo là
dấu hiệu cần điều tra, không phải lỗi để chạy lại.

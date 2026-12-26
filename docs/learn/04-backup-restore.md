# Backup và restore với pgBackRest

## Là gì, giải quyết vấn đề gì
pgBackRest lưu bản sao đầy đủ của PostgreSQL và toàn bộ WAL sau đó. Nhờ vậy ta khôi phục được
về **đúng một thời điểm**, ví dụ một giây trước khi ai đó xoá nhầm bảng.

`pg_dump` đơn giản hơn nhưng chỉ khôi phục được về lúc chạy dump, có thể mất cả ngày dữ liệu.

## Nguyên lý
- **Full**: chép tất cả. **Differential**: chỉ phần thay đổi từ bản full gần nhất.
- **WAL archiving**: `archive_command` đẩy từng file WAL sang lb2, muộn nhất 5 phút một lần.
- **PITR**: khôi phục bản backup, rồi chạy lại WAL đến thời điểm `--target`.
- Lịch chạy bằng systemd timer trên lb2, `Persistent=true` để chạy bù nếu máy tắt đúng giờ đó.

Backup chưa từng restore thử thì chưa thể coi là backup. Bài test của role này xoá bảng, khôi
phục và so checksum trên mỗi lần push.

## Cách kiểm tra
```bash
sudo -u pgbackrest pgbackrest --stanza=clinicup info        # trên lb2
sudo -u postgres pgbackrest --stanza=clinicup check         # trên primary
systemctl list-timers 'pgbackrest*'                         # trên lb2
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| `archive-push` lỗi | `SELECT * FROM pg_stat_archiver` | SSH sang lb2 hỏng, lb2 hết đĩa |
| `unable to find primary cluster` | `check` | Primary đang tắt hoặc sai địa chỉ |
| Ổ đĩa primary đầy dần | `du -sh /var/lib/postgresql/16/main/pg_wal` | WAL không đẩy đi được nên không bị xoá |
| Restore dừng ở `recovery ended before configured recovery target` | xem `--target` | Thời điểm muộn hơn WAL cuối cùng đã lưu |

## Câu hỏi phỏng vấn
1. Full, differential, incremental khác nhau thế nào khi restore?
2. PITR cần những gì để hoạt động?
3. Kho backup nằm trên lb2 có rủi ro gì? Quy tắc 3-2-1 nói gì?
4. Làm sao biết backup vẫn chạy khi không ai nhìn?

## Tự luyện
1. Xoá vài lịch hẹn, khôi phục theo [runbook](../runbooks/restore-database.md), đo thời gian.
2. Chặn SSH từ db1 sang lb2, quan sát `pg_wal` và cảnh báo `WalArchivingFails`.

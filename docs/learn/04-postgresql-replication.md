# PostgreSQL streaming replication

## Là gì, giải quyết vấn đề gì
Replica nhận mọi thay đổi từ primary gần như ngay lập tức. Primary chết thì replica có thể lên
thay. Replication **không phải backup**: lệnh `DROP TABLE` cũng được sao chép sang.

## Nguyên lý
- **WAL**: mọi thay đổi được ghi vào nhật ký WAL trước khi ghi vào bảng.
- `pg_basebackup` chép toàn bộ dữ liệu một lần, sau đó replica nhận WAL liên tục.
- File `standby.signal` khiến PostgreSQL chạy ở chế độ replica, chỉ đọc.
- **Bất đồng bộ**: primary không chờ replica. Nhanh hơn, nhưng primary chết đột ngột có thể mất
  vài giao dịch cuối. Đó là **RPO**. **RTO** là thời gian đến khi ghi lại được.
- **Promote** (`pg_promote()`): replica thành primary và mở một **timeline** mới.
- **Fencing**: phải chắc chắn primary cũ đã tắt. Hai primary cùng nhận ghi là split-brain, và
  không có cách tự động để gộp dữ liệu.

## Trong dự án
- App khai báo cả hai máy và chọn máy cho phép ghi (`TargetSessionAttributes.ReadWrite`).
- `postgresql-single-primary` chạy trước mỗi lần PostgreSQL khởi động: máy kia đang là primary thì từ chối chạy.
- File `guard.yml` dừng playbook khi inventory và dữ liệu trên máy mâu thuẫn.
- Quy trình: [runbook promote](../runbooks/promote-replica.md).

## Cách kiểm tra
```bash
sudo -u postgres psql -c "SELECT client_addr, state, sent_lsn, replay_lsn FROM pg_stat_replication"
sudo -u postgres psql -Atc "SELECT pg_is_in_recovery()"     # f = primary, t = replica
```

## Troubleshooting
| Triệu chứng | Lệnh | Nguyên nhân thường gặp |
|---|---|---|
| `pg_stat_replication` rỗng | log trên replica | Sai mật khẩu, `pg_hba.conf`, ufw |
| `requested WAL segment has already been removed` | log trên replica | Mất kết nối lâu hơn `wal_keep_size`, phải clone lại |
| `cannot execute INSERT in a read-only transaction` | `pg_is_in_recovery()` | Đang nối vào replica |
| Playbook báo `listed as replica, but its data directory says otherwise` | xem `standby.signal` | Đã failover nhưng chưa sửa inventory |
| Độ trễ báo 0 nhưng dữ liệu cũ | `pg_stat_replication` trên **primary** | Replica mất kết nối vẫn tự báo trễ 0 |

## Câu hỏi phỏng vấn
1. RPO, RTO là gì? Replication đồng bộ thay đổi hai số này ra sao?
2. Vì sao dự án không tự động promote?
3. Primary cũ bật lại sau failover thì chuyện gì xảy ra?
4. Vì sao có replica rồi vẫn cần backup?

## Tự luyện
1. Dừng replica 2 phút trong khi ghi dữ liệu, bật lại và xem nó đuổi kịp.
2. Làm theo runbook promote, ghi lại RTO.
3. Thử chạy playbook khi chưa sửa inventory và đọc thông báo lỗi.

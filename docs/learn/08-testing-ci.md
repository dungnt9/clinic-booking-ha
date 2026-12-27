# Kiểm thử hạ tầng và CI

## Giải quyết vấn đề gì
Lỗi cấu hình thường chỉ lộ ra trên server thật. Ở đây mỗi lần push, GitHub dựng máy tạm, chạy
role rồi thử làm hỏng nó.

## Các lớp kiểm thử
| Lớp | Bắt được gì | Lệnh |
|---|---|---|
| yamllint, ansible-lint | Lỗi cú pháp, thói quen xấu | `bash scripts/test.sh lint` |
| Molecule | Một role chạy đúng và idempotent | `bash scripts/test.sh postgresql` |
| Failover của API | App tự tìm primary mới | `bash scripts/test-api-failover.sh` |
| Toàn hệ thống | Các role chạy được **cùng nhau**, chịu được mất máy | `bash scripts/test-platform.sh` |

Lớp cuối quan trọng nhất: từng role đều đạt nhưng ghép lại vẫn có thể lỗi vì firewall, thứ tự
chạy hoặc biến trùng nhau.

## Nguyên lý
- Molecule chạy theo thứ tự: `create → prepare → converge → idempotence → verify → destroy`.
- Container **không phải** VM: chung kernel, ổ đĩa `overlay`, tắt máy khác hẳn. Vì vậy số đo
  trong container không thay cho số đo trên VM.
- Test phải kiểm tra **kết quả** (dữ liệu quay lại, checksum khớp), không chỉ "lệnh không lỗi".

## Troubleshooting
| Triệu chứng | Cách xem | Nguyên nhân thường gặp |
|---|---|---|
| Đạt trên máy, đỏ trên CI | mục Annotations trên trang Actions | Khác phiên bản, thiếu file chưa commit |
| Lỗi ở `idempotence` | tìm dòng `changed:` | `command` thiếu `creates` |
| Lúc đạt lúc không | thêm `until`/`retries` | Test đo trước khi hệ thống kịp sẵn sàng |
| Hai lượt test phá nhau | `docker ps` | Trùng tên container |

## Câu hỏi phỏng vấn
1. Idempotence test chứng minh điều gì, và không chứng minh điều gì?
2. Vì sao cần test toàn hệ thống khi từng role đã đạt?
3. Kể một lỗi mà CI bắt được. (Có sẵn ví dụ trong [nhật ký sự cố](../incidents/README.md).)

## Tự luyện
1. Cố ý làm một task không idempotent, đẩy lên nhánh riêng và đọc kết quả CI.
2. Thêm một kiểm tra vào `tests/platform/verify.yml`.

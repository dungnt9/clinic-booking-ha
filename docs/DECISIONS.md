# Quyết định thiết kế

Mỗi mục: chọn gì, vì sao, đánh đổi gì. Danh sách công nghệ cố ý không dùng nằm trong [README](../README.md).

## 6 VM thay vì 5
2 LB + 2 app + 2 DB = 6. Bớt một DB thì không thể thử promote replica; bớt một
app thì app thành điểm chết duy nhất.

## Monitoring và kho backup đặt trên lb2
Đủ RAM thì nên có VM riêng. lb2 được chọn vì vẫn sống khi ta tắt lb1, app hoặc
DB, tức là các sự cố chính cần quan sát.

**Đánh đổi:** lb2 chết thì mất giám sát, tức là không còn cảnh báo nào cho đến khi sửa xong.
Backup thì không mất, vì còn kho thứ hai.

## Hai kho backup, đều mã hoá
Kho thứ hai nằm trên app2, có bản backup và WAL riêng, không chép lại từ lb2. Mã hoá vì backup chứa tên bệnh
nhân; khoá nằm trong Ansible Vault.

**Đánh đổi:** một kho chết thì WAL dồn lại trên primary cho đến khi kho đó sống lại, và WAL tới kho còn lại chậm
hơn (70 giây khi đo). Cả hai kho vẫn ở cùng một chỗ: cháy hoặc mất trộm cả phòng máy thì mất hết. Môi trường thật
cần thêm một bản ở nơi khác.

## Keepalived dùng unicast
Hai LB khai báo thẳng IP của nhau, không phụ thuộc multicast của mạng ảo.
Keepalived cũng theo dõi HAProxy: tiến trình HAProxy chết thì VIP phải chuyển,
dù VM vẫn sống. Không đặt mật khẩu VRRP vì nó đi qua mạng dạng rõ; thay vào đó ufw chỉ
nhận VRRP từ LB còn lại.

## Replication bất đồng bộ
Primary không chờ replica xác nhận, nên replica chết không làm treo lệnh ghi.
**Đánh đổi:** primary chết đột ngột có thể mất vài giao dịch cuối (RPO > 0).
Lần đo ngày 27/12/2026 mất 0/68 lịch, khi tải nhẹ.

## Promote thủ công
Hai node không đủ quorum: khi mất liên lạc, replica không biết primary đã chết
hay chỉ đứt mạng. Tự động promote có thể tạo ra hai primary (split-brain).
Runbook bắt buộc cô lập primary cũ (fencing) **trước** khi promote.

## App tự tìm primary
Connection string khai báo cả db1 và db2, kèm yêu cầu chỉ nối vào máy cho phép
ghi (Npgsql: `Target Session Attributes=read-write`). Sau khi promote không cần
sửa cấu hình app.

## HTTPS kết thúc tại HAProxy
Tên bệnh nhân không được đi qua mạng dạng rõ. Hai LB dùng chung một chứng chỉ cho VIP. Chứng
chỉ của lab là tự ký nên trình duyệt sẽ cảnh báo; môi trường thật cần chứng chỉ do CA cấp.
Chặng từ HAProxy vào app vẫn là HTTP trong mạng nội bộ.

## Không dùng fail2ban
SSH chỉ nhận key, và ufw chỉ cho máy quản trị cùng các máy backup kết nối. Không còn ai bên
ngoài để fail2ban chặn, nên thêm nó chỉ là thêm một thứ phải bảo trì.

## App mẫu nhỏ
API .NET đặt lịch khám và trang web React (`app/web`). API phục vụ luôn trang web nên không
cần thêm VM. `/healthz` cho biết tiến trình sống, `/readyz` cho biết nối được DB.

- Ràng buộc `UNIQUE (scheduled_at)` trong DB quyết định ai đặt được giờ, kể cả khi hai app
  nhận hai yêu cầu cùng lúc.
- Danh sách lịch là công khai nên không trả tên bệnh nhân.
- Mỗi lịch đã xác nhận có số thứ tự, dùng để đếm chính xác bản ghi bị mất khi đo RPO.
- Trang web hiện server nào đang trả lời (header `X-Served-By` do HAProxy thêm), để thấy
  failover ngay trên màn hình.

## Vai trò database là group trong inventory
Failover là một thay đổi trong Git. Nếu quên đổi group, role `postgresql` dừng lại thay vì ghi đè dữ liệu.

## Phiên bản bị giữ lại
- Grafana 12.4.18: bản 13.4.1 từng bị liveness probe kill liên tục trên cùng máy, trong dự án ticketrush.
- ansible-core 2.21: bản 2.22 cần Python 3.13, Ubuntu 24.04 có 3.12.

## Không dùng HashiCorp Vault
Chỉ có 4 bí mật và một người quản trị. Thêm nó là thêm một máy chủ phải vận hành, mà khoá mở vẫn phải cất ở
nơi khác. Ansible Vault là đủ.

## Danh sách công nghệ đã khoá
Muốn thêm công nghệ phải trả lời được: thiếu nó thì [tiêu chí nghiệm thu](ACCEPTANCE_CRITERIA.md) nào không đạt?

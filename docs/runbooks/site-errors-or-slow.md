# Runbook: website trả lỗi hoặc chậm

Dùng khi nhận cảnh báo `SiteReturnsErrors` (trên 5% yêu cầu lỗi 5xx), hoặc khi có người báo website chậm.
Chậm thì [không có cảnh báo](../incidents/2026-12-28-slow-alert-stayed-silent.md). Kẹt quá 30 giây thì HAProxy trả 504, tính là lỗi.

Chuẩn bị trong WSL, ở thư mục gốc repo:

```bash
source ~/.venvs/clinicup/bin/activate
export ANSIBLE_VAULT_PASSWORD_FILE=~/.config/clinicup/vault_pass
```

## 1. Vừa deploy xong?

Đây là nguyên nhân hay gặp nhất. Quay lại bản cũ trước, tìm lỗi sau: [deploy và quay lại](deploy-and-roll-back.md).

## 2. Khoanh vùng

Mở dashboard *Web traffic* trong Grafana (`http://192.168.77.12:3000`), rồi:

```bash
curl -ki https://192.168.77.10/readyz      # header x-served-by cho biết máy nào trả lời
ansible app -b -m command -a "journalctl -u appointments-api -p warning --since -15min --no-pager"
ansible database -b --become-user postgres -m command -a "psql -xc \"SELECT pid, state, wait_event_type, now() - query_start AS running, left(query, 80) AS query FROM pg_stat_activity WHERE state <> 'idle' ORDER BY query_start\""
ansible all -m command -a "uptime"
```

| Thấy | Nghĩa là | Làm |
|---|---|---|
| Chỉ một máy app lỗi | Máy đó hỏng | `ansible app1 -b -m service -a "name=appointments-api state=stopped"`, HAProxy tự bỏ nó ra |
| Cả hai app báo không nối được database | Database chết | [Promote replica](promote-replica.md) |
| Câu lệnh chạy hàng chục giây, `wait_event_type` là `Lock` | Bị khoá trong database | Xem câu lệnh đứng đầu, dừng bằng `SELECT pg_cancel_backend(<pid>)` |
| `load average` lớn hơn số CPU | Máy quá tải | Tìm tiến trình bằng `top` |

## 3. Xác nhận đã hết

Cảnh báo tự chuyển `HẾT LỖI`. Số liệu tính trên 5 phút gần nhất nên tin này tới chậm vài phút.

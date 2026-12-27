# Cảnh báo qua Telegram (không bắt buộc)

Thiếu bước này, cảnh báo chỉ hiện trên trang Alertmanager và Grafana.

1. Trong Telegram, nhắn `@BotFather`, gửi `/newbot` và lưu token.
2. Nhắn một tin bất kỳ cho bot mới, mở `https://api.telegram.org/bot<TOKEN>/getUpdates`, lấy
   số ở `chat.id`.
3. Thêm hai dòng vào Vault bằng `ansible-vault edit` ([cách dùng](04-vault-key.md)):

   ```yaml
   vault_telegram_bot_token: "<TOKEN>"
   vault_telegram_chat_id: <CHAT_ID>
   ```

4. Chạy `ansible-playbook playbooks/monitoring.yml`.

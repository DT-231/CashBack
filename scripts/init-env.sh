#!/usr/bin/env bash
# Sinh .env cục bộ từ .env.example, điền khóa ngẫu nhiên cho biến bí mật còn trống. KHÔNG ghi đè .env có sẵn.
# Dùng: scripts/init-env.sh   (docs/runbooks/env-and-secrets.md)
set -euo pipefail
cd "$(dirname "$0")/.."
[ -e .env ] && { echo "Đã có .env, không ghi đè. Xóa/đổi tên thủ công nếu thật sự muốn tạo lại." >&2; exit 1; }
grep -qxF '.env' .gitignore || { echo ".env chưa nằm trong .gitignore, dừng." >&2; exit 1; }
b64() { python3 -c "import secrets,base64;print(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())"; }
hex() { openssl rand -hex 32; }
umask 077
cp .env.example .env
fill() { # fill KEY VALUE: chỉ thay khi dòng KEY= đang trống
  local k="$1" v="$2"
  python3 - "$k" "$v" <<'P'
import re, sys
k, v = sys.argv[1:]
t = open(".env").read()
t, n = re.subn(rf"^{k}=[ \t]*$", lambda m: f"{k}={v}", t, flags=re.M)
if n == 0 and not re.search(rf"^{k}=", t, re.M): t += f"\n{k}={v}\n"
open(".env", "w").write(t)
P
}
fill SUBID_SECRET "$(hex)"
fill JWT_SECRET "$(hex)"
fill IP_SALT "$(hex)"
fill BANK_ENC_KEY "$(b64)"
fill BFF_SHARED_SECRET "$(hex | cut -c1-48)"
# AGENT_API_KEY cố ý KHÔNG điền: có khóa thì Tool API đòi Bearer cả ở localhost, làm hỏng luồng dev.
fill SHOPEE_AFF_ID "17309260250"
cat <<'M'
Đã tạo .env (quyền 0600, đã được .gitignore bỏ qua).
Email giao dịch KHÔNG tự điền (không sinh giá trị giả): SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, WEB_ORIGIN để trống.
  Khi MOCK=0, API từ chối khởi động nếu thiếu SMTP_HOST, SMTP_FROM hoặc WEB_ORIGIN không phải https://<domain> công khai (không localhost).
  Dev/CI chạy MOCK=1 (make dev/test) thì không cần.
BACKUP_ENC_KEY không nằm trong .env (script sao lưu đọc từ môi trường): tạo riêng, KHÁC BANK_ENC_KEY:
  python3 -c "import secrets,base64;print(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())"
Frontend: đặt BFF_SHARED_SECRET trong frontend/.env.local cùng giá trị với .env.
NHẮC PO: sao lưu SUBID_SECRET, JWT_SECRET, IP_SALT, BANK_ENC_KEY, BACKUP_ENC_KEY ra HAI nơi ngoài máy này.
  Mất BANK_ENC_KEY = không giải mã được tài khoản ngân hàng. Mất BACKUP_ENC_KEY = không khôi phục được sao lưu.
  Đổi SUBID_SECRET về sau: đưa khóa cũ vào SUBID_SECRET_PREVIOUS.
DB dev đã có dữ liệu mã hóa/ký bằng khóa cũ (kể cả dữ liệu review): sau khi đổi khóa chạy seed_ui_review.py clean rồi seed lại.
M

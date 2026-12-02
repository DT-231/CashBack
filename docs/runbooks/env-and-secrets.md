# Biến môi trường và khóa bí mật

Kết quả điều tra (2026-11-30). Không có `.env` nào trong repo; app và test vẫn chạy vì: **test** truyền giá trị qua `make_settings()` (`backend/tests/conftest.py`, `subid_secret="s"*32`, `_env_file=None`, xóa biến nhạy cảm khỏi môi trường); **dev** không có khóa thì chỉ chạy được phần không cần khóa. Không có chỗ nào sinh khóa ngẫu nhiên lúc chạy, và `config.py` không có mặc định cố định cho khóa (mặc định là chuỗi rỗng). Hai ngoại lệ cố định nằm ngoài `config.py`: `Makefile` (worker) và `infra/docker-compose.yml` (mật khẩu DB dev).

Thứ tự ưu tiên: biến môi trường thật > `.env` ở gốc repo (`load_settings`). Frontend đọc `process.env` (Next.js tự nạp `frontend/.env.local`); `frontend/.env.example` là mẫu.

## Bảng biến

| Biến | Nguồn khi dev | Nguồn khi test | Nếu thiếu | Nếu đổi | Tạo giá trị | Sao lưu |
|---|---|---|---|---|---|---|
| `SUBID_SECRET` | `.env`/môi trường; `make sync-once/settle-once/run-once` đọc `.env` (T-079: không còn khóa cứng) | `make_settings`: `"s"*32` | **Từ chối khởi động** (T-079). Tối thiểu 16 byte | **Link đã phát hành không giải mã được** (mất truy ngược đơn) trừ khi khóa cũ đưa vào `SUBID_SECRET_PREVIOUS` (tối đa 3) | `openssl rand -hex 32` | **Có** |
| `SUBID_SECRET_PREVIOUS` | `.env` | không | Rỗng = không có khóa cũ | Chỉ để giải mã, không ký. Trùng khóa hiện hành hoặc quá 3 khóa: từ chối khởi động | khóa `SUBID_SECRET` cũ, ngăn bằng dấu phẩy | **Có** (là khóa cũ) |
| `JWT_SECRET` | `.env` | không đặt trong `make_settings`; test truyền `jwt_secret=` trực tiếp (`test_core_security.py`) | **Từ chối khởi động** (T-079). Tối thiểu 32 ký tự | Mọi phiên đăng nhập hiện tại mất hiệu lực; **mã khôi phục 2FA băm bằng khóa này nên mã cũ không dùng được** | `openssl rand -hex 32` | **Có** |
| `BANK_ENC_KEY` (+ `BANK_ENC_KEY_ID`, `BANK_ENC_OLD_KEYS`) | `.env` | test truyền `bank_enc_key=` trực tiếp vào `Settings` (`test_core_config.py`) | Chỉ bắt buộc khi `WITHDRAWALS_ENABLED=1`: thiếu/yếu thì **từ chối khởi động**. | **Mất khóa = không giải mã được số tài khoản ngân hàng = không trả tiền được.** Đổi khóa: tăng `BANK_ENC_KEY_ID`, đưa khóa cũ vào `BANK_ENC_OLD_KEYS` (`k1:<khóa>`) | `python3 -c "import secrets,base64;print(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())"` | **Có, ngoài máy, hai nơi** |
| `BACKUP_ENC_KEY` | Chỉ `backend/scripts/backup_db.py` đọc từ `os.environ` (không nằm trong `Settings`) | `test_backup_db.py` tự đặt | Script từ chối chạy | **Mất khóa = không khôi phục được bản sao lưu.** Đổi khóa: bản cũ vẫn cần khóa cũ | như `BANK_ENC_KEY`, **khác giá trị** | **Có, ngoài máy và ngoài nơi để `.dump.enc`** |
| `BFF_SHARED_SECRET` | backend `.env` **và** `frontend/.env.local`, cùng giá trị | không | Rỗng: BFF không gửi IP khách, backend không tin `X-Visitor-IP`, mọi khách chung một bộ đếm rate limit (có cảnh báo khởi động nếu `BFF_ENABLED=1`). Có nhưng < 16 ký tự: backend từ chối khởi động | Đổi cả hai phía cùng lúc, nếu lệch thì quay về trạng thái rỗng | `openssl rand -hex 24` | Không cần (đổi được), nhưng giữ đồng bộ hai phía |
| `IP_SALT` | `.env` | không | **Từ chối khởi động** (T-079): rỗng sẽ không lưu `ip_hash`/`ua_hash`, mất dữ liệu chống gian lận không khôi phục được | Hash cũ và mới không so sánh được (cờ gian lận mất tương quan) | `openssl rand -hex 32` | **Có** |
| `AGENT_API_KEY` | `.env` | không | Khi `HOST` ngoài localhost: từ chối khởi động. Loopback: Tool API không cần khóa | Muse AI phải đổi theo | `openssl rand -hex 32` | Có (cấp lại được) |
| `SHOPEE_AFF_ID` | `.env` | `17399999999` (giả) | **Từ chối khởi động** (T-079) | Link mới mang ID mới; đơn cũ vẫn thuộc ID cũ | số affiliate của PO (`17309260250`) | Không bí mật |
| `DATABASE_URL` | `.env`; Makefile mặc định `postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/cashback`; compose cố định `cashback_dev` | integration dùng URL trên, tự skip nếu không có Postgres | `ConfigError: Thiếu biến môi trường: DATABASE_URL` khi tạo engine | trỏ sang DB khác | production: mật khẩu riêng, role tách (`db-roles.md`) | Có (DSN trong trình quản lý mật khẩu) |
| `WITHDRAWALS_ENABLED` | `.env` | mặc định `0` | Mặc định `0` (tắt rút tiền) | Bật thì yêu cầu `BANK_ENC_KEY` hợp lệ và `ADMIN_MFA_REQUIRED=1` | `0`/`1` | Không |
| `ADMIN_MFA_REQUIRED` | `.env` | mặc định `1` | Mặc định `1` | Tắt khi đang bật rút tiền: từ chối khởi động | `1` | Không |
| `SHOPEE_COOKIE`, `SHOPEE_WEB_COOKIE`, `SHOPEE_AF_AC_ENC_DAT`, `SHOPEE_WEB_ENC_DAT` | `.env` hoặc cookie mã hóa trong DB (T-063) | test xóa khỏi môi trường | Không đồng bộ/tìm thật được (MOCK=1 dùng fixture) | Hết hạn thì thay | lấy từ phiên của PO, không tự sinh | Không (hết hạn); không commit, không log |
| `SMTP_HOST`, `SMTP_FROM`, `WEB_ORIGIN` (cùng `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`) | `.env`; `init-env.sh` để trống, không sinh giá trị giả | `MOCK=1` không cần | **MOCK=0: từ chối khởi động** nếu thiếu `SMTP_HOST`/`SMTP_FROM` hoặc `WEB_ORIGIN` không phải `https://<domain>` công khai (không localhost, không đường dẫn). MOCK=1: `NullMailer`, không gửi gì | Đổi `WEB_ORIGIN`: liên kết trong thư đã gửi trỏ về domain cũ | nhà cung cấp SMTP của PO; domain thật | `SMTP_PASSWORD`: Có |
| `TELEGRAM_BOT_TOKEN` | `.env` | không | Rỗng = không gửi cảnh báo/email | Thay ở nhà cung cấp | từ Telegram/SMTP | Có |
| `API_BASE_URL` (frontend) | `frontend/.env.local` (`http://127.0.0.1:8080`) | test đặt riêng | BFF ném lỗi khi gọi API | | URL backend | Không bí mật |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | `frontend/.env.local` | không | Trang hỗ trợ hiện câu trung tính (Q-76) | Công khai, nhúng vào bản build | email hỗ trợ | Không bí mật |

## Ba điều không đảo ngược được

1. Đổi `SUBID_SECRET` mà không đưa khóa cũ vào `SUBID_SECRET_PREVIOUS` làm hỏng truy ngược đơn của mọi link đã phát hành.
2. Mất `BANK_ENC_KEY` thì không giải mã được tài khoản ngân hàng; tiền của người dùng không trả được.
3. Mất `BACKUP_ENC_KEY` thì không khôi phục được bản sao lưu. Bản sao lưu cần **cả hai** khóa 2 và 3 để dùng trọn vẹn (`backup.md`).

Cất mỗi khóa ở **hai nơi ngoài máy** (trình quản lý mật khẩu + bản in/ổ mã hóa khác), không cùng nơi với `.dump.enc`.

## Rủi ro đã tìm thấy

- ~~P0~~ **Đã xử lý (T-079, Q-87).** `Settings.validate_required_secrets()` chạy ở `main_api.main()` và `main_worker.main()`: thiếu/ngắn `SUBID_SECRET` (>= 16 byte), `JWT_SECRET` (>= 32 ký tự), `SHOPEE_AFF_ID`, `IP_SALT`, `BFF_SHARED_SECRET` (khi `BFF_ENABLED=1`), `BANK_ENC_KEY` (khi `WITHDRAWALS_ENABLED=1`) thì từ chối khởi động, nêu tên biến, không in giá trị. Mọi `SecretStr` vẫn mặc định rỗng (không có giá trị cố định, không sinh ngẫu nhiên). Test không đi qua hàm này.
- ~~P0 Makefile~~ **Đã xử lý:** `sync-once`/`settle-once`/`run-once` không còn khóa cứng; worker đọc `.env` như API.
- **P1** `docker-compose.yml` dùng mật khẩu DB cố định `cashback_dev` (chỉ dev, cổng loopback).
- **P1** `BACKUP_ENC_KEY` đọc bằng `os.environ` trong script sao lưu, không qua `Settings`.

## Tạo `.env` cục bộ

`scripts/init-env.sh` (không ghi đè nếu đã có `.env`). Sau khi chạy: sao lưu các khóa ra hai nơi ngoài máy. Nếu DB dev đã có dữ liệu mã hóa/ký bằng khóa cũ (kể cả dữ liệu review), sau khi đổi khóa phải `ALLOW_REVIEW_CLEAN=1 python backend/scripts/seed_ui_review.py clean` rồi `seed` lại.

## Xoay khóa đã thực hiện (đợt QA, 2026-11-30 18:33:45 +0700)
`.env` cũ được coi là đã lộ nên đã xoay `SUBID_SECRET`, `JWT_SECRET`, `IP_SALT`, `BANK_ENC_KEY`, `BFF_SHARED_SECRET` (đồng bộ sang `frontend/.env.local`); `BACKUP_ENC_KEY` không đổi (không nằm trong `.env`). Kiểm bằng dấu vân tay `sha256[:8]` trước/sau (khác hết), không in giá trị. Hệ quả: mọi phiên đăng nhập cũ hết hiệu lực (`JWT_SECRET`); chữ ký `sub_id` cũ không còn khớp (không đặt `SUBID_SECRET_PREVIOUS` vì chỉ còn dữ liệu dev; production cần đặt nếu còn đơn đang chờ đối soát); băm IP/click đổi (`IP_SALT`). Dữ liệu mã hóa bằng `BANK_ENC_KEY` lúc đó: 0 tài khoản ngân hàng, 0 TOTP, 0 cookie Shopee (nên không cần mã hóa lại). **Nhắc: sao lưu `.env` mới ra hai nơi ngoài máy.**

## Bí mật ngoài repo trên máy dev: `~/.cashback-secrets/` (quyền thư mục 700, tệp 600)
| Tệp | Nội dung | Dùng bởi |
|---|---|---|
| `backup.key` | `BACKUP_ENC_KEY` (khóa mã hóa sao lưu, xem `backup.md`) | `backend/scripts/backup_db.py` |
| `app-db.url` | URL đầy đủ của role `cashback_app` (`postgresql+psycopg://cashback_app:<mật khẩu>@127.0.0.1:5433/cashback`) | API khi `WITHDRAWALS_ENABLED=1` (từ chối chạy bằng superuser/chủ bảng) |
Nạp mà không in: `DATABASE_URL="$(cat ~/.cashback-secrets/app-db.url)" ... python -m app.main_api`. Luôn đọc từ tệp này; KHÔNG đặt lại mật khẩu role mỗi lần dựng môi trường (chỉ đổi khi xoay khóa, rồi ghi đè tệp). Không để bí mật ở Desktop/Downloads (đồng bộ iCloud) hay trong repo. Môi trường xem tay cho PO: `docs/qa/QA-RULES.md` mục "Luật môi trường xem tay".


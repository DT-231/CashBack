# Runbook: kiểm thử E2E trình duyệt (`make e2e`)

Playwright Test + axe-core, chạy với API thật (MOCK=1) và DB dev đã seed. Dùng Google Chrome có sẵn (không tải trình duyệt).

## Chạy
```
make e2e                                   # toàn bộ (~1,5 phút)
./scripts/e2e.sh e2e/states.spec.ts        # một file; thêm -g "tên" để lọc
```
Điều kiện: `make venv`, Docker (Postgres `infra-db-1`), `.env` và `frontend/.env.local` có sẵn (khóa cùng `BFF_SHARED_SECRET`).

## Script làm gì (`scripts/e2e.sh`)
Guard: bắt buộc `ALLOW_E2E=1` (`make e2e` đặt sẵn) và host DB là `127.0.0.1`/`localhost`; tên DB cố định `cashback_e2e` (không cấu hình được, tránh xóa nhầm).
1. Bật Postgres Docker; `DROP DATABASE IF EXISTS cashback_e2e` rồi `CREATE DATABASE cashback_e2e` (**DB riêng, không đụng DB dev `cashback`**).
2. `alembic upgrade head` trên DB e2e (schema do migration tạo), rồi `seed_ui_review.py seed` trên DB e2e (người dùng review + `review-payer`/`payer2` có 900.000 ₫ rút được).
3. Tạo role tối thiểu `cashback_e2e` (từ `infra/db/app-role.sql`, chỉ trong DB e2e) vì `WITHDRAWALS_ENABLED=1` từ chối superuser; API (cổng **18080**, `RL_WITHDRAW_PER_HOUR=20` chỉ cho e2e) chạy bằng role này.
4. `next build` vào `.next-e2e` và `next start` cổng **3100**: không đụng dev server 3000 và API 8080. (Vì `next.config.ts` có `distDir: process.env.NEXT_DIST_DIR || ".next"`.)
5. Playwright qua `http://localhost:3100` (BFF chỉ nhận Origin `localhost`, xem Q-94).
6. Dọn (`trap EXIT`): dừng tiến trình theo cổng, `DROP DATABASE cashback_e2e WITH (FORCE)`, `DROP ROLE cashback_e2e`. Không còn `DELETE FROM rate_limits`: DB mới tinh nên không cần, và không bao giờ chạy trên DB dev.

## Bộ test (`frontend/e2e/`)
| File | Nội dung |
|---|---|
| `00-login-errors` | đăng nhập sai: lỗi tiếng Việt (chạy đầu vì tính vào giới hạn tốc độ IP) |
| `guest` | mọi trang công khai × (390, 1440): `<title>`, không tràn ngang, không chữ thô, axe serious/critical, console; QA-001/003 |
| `member` | 6 trang thành viên × (390, 360, 1440); số dư khớp header/Ví/Rút tiền; tạo link sai; rút tiền sai; đổi mật khẩu; chặn admin; hết phiên |
| `admin` | 10 trang admin × (1440, 1024) sau TOTP; nhập mã TOTP (chờ sang cửa sổ 30 giây vì mã dùng một lần) |
| `states` | API 500 + Thử lại, mất mạng, API chậm 4 giây, bấm đúp, IDOR tài khoản ngân hàng |
| `payout` | luồng rút đầy đủ: yêu cầu → idempotency (gửi lặp không trừ hai lần) → phân quyền (thành viên khác, admin chưa TOTP bị chặn) → admin từ chối / duyệt → lỗi chuyển khoản / chi trả; số dư, bút toán, lịch sử đúng sau mỗi bước; giới hạn tốc độ rút. **Hệ thống không có route chuyển sang `processing`** (chỉ approve/reject/fail/mark-paid) nên không có bước đó |
| `keyboard` | Tab qua header khách, form đăng nhập, form rút tiền (chỉ bàn phím), dialog (bẫy focus, Esc, trả focus), `prefers-reduced-motion` |

Luật tĩnh liên quan (vitest, chạy trong `npm test`): `frontend/tests/qa-rules.test.ts`.

## Lỗi hay gặp
- "Cổng 18080/3100 đang bận": còn tiến trình cũ; `lsof -ti tcp:18080 | xargs kill`.
- 429 khi đăng nhập: chạy lại script (xóa `rate_limits`).
- 403 `csrf`: truy cập bằng `127.0.0.1` thay vì `localhost`.

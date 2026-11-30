# Runbook: kiểm thử E2E trình duyệt (`make e2e`)

Playwright Test + axe-core, chạy với API thật (MOCK=1) và DB dev đã seed. Dùng Google Chrome có sẵn (không tải trình duyệt).

## Chạy
```
make e2e                                   # toàn bộ (~1,5 phút)
./scripts/e2e.sh e2e/states.spec.ts        # một file; thêm -g "tên" để lọc
```
Điều kiện: `make venv`, Docker (Postgres `infra-db-1`), `.env` và `frontend/.env.local` có sẵn (khóa cùng `BFF_SHARED_SECRET`).

## Script làm gì
1. Bật Postgres, `alembic upgrade head`, `seed_ui_review.py clean` rồi `seed` (mật khẩu `E2E_…` hoặc `SEED_PASSWORD` nếu đặt).
2. Xóa `rate_limits` (giới hạn tốc độ lưu trong DB).
3. Tạo role DB tối thiểu `cashback_e2e` (từ `infra/db/app-role.sql`) vì `WITHDRAWALS_ENABLED=1` từ chối superuser; API (cổng **18080**) chạy bằng role này.
4. `next build` vào `.next-e2e` và `next start` cổng **3100**: không đụng dev server (3000) và API (8080) đang chạy.
5. Chạy Playwright qua `http://localhost:3100` (BFF chỉ nhận Origin `localhost`, xem Q-94).
6. Dọn: dừng tiến trình theo cổng, xóa role `cashback_e2e`, `seed clean`.

## Bộ test (`frontend/e2e/`)
| File | Nội dung |
|---|---|
| `00-login-errors` | đăng nhập sai: lỗi tiếng Việt (chạy đầu vì tính vào giới hạn tốc độ IP) |
| `guest` | mọi trang công khai × (390, 1440): `<title>`, không tràn ngang, không chữ thô, axe serious/critical, console; QA-001/003 |
| `member` | 6 trang thành viên × (390, 360, 1440); số dư khớp header/Ví/Rút tiền; tạo link sai; rút tiền sai; đổi mật khẩu; chặn admin; hết phiên |
| `admin` | 10 trang admin × (1440, 1024) sau TOTP; nhập mã TOTP (chờ sang cửa sổ 30 giây vì mã dùng một lần) |
| `states` | API 500 + Thử lại, mất mạng, API chậm 4 giây, bấm đúp, IDOR tài khoản ngân hàng |

Luật tĩnh liên quan (vitest, chạy trong `npm test`): `frontend/tests/qa-rules.test.ts`.

## Lỗi hay gặp
- "Cổng 18080/3100 đang bận": còn tiến trình cũ; `lsof -ti tcp:18080 | xargs kill`.
- 429 khi đăng nhập: chạy lại script (xóa `rate_limits`).
- 403 `csrf`: truy cập bằng `127.0.0.1` thay vì `localhost`.

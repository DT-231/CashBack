# Test plan QA (docs/qa/QA-RULES.md, Bước 1)

Nguồn: `docs/design/screen-inventory.md`, `HANDOFF.md`, route thật trong `frontend/src/app`. Môi trường: MOCK=1, seed `backend/scripts/seed_ui_review.py`.

## Vai trò và tài khoản seed
| Vai trò | Tài khoản | Ghi chú |
|---|---|---|
| Khách | (không đăng nhập) | |
| Thành viên | `review-member@example.test` | có link, đơn, ví, ngân hàng |
| Thành viên mới | `review-member2@example.test` | ví 0 ₫, chưa có link |
| Bị khóa | `review-locked@example.test` | kiểm thông báo khóa |
| Admin | `review-admin@example.test` + TOTP giả `JBSWY3DPEHPK3PXP` | phiên TOTP hết hạn → hỏi lại |

Mật khẩu = `SEED_PASSWORD` (đặt khi chạy seed, không ghi vào repo).

## Kích thước
1440 (desktop) · 1024 (admin, tablet ngang) · 768 · 390 (mobile chính) · 360 (mobile nhỏ). Ma trận bắt buộc: **1440, 768, 390**; thêm 1024 cho header/admin, 360 cho tràn ngang.

## Ma trận màn × trạng thái × vai trò
Ký hiệu vai trò: K khách, M thành viên, N thành viên mới, A admin. Trạng thái: mặc định, trống, đang tải, lỗi (API 500), mất mạng, hết phiên (401), chậm 3–5 s, kiểm tra form (rỗng/sai).

| Màn | Route | Vai trò | Trạng thái cần kiểm |
|---|---|---|---|
| Trang chủ khách | `/` | K | mặc định, dán link rỗng/sai/không phải shopee.vn, dialog "Vì sao tiền đang chờ", header 3 cỡ, FAQ |
| Trang chủ thành viên | `/` | M, N | tổng quan, link gần đây, trống (N), tạo link, lỗi tải + Thử lại |
| Đăng nhập | `/login` | K | rỗng, sai email, sai mật khẩu, khóa, chưa xác minh, 429, mất mạng, double-submit, Enter |
| Đăng ký | `/register` | K | rỗng, mật khẩu < 10, email trùng, emoji/khoảng trắng, thành công |
| Xác minh email | `/verify-email` | K | không token, token sai, thành công, gửi lại |
| Quên / đặt lại mật khẩu | `/forgot-password`, `/reset-password` | K | rỗng, sai định dạng, câu trung tính, token hết hạn, hai mật khẩu khác nhau |
| Link của tôi | `/links` | M, N | trống, danh sách, xem thêm, tạo link (rỗng/sai/hợp lệ), sao chép |
| Đơn hàng | `/orders` | M, N | lọc, trống, các trạng thái đơn |
| Ví | `/wallet` | M, N | 3 số dư, ví 0 ₫, lịch sử, xem thêm |
| Rút tiền | `/withdraw` | M, N | số tiền (âm, 0, thập phân, chữ, 1.250.000, vượt số dư, dưới tối thiểu), chưa có TK, thêm TK (rỗng/chữ), TK chờ 48 giờ, đã có yêu cầu mở, tính năng tắt |
| Tài khoản | `/account` | M, N | đổi mật khẩu (rỗng/ngắn/sai hiện tại), đăng xuất mọi thiết bị, ngân hàng mặc định/xóa, email chưa xác minh |
| Trang hệ thống | `/support`, `/terms`, `/privacy`, `/maintenance`, `/offline`, `/rate-limited`, `/session-expired`, 404, lỗi 500 | K, M | nội dung, nút, `<title>` |
| Admin: MFA | `/admin/mfa` | A | thiết lập, nhập mã (rỗng, 5 số, chữ, có khoảng trắng), mã khôi phục |
| Admin: Tổng quan | `/admin` | A | số liệu, việc cần xử lý, cảnh báo |
| Admin: Người dùng | `/admin/users` | A | tìm, khóa/mở (lý do < 3 ký tự) |
| Admin: Đơn hàng | `/admin/orders` | A | tìm mã đơn, lọc, trống |
| Admin: Rút tiền | `/admin/withdrawals` | A | tab trạng thái, duyệt, từ chối (lý do), đã chi trả (mã), xem số TK |
| Admin: Đơn mồ côi / Cờ gian lận / Đối soát / Sức khỏe / Cookie | `/admin/orphans`, `fraud-flags`, `reconciliation`, `health`, `session` | A | danh sách, trống, hành động có lý do, ẩn giá trị cookie |

## Luồng (Bước 2C)
F1 khách dán link → đăng ký → link được giữ · F2 đăng nhập → tạo link → sao chép · F3 theo dõi đơn → ví · F4 thêm ngân hàng → chờ 48 giờ · F5 yêu cầu rút → admin duyệt → đã chi trả · F6 quên/đặt lại mật khẩu · F7 xem chi tiết link (hoãn, Q-89) · F8 admin: TOTP, khóa người dùng, đối soát.
Kiểm số liệu khớp: header ↔ Ví ↔ Rút tiền ↔ Tổng quan ↔ admin. Phân quyền: thành viên vào `/admin` bị chặn; admin hết phiên TOTP bị hỏi lại; A không xem được dữ liệu B (đổi id trên URL/API).

## Nhóm kiểm (A–G)
A thông báo/chữ · B form · C luồng + phân quyền · D trạng thái · E giao diện/responsive · F truy cập (axe, bàn phím) · G kỹ thuật trình duyệt (console, network, storage, `<title>`, favicon).

## Tự động hóa (Bước 5)
`frontend/e2e/` (Playwright Test) + `make e2e`; luật tĩnh `frontend/tests/qa-rules.test.ts`.

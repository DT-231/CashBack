# Kiểm kê màn hình

Cột "Trạng thái" liệt kê các trạng thái cần vẽ: **B** bình thường · **T** tải (skeleton) · **R** trống · **L** lỗi · **V** vô hiệu / bị chặn. Route lấy từ `frontend/src/app`. Module backend từ `backend/app/modules`. Frame Figma: người dùng 375×812, admin 1280×800.

| # | Màn | Vai trò | Route | API / module | Trạng thái |
|---|---|---|---|---|---|
| 01 | Trang chủ | Khách | `/` | — | B |
| 02 | Đăng nhập | Khách | `/login` | `auth` | B, L (sai mật khẩu), V (đang gửi), L (mất mạng) |
| 03 | Đăng ký | Khách | `/register` | `auth` | B, L (email trùng) |
| 04 | Xác minh email | Khách | `/verify-email` | `auth` | T, B (thành công), L (hết hạn) |
| 05 | Quên mật khẩu | Khách | `/forgot-password` | `auth` | B, B (đã gửi) |
| 06 | Đặt lại mật khẩu | Khách | `/reset-password` | `auth` | B, L (token hết hạn) |
| 07 | Tạo link | Thành viên | `/links` | `links` | B (có kết quả), R (chưa có link), T, L (link không hợp lệ) |
| 08 | Đơn của tôi | Thành viên | `/orders` | `orders` | B, R, T, L; lọc theo trạng thái |
| 09 | Ví | Thành viên | `/wallet` | `wallet` | B, R, T, L |
| 10 | Rút tiền | Thành viên | `/withdraw` | `payout` | B, R (chưa có tài khoản), V (dưới ngưỡng / chờ 48 giờ / có yêu cầu mở), L, T |
| 11 | Thêm tài khoản ngân hàng | Thành viên | `/withdraw` (dialog) | `payout` | B, L |
| 12 | Khiếu nại thiếu đơn | Thành viên | **đề xuất mới** `/claims` | luồng 7 (`04`), chưa có module | B, B (kết quả) |
| 13 | Hết phiên | Mọi người | overlay | `auth` | B |
| 20 | Tổng quan | Admin | `/admin` | `adminstats` | B, T, L |
| 21 | Người dùng | Admin | `/admin/users` | `adminstats`, `auth` | B, R, T, L |
| 22 | Đơn hàng | Admin | `/admin/orders` | `orders` | B, R, T, L |
| 23 | Rút tiền (duyệt) | Admin | `/admin/withdrawals` | `payout` | B, R, T, L, dialog từ chối, dialog xem tài khoản |
| 24 | Đơn mồ côi | Admin/Staff | `/admin/orphans` | `orders` | B, R, bước xác nhận gán |
| 25 | Cookie Shopee | Admin | `/admin/session` | `shopee session` | B (healthy), L (expired/blocked), R (chưa có cookie) |
| 26 | Cờ gian lận | Admin/Staff | `/admin/fraud-flags` | `fraud` | B, R, T, L |
| 27 | Sức khỏe hệ thống | Admin | `/admin/health` | `adminstats.build_health` | B (ok), cảnh báo (warn/down) |
| 28 | Đối soát | Admin | `/admin/reconciliation` | `adminstats` | B, lệch ≠ 0 |
| 29 | Đăng nhập hai lớp | Admin | `/admin/mfa` | `auth` (MFA) | B (thiết lập), B (mã khôi phục), L (TOTP sai) |
| 30 | Cấu hình tỷ lệ / ngưỡng | Admin | **đề xuất mới** `/admin/settings` | `platform_settings` (API có, chưa có UI) | B |

Muse AI: không có màn hình (chỉ Tool API). `/go/{code}`: chỉ redirect, không có UI. Quản lý API key agent: chưa có UI, ngoài phạm vi thiết kế này.

Thành phần dùng chung: thanh tab điện thoại (Link, Đơn, Ví, Rút), thanh bên admin, toast, hộp thoại xác nhận, banner mất mạng.

# Kiểm kê màn hình (full system)

Nguồn: `frontend/src/app/**/page.tsx`, `frontend/src/features/**`, `frontend/src/lib/{api-client,types}.ts`, `docs/04,05,08`, `docs/runbooks/`. Cột Figma: trang + mã frame (cập nhật dần ở PROGRESS.md).
Quyền: **K** khách · **U** người dùng đăng nhập · **A** admin (+ TOTP ở phiên admin). Quyết định staff: `AdminLayout` chỉ cho `role === "admin"` → không thiết kế vai staff.

## Người dùng và xác thực
| Mã | Màn | Route | API | Dữ liệu / hành động | Trạng thái cần vẽ | Q |
|---|---|---|---|---|---|---|
| U-01 | Đăng nhập | `/login` | `POST /bff/auth/login` | email, mật khẩu | mặc định · đang gửi · "Email hoặc mật khẩu không đúng" · "Tài khoản đã bị khóa" · "Vui lòng xác minh email" (+ Gửi lại) · "Bạn thử quá nhiều lần, vui lòng đợi một lát" | K |
| U-02 | Đăng ký | `/register` | `POST /bff/auth/register` | email, mật khẩu ≥ 10 ký tự | mặc định · lỗi trường (mật khẩu < 10) · "Email này đã được đăng ký" · thành công (kiểm tra email) | K |
| U-03 | Xác minh email | `/verify-email?token` | `POST /bff/auth/verify-email`, `resend-verification` | token | đang xác minh · thành công · "Liên kết không hợp lệ hoặc đã hết hạn" + gửi lại | K |
| U-04 | Quên mật khẩu | `/forgot-password` | `POST /bff/auth/forgot` | email | mặc định · đã gửi (câu trung tính) | K |
| U-05 | Đặt lại mật khẩu | `/reset-password?token` | `POST /bff/auth/reset` | mật khẩu mới + nhập lại | mặc định · "Hai mật khẩu chưa khớp" · mật khẩu < 10 · link hết hạn · thành công | K |
| U-06 | Link của tôi | `/links` | `POST /links`, `GET /me/links` | dán link → `go_url`, sao chép; danh sách (tên SP, mã, lượt bấm, ngày) | trống · đang tải · có dữ liệu · kết quả tạo link · lỗi link không hợp lệ · mất mạng | U |
| U-07 | Đơn hàng | `/orders` | `GET /me/orders` | `order_ref`, `status`, tên SP, `purchased_at`, `refund_vnd`, `refund_state`, `expected_release_at` | có dữ liệu + lọc · trống · đang tải · lỗi · xem thêm | U |
| U-08 | Chi tiết đơn | **đề xuất** (sheet; chưa có route/API riêng) | dữ liệu từ `OrderOut` | timeline ghi nhận → xác nhận → giữ → có thể rút; nhánh hủy/trả | PENDING · COMPLETED đang giữ · available · cancelled/reversed | U |
| U-09 | Ví | `/wallet` | `GET /me/wallet`, `/wallet/entries` | 3 số dư, tỷ lệ, lịch sử bút toán | có dữ liệu · ví mới 0 ₫ · đang tải · lỗi · xem thêm | U |
| U-10 | Rút tiền | `/withdraw` | `GET /me/withdrawals/rules`, `/bank-accounts`, `/withdrawals`; `POST /withdrawals` (Idempotency-Key) | số tiền, tài khoản nhận, lịch sử | mặc định · dưới tối thiểu · vượt số dư · đã có yêu cầu mở · TK chờ 48 giờ · tính năng tắt · đã gửi · lịch sử (requested/approved/paid/rejected/failed) | U |
| U-11 | Thêm tài khoản ngân hàng | `/withdraw` (form) | `POST /me/bank-accounts` | bank_code, số TK, tên TK; hiển thị 4 số cuối | mặc định · lỗi "Tài khoản ngân hàng không hợp lệ" · "Đã đạt số tài khoản tối đa" · thành công | U |
| U-12 | Tài khoản | `/account` (route chưa có; tab Tài khoản và menu avatar mở trang này) | `GET /me`, `GET /me/bank-accounts`, `POST /bff/auth/logout`, `POST /auth/verify/resend` | email, trạng thái, danh sách tài khoản ngân hàng (che số), đăng xuất | mặc định, đang đăng xuất, lỗi, thành công, chưa xác minh email |
| U-13 | Tổng quan cá nhân | khối trên Homepage đã đăng nhập | `GET /me/links` (đếm link, cộng lượt bấm, link nhiều lượt bấm nhất) | Link đã tạo, Tổng lượt bấm, Link nhiều lượt bấm nhất | có dữ liệu, người dùng mới (H-16…H-18) |
| U-14 | Chi tiết link | **đề xuất** (cần backend) | chưa có | lượt bấm, đơn, tiền hoàn theo link | trang 15 |
| U-15 | Khiếu nại đơn | **đề xuất** (cần backend) | chưa có | form khiếu nại | trang 15 (trước đây U-12) |
| U-16 | Thông báo | **đề xuất** (cần backend) | chưa có | danh sách thông báo | trang 15; header MVP không có chuông |
| — | Điều hướng | header + tab bar (Link, Đơn, Ví, Rút) | — | active, menu tài khoản, đăng xuất | | U |

## Admin (desktop 1440 chính; 1024 cho 2 màn)
| Mã | Màn | Route | API | Trạng thái cần vẽ |
|---|---|---|---|---|
| A-01 | Thiết lập / nhập TOTP | `/admin/mfa` | `mfa/status|setup|enable|verify` | nhập mã · sai mã · thiết lập (QR + secret) · mã khôi phục |
| A-02 | Tổng quan | `/admin` | `GET /admin/overview` | số liệu · đang tải · cảnh báo đồng bộ/cookie |
| A-03 | Người dùng | `/admin/users` | `GET /admin/users`, `PATCH /admin/users/{id}` | danh sách + tìm · trống · khóa/mở (lý do bắt buộc) |
| A-04 | Đơn hàng | `/admin/orders` | `GET /admin/orders` | lọc status/source · trống |
| A-05 | Rút tiền | `/admin/withdrawals` | `…/withdrawals` approve/reject/fail/mark-paid/payout-account/export.csv | tab trạng thái · duyệt · từ chối (lý do) · xem số TK (ghi audit) · đánh dấu đã chuyển (mã giao dịch) · CSV |
| A-06 | Đơn mồ côi | `/admin/orphans` | `GET /admin/orphans`, `POST …/assign` | danh sách · gán (tìm user + lý do + xác nhận) · trống |
| A-07 | Cờ gian lận | `/admin/fraud-flags` | `GET …`, `POST …/resolve` | lọc open/dismissed/confirmed · giải quyết (ghi chú bắt buộc) |
| A-08 | Đối soát | `/admin/reconciliation` | `GET …?month`, `ledger-integrity` | bảng tháng · lệch ≠ 0 · toàn vẹn sổ cái đạt/không |
| A-09 | Sức khỏe | `/admin/health` | `GET /admin/health` | ok · warn · down (db, sync, cookie, backup) |
| A-10 | Cookie Shopee | `/admin/session` | `PUT /admin/shopee-session`, `GET …/status` | healthy · expired/blocked · chưa có cookie · nhập cookie (ẩn giá trị) |

TOTP: mã nhập một lần ở đầu phiên admin (`/admin/mfa`; mọi route admin trả `mfa_required` nếu chưa verify). Mã không được hỏi lại ở từng thao tác trong mã hiện tại → hộp thoại hành động dùng "xác nhận + lý do", không có ô TOTP (xem DECISIONS Q-20).
Chưa có API/route: nhật ký thao tác admin (audit) trên UI, telegram/email trên health, lịch sử cập nhật cookie.

## Hệ thống (S-xx)
404 · lỗi 500 · mất mạng (`ApiError code=network`) · hết phiên (`session_expired` → về `/login`) · bảo trì · Điều khoản / Chính sách quyền riêng tư (chưa có route, T-064: bản nháp, chờ luật sư).


## Bổ sung v4 (2026-11-30)
| Mã | Màn | Frame |
|---|---|---|
| H-19 | Home desktop — Vì sao tiền đang chờ (dialog) | `289:87429` |
| H-20 | Home mobile — Vì sao tiền đang chờ (bottom sheet) | `289:87547` |
| — | Logo v4 / Spec | `246:84125` (trang 16) |
| — | Holding / Why money waits (nguồn danh sách 5 trạng thái, desktop `289:86346`, mobile `289:86411`) | trang 05 |
H-12…H-15 (trạng thái dữ liệu thành viên) nay dùng hero thành viên "Chào mừng quay lại".

## Bổ sung (build/next)
| Màn | Route | Trạng thái |
|---|---|---|
| Tài khoản: Bảo mật (đổi mật khẩu, đăng xuất mọi thiết bị), email chưa xác minh, ngân hàng mặc định/xóa (U-12b) | `/account` | Có |
| Tổng quan: tổng link, tổng lượt bấm, Tổng đã nhận (U-13) | `/`, `/wallet` | Có |
| Banner đồng bộ chậm cho thành viên | layout thành viên | Có |
| Admin Đơn hàng: tìm theo mã đơn | `/admin/orders` | Có |
| Chi tiết link (U-14) | `/links/{code}` | Hoãn (Q-89) |

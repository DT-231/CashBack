=== LÔ 4 — PATTERNS + INFORMATION ARCHITECTURE ===
TRANG ĐƯỢC SỬA: `03 - Patterns` (id 1:4) và `04 - Information Architecture` (id 1:5). Chỉ dùng INSTANCE từ trang 02 (tra theo tên). Thiếu component thì báo.
TRANG 03 — mỗi mẫu là một khung tài liệu có tiêu đề + mô tả khi dùng + 2 ví dụ (mobile 390 và desktop khi hợp):
1. Form + validate (Đăng ký: mặc định · lỗi trường · đang gửi · thành công) 2. Bảng dữ liệu + lọc + phân trang (Đơn hàng: có dữ liệu · trống · đang tải skeleton · lỗi · mất mạng) 3. Empty / Loading / Error / Offline (4 mẫu thống nhất, lỗi theo mẫu "điều gì xảy ra + làm gì tiếp") 4. Dialog xác nhận + lý do bắt buộc (admin) 5. Toast (vị trí mobile/desktop, tự ẩn 4 giây, lỗi cần đóng tay) 6. Bottom sheet mobile 7. Wallet states (có dữ liệu / ví mới 0 ₫ / sync không healthy kèm Inline Banner) 8. Danger action (khóa user: Danger + lý do) 9. Sensitive data (4 số cuối; xem số TK admin có cảnh báo audit).
TRANG 04:
A. Sitemap 3 cột Khách / Thành viên / Admin (route thật: / /login /register /verify-email /forgot-password /reset-password; /links /orders /wallet /withdraw; /admin /admin/mfa /admin/users /admin/orders /admin/orphans /admin/withdrawals /admin/fraud-flags /admin/reconciliation /admin/health /admin/session). Trang chưa có route (Điều khoản, Quyền riêng tư) vẽ nét đứt + nhãn "đang chờ luật sư duyệt"; Chi tiết đơn nhãn ĐỀ XUẤT.
B. Ma trận quyền K/U/A (bảng: route × Khách / Thành viên / Admin; admin cần MFA đầu phiên). Staff: "chưa có UI (Q-17)".
C. Điều hướng desktop (Header) vs mobile (Tab Bar Link·Đơn·Ví·Rút + menu tài khoản), admin Sidebar 9 mục; quy tắc hiển thị khi hết phiên / chưa xác minh / bị khóa.
Dùng Auto Layout, variable, text style; nét nối là connector hoặc line bound variable. Tên layer tiếng Anh.

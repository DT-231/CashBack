# Luồng người dùng

Nguồn: `docs/04-luong-nghiep-vu.md`, `docs/05-trang-thai.md`, `docs/runbooks/*.md`, `frontend/src/lib/types.ts`.

## 1. Khách vãng lai
Trang chủ `/` → Đăng ký `/register` → email xác minh → `/verify-email?token` → Đăng nhập `/login`.
Nhánh lỗi: email đã tồn tại; mật khẩu yếu; token xác minh hết hạn (24 giờ) → gửi lại; đăng nhập sai (thông báo chung, không lộ email có tồn tại); tài khoản bị khóa; rate limit theo IP; mất mạng (`status 0`: "Không kết nối được máy chủ").
Quên mật khẩu: `/forgot-password` luôn trả "đã gửi" → `/reset-password?token` → đăng nhập.

## 2. Thành viên
1. **Tạo link** `/links`: dán link Shopee → `POST /links` → hiện `go_url` + sao chép; lỗi: link không phải Shopee, link ngắn không theo được, sản phẩm không có hoa hồng.
2. Bấm link `/go/{code}` (không có UI, chỉ redirect).
3. **Đơn** `/orders`: PENDING → COMPLETED → (hết `hold_days`) → rút được; nhánh CANCELLED / RETURNED (tiền chờ bị hủy, hoặc đảo nếu đã rút được nhưng chưa rút).
4. **Ví** `/wallet`: 3 ngăn số dư + lịch sử bút toán.
5. **Rút** `/withdraw`: thêm tài khoản ngân hàng → chờ 48 giờ → yêu cầu rút (Idempotency-Key) → chờ duyệt → đã chi.
   Nhánh: dưới ngưỡng tối thiểu; có yêu cầu đang mở (`withdrawal_open_exists`); tài khoản chưa dùng được (`usable_now=false`); bị từ chối (hoàn về "có thể rút", hiện `decided_reason`); lỗi chi trả (`failed`, hoàn, được gửi lại); rút tắt (`withdrawals_enabled=false`).
6. **Khiếu nại thiếu đơn** (luồng 7, chưa có route: đề xuất mới).
Nhánh chung: hết phiên (401 → về `/login`), mất mạng, tài khoản bị khóa, bị gắn cờ gian lận (user **không** thấy cờ; chỉ thấy tiền chờ lâu hơn nếu admin xử lý riêng).

## 3. Admin
Đăng nhập → bắt buộc TOTP (`/admin/mfa`) → Tổng quan.
Hằng ngày: Rút tiền (duyệt / từ chối kèm lý do / xem tài khoản có ghi audit / xuất CSV / đánh dấu đã chi với mã giao dịch) → Đơn mồ côi (gán, có xác nhận + lý do) → Cờ gian lận (dismiss / confirm kèm ghi chú) → Người dùng (khóa/mở kèm lý do) → Cookie Shopee (dán cookie, không hiện lại giá trị) → Sức khỏe → Đối soát theo tháng.
Nhánh lỗi: TOTP sai; mất thiết bị (mã khôi phục); chưa bật TOTP (chặn các thao tác nhạy cảm); `409 invalid_transition`; `409 duplicate_provider_ref`; cookie `expired/blocked` (banner đỏ, dừng cộng tiền); đối soát lệch ≠ 0.

## 4. Staff
Cùng khung admin nhưng ẩn: số tài khoản, duyệt tiền, cookie, cấu hình. Thấy: đơn mồ côi, khiếu nại, cờ gian lận. Hiện code chỉ chặn bằng `require_admin` ở API; UI hiện chỉ cho `role === "admin"` vào `/admin` (`AdminLayout.tsx`) — xem `DECISIONS.md` D-05.

## 5. Sơ đồ trạng thái (khớp `docs/05-trang-thai.md`)
**Đơn Shopee**: PENDING → COMPLETED | CANCELLED; COMPLETED → RETURNED. Trạng thái lạ → `raw_status`, coi là PENDING + cờ cho admin.
**Bút toán ví** (`refund_state` ở UI: none/pending/available/cancelled/reversed): pending → available (COMPLETED + hold_days và sync healthy) | cancelled; available → reversed (RETURNED, chưa rút) | held (yêu cầu rút); held → paid_out | available (từ chối/lỗi). Ví không bao giờ âm; trả hàng sau khi đã rút = lỗ của admin (`loss_entries`), không trừ user.
**Yêu cầu rút**: requested → approved | rejected; approved → processing → paid | failed; failed → requested (gửi lại). (`WithdrawalStatus` trong `types.ts`.)
**Phiên cookie**: unknown → healthy ↔ degraded → expired → blocked; expired/blocked → unknown khi cập nhật cookie.
**Cờ gian lận**: open → dismissed | confirmed (luật `shared_ip`, `high_cancel_rate`, `click_burst`).

# Vai trò và việc cần làm (JTBD)

Nguồn: `docs/02-tac-nhan.md`, `docs/03-chuc-nang.md`, `docs/04-luong-nghiep-vu.md`, `docs/runbooks/withdrawals.md`, `docs/runbooks/fraud.md`.

| Vai trò | Thiết bị | Mục tiêu | Nỗi lo | Tình huống dùng |
|---|---|---|---|---|
| Khách vãng lai | Mobile | Hiểu "hoàn tiền" là gì, có đáng tin không, đăng ký nhanh | Bị lừa, lộ thông tin | Nhận link giới thiệu, mở lần đầu |
| Thành viên (`member`) | Mobile web, thi thoảng desktop | Dán link Shopee, mua, thấy tiền về, rút | Mua xong không có đơn; tiền "chờ" mãi; rút bị từ chối không rõ lý do | Trước khi mua món đồ; vài ngày sau xem đơn; cuối tháng rút |
| Admin (PO) | Desktop | Duyệt rút, giữ cookie Shopee sống, đối soát, phát hiện gian lận | Chuyển nhầm tiền; cookie chết làm dừng cộng tiền; số dư lệch sổ cái | Mỗi sáng mở Tổng quan và Rút tiền |
| Nhân viên (`staff`) | Desktop | Gán đơn mồ côi, xử lý khiếu nại, xem cờ gian lận | Gán nhầm đơn | Hàng đợi hằng ngày. **Không** duyệt tiền, không xem số tài khoản, không đổi cookie (`runbooks/withdrawals.md`) |
| Muse AI | API | Tìm sản phẩm, xin link theo bài, đọc insights | — | Chỉ gọi Tool API bằng API key. **Không có giao diện** |

## JTBD
- Khách: "Khi nhận được link giới thiệu, tôi muốn thấy ngay hoàn bao nhiêu và có an toàn không, để quyết định đăng ký."
- Thành viên: "Khi định mua một món, tôi muốn dán link và có link hoàn tiền trong vài giây." / "Khi đã mua, tôi muốn biết đơn đang ở bước nào và bao giờ tiền rút được." / "Khi cần tiền, tôi muốn rút mà không phải hỏi ai, và biết rõ nếu bị từ chối vì sao."
- Admin: "Khi mở hệ thống mỗi ngày, tôi muốn biết ngay việc gì cần xử lý (rút chờ duyệt, cookie, đơn mồ côi, cờ mở) và có việc gì nguy hiểm không."
- Staff: "Khi có đơn mồ côi, tôi muốn gán đúng chủ và để lại lý do."
- Muse AI: không thiết kế UI; chỉ ghi nhận: không chạm user/ví.

## Ràng buộc nghiệp vụ UI phải tôn trọng
- Hoàn 60% hoa hồng (`share_pct`), chờ `hold_days` (mặc định 7) sau COMPLETED mới rút được.
- Ví 3 ngăn hiển thị cho user: Đang chờ (`pending_vnd`), Có thể rút (`available_vnd`), Đang xử lý rút (`held_vnd`).
- UI **không tự tính tiền hay mốc thời gian** (ADR 0005); chỉ hiển thị giá trị backend trả về.
- Số tài khoản ngân hàng chỉ hiện 4 số cuối (`last4`); admin xem đầy đủ chỉ qua thao tác riêng có ghi audit.
- Tài khoản ngân hàng mới phải chờ `bank_change_cooldown_hours` (48 giờ) mới rút được.

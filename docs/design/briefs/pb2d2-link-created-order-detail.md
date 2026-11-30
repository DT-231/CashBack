# LÔ pb2d2 — Link vừa tạo và Chi tiết đơn (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Phạm vi: trang `07 - User App`, CHỈ hai nhóm frame dưới đây. KHÔNG sửa component gốc, trang 02/11/16, KHÔNG đụng frame khác (Orders list, Wallet, Withdraw...). Làm một frame mẫu cho đúng rồi nhân sang các frame cùng loại bằng script lặp. Mọi thay đổi bằng instance component có sẵn (`Button`, `Status Badge`, `Money Track`, `Text Link`, `Store Card`/`Link Card` nếu có) và bind biến/text style.

## Nhóm A — `[U-06] Links / … / Vừa tạo link` (hai frame)
Desktop `142:3823`, mobile `142:3958`. Hiện: thẻ "Link vừa tạo" xếp dọc mọi dòng cùng trọng lượng (Shopee, mã k7m2p9, URL, "Lượt bấm: 0 · 29/11/2026", chữ xanh "Link vừa được tạo", nút chữ "Sao chép"), và mã `k7m2p9` TRÙNG với link cũ trong "Link của bạn" bên dưới.
Làm lại thẻ "Link vừa tạo":
1. Hàng đầu: tên cửa hàng `Shopee` (icon `icon/store` + chữ như hiện có) và một `Status Badge` `Vừa tạo` (tone success) ở bên phải. BỎ dòng chữ xanh "Link vừa được tạo".
2. URL là nội dung chính: `cashback.vn/go/p4n7w2` cỡ lớn (text style `H3` hoặc `Body Large Strong`, màu `color/text/heading`). Mã mới là `p4n7w2` (thay `k7m2p9` trong thẻ này; KHÔNG đổi link cũ ở "Link của bạn").
3. Nút `Sao chép` là nút chính của thẻ: instance `Button` Primary (pill) có icon `icon/copy`. Desktop: URL bên trái, nút Sao chép bên phải cùng hàng (căn giữa dọc). Mobile: URL trên, nút Fill rộng dưới.
4. Dòng phụ: `Lượt bấm: 0 · 29/11/2026` (style `Body Small`, `color/text/muted`), nằm dưới URL.
5. Thẻ theo quy tắc thẻ (trắng, viền 1px, bo `radius/lg`), bố cục gọn, không còn khoảng trống thừa.
6. "Link của bạn" bên dưới giữ nguyên.

## Nhóm B — `[U-08] Order detail` (tám frame)
Desktop `143:8082`, `143:8522` (Đang giữ), `143:8958` (Có thể rút), `143:9392` (Đã hủy); mobile `143:8308`, `143:8746`, `143:9181`, `143:9597`. Hiện: panel (desktop) / bottom sheet (mobile) chỉ có tiêu đề đơn, badge trạng thái, hai dòng Mua ngày / Phần của bạn, nút Đóng; phần đáy trống và không cho thấy tiền đang ở bước nào.
Trong panel/sheet, ngay dưới `Status Badge`, thêm một instance `Money Track` (Show all labels BẬT ở desktop, TẮT ở mobile) với State theo trạng thái của frame: Đang chờ → Pending; Đã xác nhận/Đang giữ → Confirmed; Có thể rút → Withdrawable; Đã chi trả → Paid. Frame `Đã hủy` (`143:9392`, `143:9597`): KHÔNG có Money Track; thay bằng một dòng giải thích `Đơn bị hủy hoặc trả hàng nên không được tính.` (style `Body Small`, `color/text/body`).
Giữ các dòng hiện có (Mua ngày, Phần của bạn, và Ngày giữ dự kiến nếu frame đã có). Khoảng cách dọc đều (`space/16`), căn lề thẳng với tiêu đề. Nút `Đóng` giữ (Secondary pill). KHÔNG thêm dữ liệu mới ngoài những gì có sẵn.

## KHÔNG
Không đổi dữ liệu mẫu ngoài mã `p4n7w2`, không thêm hex rời, không dùng Figma MCP chính thức, không xóa node nào ngoài các layer cũ được thay thế trong thẻ "Link vừa tạo" (liệt kê id trước khi xóa).

## NGHIỆM THU (Claude xem ảnh)
- [ ] U-06 vừa tạo: URL lớn, Sao chép là nút Primary pill, badge `Vừa tạo`, mã mới `p4n7w2`, không còn chữ xanh thừa.
- [ ] U-08: Money Track đúng state ở sáu frame trừ hai frame Đã hủy; Đã hủy có dòng giải thích; không chữ tràn, panel/sheet không còn khoảng trống bất thường.
- [ ] 0 hex rời, 0 layer tên mặc định, mọi instance còn liên kết ở phần đã sửa.
Báo cáo: bảng nhóm A và B theo frame, id đã xóa, id ảnh SAU SỬA. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

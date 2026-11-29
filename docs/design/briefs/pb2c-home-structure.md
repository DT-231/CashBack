# LÔ pb2c — Cấu trúc lại Home khách (Claude đã quyết; Codex dựng; chế độ tự chủ `autonomous-finish.md`)

Phạm vi: các frame Home KHÁCH trên trang `05 - Homepage` (ID đã biết: H-01 `132:1113`, H-03 `132:1849`, H-05 `132:2548`, H-07 `132:3199`, H-08 `135:12176`, H-09 `135:12317`, H-10 `135:12458`, H-11 `135:12602`, H-12 `137:2661`, H-13 `137:2874`, H-14 `137:3077`, H-15 `137:3299`, H-06b `227:14316`; kiểm kê thêm bằng `search_nodes` frame có `Section / Hero` + `Hero title` "Nhận lại"). KHÔNG đụng Home đã đăng nhập / người dùng mới (H-02, H-04, H-06, H-16, H-17, H-18). KHÔNG sửa trang 11 (Prototype) ở lô này. Làm nhiều frame giống nhau bằng script lặp theo tên section, không vẽ tay từng frame.

## Thứ tự section mới (mọi breakpoint và mọi trạng thái)
`Header` → `Section / Hero` → `Section / Steps` (4 bước) → `Section / Why` (Vì sao bạn yên tâm) → `Section / Tracking` (Theo dõi hoàn tiền, rút gọn) → `Section / FAQ` (Câu hỏi nhanh) → `Footer`.
Hiện tại `Section / How it works #how-it-works` chứa cả 4 bước và FAQ: TÁCH thành hai section (`Section / Steps` giữ tên mỏ neo `#how-it-works` để nút "Cách hoạt động" còn trỏ đúng, và `Section / FAQ`), cùng nền/padding như cũ. Đổi tên `Section / Stores` → `Section / Why`, `Section / Wallet intro` → `Section / Tracking`. Giữ nguyên nền xen kẽ trắng / `color/background` giữa các section liền kề (đổi nền nếu thứ tự mới làm hai section liền nhau cùng nền).

## Việc 1 — Hero (mọi breakpoint)
a. Hàng tin cậy: BA mục, mỗi mục một icon nhỏ (`icon/check`, 16) + chữ: `Hiện sau 24 đến 48 giờ` · `Rút từ 100.000 ₫` · `Số dư không bao giờ âm`. Style `Body Small` (14), màu `color/text/on-dark-muted`; xếp ngang cách đều `space/24` (desktop/tablet), dọc `space/8` (mobile). BỎ mục "Hiện chỉ hỗ trợ Shopee" (đã có chip). Không còn dấu chấm giữa, không khoảng cách lệch.
b. Nút "Cách hoạt động": thay bằng instance `Text Link` Theme=On Dark (icon mũi tên trái, nhãn `Cách hoạt động`); mép trái chữ/icon thẳng hàng với mép trái nội dung hero (x của chip và tiêu đề). Kiểm bằng ảnh (không còn lệch ~16 px).
c. Desktop/tablet: `Hero Cards` căn giữa theo chiều dọc so với cột chữ (counter-axis center của `Hero row`), không dính mép trên/dưới.
d. Chiều cao hero tự co theo nội dung, không để khoảng trống lớn dưới hàng tin cậy.

## Việc 2 — `Section / Tracking` (Theo dõi hoàn tiền, rút gọn)
- Bố cục desktop 1440 và tablet: hai cột. Trái: tiêu đề `Theo dõi hoàn tiền từng bước`, mô tả hiện có, nút Primary `Đăng ký để mở ví`, bên dưới `Text Link` (Theme Light) `Vì sao tiền đang chờ?`. Phải: thẻ minh họa `Cashback Card` Illustrative (đã có `Money Track` State=Withdrawable, `Show all labels` bật), dưới nó một hàng hai thẻ nhỏ `Chờ xác nhận 24.225 ₫` và `Đang chờ chi trả 100.000 ₫` (Yêu cầu rút #18). Chip "Ví dụ minh họa, không phải số dư thật của bạn" nằm trên thẻ minh họa như hiện có.
- Mobile: tiêu đề, mô tả, nút Primary, Text Link, rồi thẻ minh họa với `Show all labels` TẮT (chỉ hiện bước hiện tại), rồi hai thẻ nhỏ xếp dọc.
- XÓA khỏi section này danh sách 5 trạng thái (thẻ chứa Status Badge + mô tả) — KHÔNG tạo lại, mà DI CHUYỂN các hàng/instance đó vào dialog ở việc 3 (giữ nội dung: Đang chờ · Đã xác nhận · Có thể rút · Đã chi trả · Đã hủy / trả hàng với mô tả hiện có).

## Việc 3 — Hai frame mới cho "Vì sao tiền đang chờ?"
Dựng trên trang 05, bên phải hoặc dưới nhóm Home khách hiện có, không chồng frame cũ:
- `[H-19] Home / Desktop 1440 / Vì sao tiền đang chờ`: bản sao H-01 phần nền (có thể chỉ Hero + Steps + Why + Tracking, cắt gọn) phủ `Scrim`, ở giữa `Dialog` (từ trang 02): tiêu đề `Vì sao tiền đang chờ?`, mô tả ngắn `Mỗi đơn đi qua các trạng thái sau trước khi rút được.`, danh sách 5 trạng thái (hàng đã di chuyển ở việc 2), nút Primary pill `Đã hiểu` và nút đóng.
- `[H-20] Home / Mobile 390 / Vì sao tiền đang chờ`: tương tự nhưng dùng `Bottom Sheet` thay Dialog.
Nội dung mô tả/ nhãn giữ tiếng Việt thật, không chữ giữ chỗ.

## Việc 4 — Chiều cao và nhất quán
- Mobile H-05 (và các bản trạng thái) cao ≤ ~4.000 px: nếu vượt, giảm padding dọc giữa section (`space/80` → `space/48` trên mobile) và gọn FAQ; không cắt nội dung.
- Mọi frame trạng thái (H-08…H-15, H-06b) giữ nội dung riêng của trạng thái (lỗi form, đang gửi, thành công, trống, đang tải, lỗi, mất mạng) và vẫn đủ các section mới theo thứ tự trên.

## Việc 5 — Dọn
Xóa ĐÚNG bốn layer cột đang ẩn (`visible=false`) bên trong component set `Money Track` (`289:85476`, trang 02) phát sinh từ một batch lỗi; liệt kê id trước khi xóa. Không xóa gì khác.

## KHÔNG
Không sửa component gốc (trừ việc 5), không sửa trang 11/16, không thêm hex rời (bind biến và text style), không dùng Figma MCP chính thức, không đổi nội dung pháp lý.

## NGHIỆM THU (Claude xem ảnh)
- [ ] H-01, H-03, H-05: đúng thứ tự section; hero có hàng tin cậy 3 mục sạch; "Cách hoạt động" thẳng hàng; Hero Cards căn giữa.
- [ ] `Tracking` rút gọn, `Money Track` là nội dung chính, không còn danh sách 5 trạng thái ở trang; hai frame H-19/H-20 đủ.
- [ ] Mobile H-05 ≤ ~4.000 px, không chữ tràn/ngắt xấu, không section chồng.
- [ ] Các frame trạng thái H-08…H-15, H-06b đồng nhất.
- [ ] 0 hex rời, 0 layer tên mặc định, mọi instance còn liên kết ở phần đã sửa.
Báo cáo: bảng việc 1–5, node-id frame đã sửa/mới, id ảnh SAU SỬA, chiều cao H-05 trước/sau, điểm chưa chắc. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

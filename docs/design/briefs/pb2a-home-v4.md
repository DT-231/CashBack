# LÔ pb2a — Áp Design System v4 vào Homepage khách (Claude đã quyết, Codex dựng)

Chỉ làm các frame Home KHÁCH (hero tối "Mua sắm thông minh..."). KHÔNG đụng Home đã đăng nhập / người dùng mới (H-02, H-04, H-06, H-06b, H-16, H-17, H-18): đó là lô sau. Mọi quyết định dưới đây đã chốt, không hỏi lại.

## Nguồn
- Trang `16 - Design System v4` (`250:29`): 5 quy tắc, text style `Display XL` / `Display XL Mobile` / `Number XL`, `Button Pill` (`252:37`, property `Label`), `Money Track` (`252:82`, variant State), hero mẫu `252:87` (CHỈ ĐỌC, không sửa). Đối chiếu hero mẫu bằng ảnh.
- Logo mới đã áp (Header/Footer). Không đụng.
- Quy tắc: số lớn làm chủ · mint = tiền hoàn trên nền tối (chỉ "60%") · navy là sân khấu, xanh dương là hành động · một nút chính mỗi vùng · tiền luôn có vị trí.

## VIỆC 0 — dọn (đã được PO duyệt logo)
a. Component set `Logo` (`51:3081`, trang 02): các variant `Theme=On Dark` có `Label` chữ màu đen. Đặt `Label` của MỌI variant On Dark bind `color/text/on-dark` (instance ở Footer không được đổi hiển thị). Kiểm: SVG/ảnh bản On Dark phải chữ trắng.
b. XÓA đúng các node thỏa CẢ BA điều kiện: `visible=false` · tên `Logo` hoặc `Brand mark` · nằm trong component set `Footer` hoặc `Logo` (trang 02), cộng logo cũ rời ở Cover nếu đang ẩn. Trước khi xóa, liệt kê id (dự kiến 23 node) vào báo cáo. Không xóa node nào đang hiển thị.

## VIỆC 1 — Hero khách: desktop 1440 (H-01), tablet 768 (H-03), mobile 390 (H-05) rồi nhân ra các frame cùng hero
Các frame mobile khác có cùng hero (H-07, H-08…H-15) và Prototype dùng bản sao: tìm bằng text node `Hero title` có chữ cũ "Mua sắm thông minh", áp cùng thay đổi theo breakpoint bằng script lặp. Không sửa trang 11 (Prototype) thủ công; ghi vào báo cáo frame nào ở trang 11 cần dựng lại.
1. **Hero title**: nội dung `Nhận lại 60%` xuống dòng `hoa hồng`; desktop text style `Display XL`; tablet text style `Display` (56/68, đã có); mobile `Display XL Mobile`. Màu `color/text/on-dark`; riêng ký tự `60%` màu `color/accent` (range fill bind biến). Chữ thường, không IN HOA.
2. **Hero description**: `Dán link sản phẩm Shopee, mua qua link của bạn. Hoa hồng của đơn hàng về ví sau 24 đến 48 giờ.` style Body Large, màu `color/text/on-dark-muted`.
3. **Chip** ("Hiện hỗ trợ Shopee"): giữ.
4. **Link Paste Field** (trang 02, set `Link Paste Field`): thay nút chính bên trong bằng instance `Button Pill` Style=Primary, Label `Tạo link hoàn tiền`; chiều cao nút 48, ô nhập 56 hoặc 48 cho đồng đều (chọn 48 để thẳng hàng với nút). Sửa ở COMPONENT GỐC. Sau khi sửa phải chụp lại `[U-06]` Links desktop (`142:3555`) và mobile (`142:3674`) để chắc không vỡ; có vỡ thì sửa tiếp.
5. **Nút ghost "Cách hoạt động"** trong hero: đổi thành `Text Link` (chữ trắng/on-dark, có icon mũi tên) để hero chỉ có MỘT nút chính. Nếu `Text Link` không có biến thể nền tối thì giữ nút Ghost nhưng bỏ viền đậm; ghi vào báo cáo.
6. **Trust points** (hàng dưới): `Hiện sau 24 đến 48 giờ · Rút từ 100.000 ₫ · Số dư không bao giờ âm`; thêm `Hiện chỉ hỗ trợ Shopee` làm mục đầu (thay cho section Stores, xem việc 2). Style Caption, `color/text/on-dark-muted`.
7. Chiều cao hero tăng vì tiêu đề lớn hơn: để Auto Layout tự co giãn; các section dưới phải dịch xuống, KHÔNG chồng, KHÔNG bị cắt (kiểm bằng ảnh). Giữ `Hero Cards` (thẻ ví nghiêng); trên mobile đặt dưới phần chữ như hiện tại.

## VIỆC 2 — Section "Hiện chỉ hỗ trợ Shopee" (`Section / Stores`)
Đổi tiêu đề thành `Vì sao bạn yên tâm` và bỏ thẻ cửa hàng "Shopee" riêng (thông tin này đã chuyển vào Trust points). Giữ 3 điểm lợi ích (60% hoa hồng thuộc về bạn; mỗi link có mã theo dõi riêng; số dư không bao giờ âm). Bố cục 3 thẻ cùng hàng (desktop), một cột (mobile); thẻ theo quy tắc thẻ chung (trắng, viền 1px, bo 16). Không còn khoảng trống lớn.

## VIỆC 3 — Section "Wallet intro" (thẻ minh họa bên trái đang trống)
Trong `Cashback Card` Style=Illustrative (nhãn "Ví dụ minh họa") thêm: số `250.000 ₫` style `Number XL` (hoặc `Number` nếu thẻ hẹp), bên dưới một instance `Money Track` State=Withdrawable, rồi caption `Đủ mức rút tối thiểu 100.000 ₫`. Sửa ở component gốc `Cashback Card` nếu nội dung nằm trong đó; Home đã đăng nhập (không làm lô này) có thể dùng cùng component, nên chụp H-02 và H-06 trước/sau để chắc không vỡ. Dữ liệu mẫu chỉ theo PROGRESS-v3 mục "Dữ liệu mẫu duy nhất".

## KHÔNG
Không đổi nội dung pháp lý/FAQ, không thêm TikTok/app, không thêm hex/số rời (bind biến và text style), không xóa node nào ngoài danh sách việc 0b, không sửa trang 16 và hero mẫu `252:87`, không tạo file Figma mới, không dùng Figma MCP chính thức.

## NGHIỆM THU (Claude kiểm bằng ảnh)
- [ ] H-01, H-03, H-05 xem như hero mẫu v4: số "60%" mint, chữ trắng, một nút chính.
- [ ] Không chữ tràn/ngắt xấu (đặc biệt dòng "24 đến 48 giờ"), không section chồng nhau.
- [ ] Link của tôi (U-06) và Home đã đăng nhập (H-02, H-06) không vỡ sau khi sửa component gốc.
- [ ] Wallet intro hết thẻ trống.
- [ ] 0 hex rời, 0 layer tên mặc định ở phần đã sửa; mọi instance còn liên kết.
- [ ] Báo cáo liệt kê id frame đã sửa + id ảnh chụp SAU SỬA + frame trang 11 cần dựng lại.

## ĐẦU RA
Bảng theo việc 0–3 (đã làm / chưa + lý do), danh sách node-id đã sửa, ảnh đã chụp (mỗi ảnh một node-id), điểm không chắc. Câu cuối là `LÔ_XONG_100%` chỉ khi mọi việc xong và đã chụp ảnh SAU KHI SỬA.

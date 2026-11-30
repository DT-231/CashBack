# LÔ pb2e1 — Admin Rút tiền: phân cấp hành động và căn cột (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Phạm vi: bảng Rút tiền ở trang `08 - Admin`, các frame `[A-05] Withdrawals` (desktop 1440 và 1024, mọi trạng thái: Mặc định, Duyệt, Từ chối, Xem số tài khoản (đã hiện/đã ẩn lại), Đánh dấu đã chuyển, Báo lỗi, Xem mã giao dịch). Làm bằng cách sửa COMPONENT ở trang `02 - Components` mà bảng dùng (Codex kiểm kê trước: `Data Table`, `Table Header Cell`, `Table Row`, `Table Cell / Button`, `Table Cell / Amount`, `Table Cell / Badge`, `Withdraw Request Row`, hoặc tên tương đương). ĐƯỢC PHÉP sửa các component đó và thêm variant cho `Button` như dưới. KHÔNG sửa component khác, KHÔNG sửa frame màn hình trừ khi bắt buộc để thay instance (ghi lý do). KHÔNG sửa trang 11/16, KHÔNG xóa component hay variant.

## Vấn đề (Claude đã xem ảnh `146:8658`)
- Mỗi hàng có 2–3 liên kết xanh cùng cỡ cùng kiểu ("Duyệt Từ chối", "Đánh dấu đã chuyển Xem số TK Báo lỗi", "Xem"): không phân biệt hành động chính, nguy hiểm và xem.
- Cột "Số tiền" và "Trạng thái" dính sát nhau ở tiêu đề; số tiền không thẳng cột; chiều cao hàng không đều (khoảng 64 và 72).
- Hàng điều khiển: ô tìm kiếm và nút `Xuất CSV` lệch hàng với nhau.

## Việc 1 — `Button` có Size=Sm (cho ô bảng)
Thêm vào component set `Button` variant property `Size=Sm` cho các Type Primary, Secondary, Ghost, Danger và các State Default, Hover, Pressed, Focus, Disabled (không icon, không Loading): pill (`radius/full`), cao 36, padding ngang `space/16`, chữ `Body Small Strong`, màu theo Type như Size=Md. Không đổi variant hiện có.

## Việc 2 — Hành động theo trạng thái (mỗi hàng đúng MỘT nút chính)
Trong ô thao tác của mỗi trạng thái yêu cầu rút:
- `Chờ duyệt`: `Duyệt` (Button Primary Sm) · `Từ chối` (Button Danger Ghost/Text Sm).
- `Đã duyệt`: `Đánh dấu đã chuyển` (Primary Sm) · `Xem số TK` (Ghost Sm) · `Báo lỗi` (Danger Ghost Sm).
- `Đã chuyển`: `Xem` (Ghost Sm).
- `Từ chối` / `Thất bại`: giữ dòng lý do hiện có, không nút.
Xếp ngang, cách nhau `space/8`, căn phải trong ô, không xuống dòng. Màu Danger dùng token danger (không dùng xanh cho hành động từ chối/báo lỗi).
Ở frame 1024: ô thao tác chỉ hiện nút chính + một `Icon Button` (`icon/more-horizontal`) cho các hành động còn lại (không dựng menu thả xuống; chỉ cần icon button xuất hiện đúng chỗ).

## Việc 3 — Căn cột và hàng
- Tiêu đề và ô cùng căn: `Số tiền` căn PHẢI (cả tiêu đề và giá trị, padding phải `space/24`); `Trạng thái` căn trái với padding trái `space/16`; không còn chữ tiêu đề đè sát nhau. `Thao tác` căn phải.
- Chiều cao hàng đều 72 px cho mọi hàng (nội dung căn giữa dọc).
- Bảng không vượt khung: cột Thao tác đủ rộng cho 3 nút ở 1440 (≥ 300 px); ở 1024 dùng biến thể rút gọn như việc 2.

## Việc 4 — Hàng điều khiển
Ô tìm kiếm (`Search Field`) và nút `Xuất CSV` (Button Secondary pill có icon tải xuống) CÙNG chiều cao (48) và cùng căn giữa dọc trên một hàng; `Xuất CSV` căn phải thẳng mép phải bảng. Dòng chú thích "Chỉ lọc các yêu cầu đã tải." giữ dưới ô tìm kiếm.

## Việc 5 — Kiểm tra
Chụp và xem thật sau sửa: `146:8658` (desktop mặc định), `146:8890` (1024 mặc định), `146:9122` (Duyệt), `146:10140` (Xem số TK), `146:10638` (Đánh dấu đã chuyển), `190:14888` (Báo lỗi), và Admin Overview `145:201` (không bị ảnh hưởng). Sửa nếu có chữ tràn, nút lệch, cột sai.

## KHÔNG
Không thêm hex rời (bind biến/text style), không đổi dữ liệu mẫu, không dùng Figma MCP chính thức, không xóa gì (liệt kê id nếu buộc thay thế).

## NGHIỆM THU (Claude xem ảnh)
- [ ] Mỗi hàng đúng một nút Primary; hành động nguy hiểm là Danger; xem là Ghost; không còn ba liên kết xanh cùng cỡ.
- [ ] Số tiền căn phải thẳng cột, tiêu đề không dính nhau; mọi hàng cao 72.
- [ ] Tìm kiếm và Xuất CSV cùng hàng, cùng cao.
- [ ] 1024 gọn, không tràn; mọi trạng thái A-05 vẫn đủ nội dung (dialog Duyệt/Từ chối/Xem số TK... không vỡ).
- [ ] 0 hex rời, 0 layer tên mặc định, mọi instance còn liên kết ở phần đã sửa.
Báo cáo: bảng việc 1–5, component đã sửa (node-id), id ảnh SAU SỬA. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

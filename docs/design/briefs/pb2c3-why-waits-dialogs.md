# LÔ pb2c3 — Dialog / Bottom sheet "Vì sao tiền đang chờ?" và dọn bản trùng (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Phạm vi: trang `05 - Homepage` (chỉ dựng frame MỚI và dọn bản trùng). KHÔNG sửa frame Home hiện có, KHÔNG sửa component, KHÔNG sửa trang 11/16.

## Nguồn
Ở lô pb2c2, danh sách 5 trạng thái (Status Badge + mô tả) được chuyển vào các frame lưu tên `Holding / Why money waits` (desktop và mobile) trên trang 05, x ≥ 9800. Codex báo thêm còn MỘT BẢN TRÙNG của danh sách này nằm trong "section H-03 cũ" ở khu lưu tạm (id đã nêu: `289:86346`, `289:86411`, `289:86474`; trong đó hai cái là bản chuẩn nằm trong `Holding / Why money waits`, một cái là bản trùng).

## Việc 1 — Dọn bản trùng
Xác định bản trùng (cái KHÔNG nằm trong hai frame `Holding / Why money waits`). Liệt kê id và vị trí cha vào báo cáo, rồi XÓA đúng nó (và container rỗng của nó nếu chỉ chứa riêng bản trùng đó). KHÔNG xóa bản chuẩn.

## Việc 2 — Frame `[H-19] Home / Desktop 1440 / Vì sao tiền đang chờ`
Trang 05, đặt bên phải nhóm frame Home khách (cách ≥ 120, không chồng, x ≥ 11000, y = 0). Frame 1440 × 900 (clip nội dung):
1. Nền: `Header` (instance Desktop Guest) rồi bản sao `Section / Tracking` của H-01 (`132:1113`) đặt ngay dưới header (cắt gọn, cho dialog nổi lên từ đúng ngữ cảnh).
2. `Scrim` (instance, phủ toàn frame).
3. `Dialog` ở giữa (component `Dialog` trang 02; kiểm kê property trước): tiêu đề `Vì sao tiền đang chờ?`; mô tả `Mỗi đơn đi qua các trạng thái sau trước khi bạn rút được.`; nội dung là danh sách 5 trạng thái (di chuyển/ clone từ `Holding / Why money waits` bản desktop, giữ nguyên Status Badge + mô tả: Đang chờ · Đã xác nhận · Có thể rút · Đã chi trả · Đã hủy / trả hàng); hành động: một nút Primary pill `Đã hiểu`; nút đóng (icon x).
Chọn kích thước dialog hợp lý (rộng ~560–640), căn giữa, không tràn, chữ không ngắt xấu.

## Việc 3 — Frame `[H-20] Home / Mobile 390 / Vì sao tiền đang chờ`
Frame 390 × 844 cạnh H-19. Nền: `Header` (Mobile Guest) + bản sao `Section / Tracking` của H-05 (`132:2548`) cắt gọn; `Scrim`; `Bottom Sheet` (component trang 02) với cùng nội dung (tiêu đề, mô tả, danh sách 5 trạng thái từ bản mobile, nút `Đã hiểu` Fill, chỗ kéo). Danh sách có thể cuộn: nếu cao quá, để sheet cao tối đa ~80% màn hình và gọn khoảng cách.

## Việc 4 — Tên và lưu trữ
Đổi tên layer có nghĩa (không `Frame 12`). Hai frame `Holding / Why money waits` giữ lại (nguồn tham chiếu) nhưng đổi tên thêm hậu tố ` (nguồn)` và đặt `visible` như hiện có; KHÔNG xóa.

## KHÔNG
Không sửa component hay frame Home hiện có, không thêm hex rời (bind biến/text style), không dùng Figma MCP chính thức, không tạo reaction/prototype (lô Prototype sau). Chỉ xóa bản trùng ở việc 1.

## NGHIỆM THU (Claude xem ảnh)
- [ ] H-19, H-20 có đủ nền, Scrim, Dialog / Bottom Sheet, 5 trạng thái, nút `Đã hiểu`; không chữ tràn/chồng.
- [ ] Chỉ còn hai bản chuẩn của danh sách (trong hai frame Holding); bản trùng đã xóa, liệt kê id.
- [ ] 0 hex rời, 0 layer tên mặc định, mọi instance còn liên kết ở phần mới.
Báo cáo: bảng việc 1–4, node-id, ảnh SAU SỬA, id đã xóa, điểm chưa chắc. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

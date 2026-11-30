# LÔ pb2c2 — Home khách: tách và sắp lại section, rút gọn "Theo dõi hoàn tiền" (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Phạm vi: CHỈ các frame Home khách: H-01 `132:1113`, H-03 `132:1849`, H-05 `132:2548`, H-08 `135:12176`, H-09 `135:12317`, H-10 `135:12458`, H-11 `135:12602`. H-07 `132:3199` (lớp phủ) KHÔNG đụng. KHÔNG đụng frame thành viên (H-02, H-04, H-06, H-06b, H-12…H-18). KHÔNG sửa trang 02/11/16. Thay thế phần "Việc 2/4" của `pb2c-home-structure.md`.

## Quy trình (làm theo thứ tự, mỗi bước xong rồi mới sang bước sau)
1. Dựng ĐÚNG ở H-01 (desktop) → chụp kiểm.
2. Dựng ở H-05 (mobile) → chụp kiểm.
3. Dựng ở H-03 (tablet) → chụp kiểm.
4. Nhân bản sang H-08, H-09, H-10, H-11: ở mỗi frame XÓA ba section cũ `Section / Stores`, `Section / Wallet intro`, `Section / How it works…` (đã được thay thế) rồi chèn bản sao `Section / Steps`, `Section / Why`, `Section / Tracking`, `Section / FAQ` của H-05 vào giữa `Section / Hero` và `Footer` theo đúng thứ tự mới. Giữ nguyên `Section / Hero` (nội dung trạng thái) và `Toast` (H-11) của từng frame.

## Thứ tự và tên section mới (mọi frame)
`Header` → `Section / Hero` → `Section / Steps` → `Section / Why` → `Section / Tracking` → `Section / FAQ` → `Footer`.
- `Section / How it works #how-it-works` hiện chứa "Nhận hoàn tiền trong 4 bước" và "Câu hỏi nhanh". TÁCH thành `Section / Steps` (4 bước; GIỮ nguyên tên mỏ neo `#how-it-works` trong tên layer) và `Section / FAQ` (Câu hỏi nhanh, các accordion `FAQ Item`). Cùng padding và kiểu tiêu đề như cũ.
- `Section / Stores` → đổi tên `Section / Why` (nội dung giữ nguyên: "Vì sao bạn yên tâm" và 3 thẻ).
- `Section / Wallet intro` → đổi tên `Section / Tracking` và làm lại như dưới.
- Nền xen kẽ trắng / `color/background` giữa các section liền nhau (hero tối, Steps trắng, Why `color/background`, Tracking trắng, FAQ `color/background`, Footer navy); chỉnh nền nếu cần để không hai section liền nhau cùng nền.

## `Section / Tracking` (rút gọn)
- Desktop và tablet: HAI cột. Trái: tiêu đề `Theo dõi hoàn tiền từng bước`, mô tả hiện có, nút Primary `Đăng ký để mở ví` (instance `Button` Primary), bên dưới instance `Text Link` (Theme Light, icon mũi tên) nhãn `Vì sao tiền đang chờ?`. Phải: chip "Ví dụ minh họa, không phải số dư thật của bạn", thẻ minh họa `Cashback Card` Illustrative (giữ `Money Track` State=Withdrawable, `Show all labels` bật), và dưới đó MỘT hàng hai thẻ nhỏ `Chờ xác nhận 24.225 ₫` và `Đang chờ chi trả 100.000 ₫` (kèm "Yêu cầu rút #18").
- Mobile: tiêu đề, mô tả, nút Primary (Fill), Text Link, chip, thẻ minh họa với `Show all labels` TẮT, hai thẻ nhỏ xếp dọc.
- THẺ DANH SÁCH 5 TRẠNG THÁI (Status Badge + mô tả) hiện nằm trong section: KHÔNG xóa. DI CHUYỂN (reparent) nó ra một frame lưu trữ mới tên `Holding / Why money waits` đặt trên trang 05 bên phải nhóm Home khách, không chồng frame nào (x ≥ 9800, y = 0). Lô sau dùng nó dựng dialog. Một bản duy nhất (từ H-01 cho desktop, H-05 cho mobile); các bản trùng ở frame khác bị xóa cùng section cũ.

## Sửa dở dang
H-09 (trạng thái lỗi): hàng tin cậy mục đầu vẫn là hai dòng gộp ("Hiện chỉ hỗ trợ Shopee / Hiện sau 24 đến 48 giờ", chữ nhỏ). Sửa cho giống H-05: ba mục `Hiện sau 24 đến 48 giờ` · `Rút từ 100.000 ₫` · `Số dư không bao giờ âm`, `Body Small`, có icon tick. Sau đó đo lại để chắc H-08, H-10, H-11 vẫn đúng (Codex ở lô trước báo H-09 tự đổi trở lại; nếu thấy frame nào đổi lại, sửa và ghi nguyên nhân nếu biết).

## Chiều cao
Mobile H-05 và H-08…H-11 phải ≤ ~4.000 px (hiện ~5.050). Nếu vượt: giảm padding dọc giữa section (`space/80` → `space/48` trên mobile), gọn FAQ (đóng các mục trừ mục đầu); không cắt nội dung. Báo cáo chiều cao trước/sau.

## Dọn
Xóa ĐÚNG bốn layer đang ẩn trong component set `Money Track` (`289:85476`, trang 02): `289:85425`, `289:85441`, `289:85456`, `289:85471` (kiểm id còn tồn tại và đang `visible=false` trước khi xóa). Không xóa gì khác ngoài: ba section cũ ở H-08…H-11 như mô tả, và các section bản sao thay thế.

## KHÔNG
Không tạo dialog H-19/H-20 (lô sau), không thêm hex rời (bind biến/text style), không dùng Figma MCP chính thức, không sửa nội dung pháp lý.

## NGHIỆM THU (Claude xem ảnh)
- [ ] H-01, H-03, H-05: đúng thứ tự section mới; FAQ nằm riêng sau Tracking; `#how-it-works` còn ở Steps.
- [ ] `Tracking` rút gọn, không còn danh sách 5 trạng thái trên trang; frame `Holding / Why money waits` có thẻ danh sách nguyên vẹn.
- [ ] H-08…H-11 giống H-05 phần dưới hero; hero và Toast giữ đúng theo trạng thái; hàng tin cậy H-09 sạch.
- [ ] Chiều cao mobile ≤ ~4.000 px; không chữ tràn/ngắt xấu, không chồng.
- [ ] 0 hex rời, 0 layer tên mặc định ở phần đã sửa; mọi instance còn liên kết; Money Track còn 4 variant, hết 4 layer ẩn.
Báo cáo: bảng bước 1–4 theo từng frame, chiều cao trước/sau, id đã xóa, id ảnh SAU SỬA, điểm chưa chắc. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

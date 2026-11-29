# LÔ pb1 — Logo CashBack theo Design System v4 (Claude đã quyết, Codex dựng trên Figma)

BỎ QUA phần "BỐI CẢNH LƯỢT VÁ" (không có trong lô này). Áp dụng mục KẾT NỐI FIGMA (Figwright). Mọi quyết định thiết kế dưới đây đã chốt, KHÔNG hỏi lại, KHÔNG đổi hướng. Chỉ khi một con số không khả thi trên Figma thì chọn giá trị gần nhất và ghi một dòng vào báo cáo.

## Bối cảnh (đọc trước)
- Trang `16 - Design System v4` (id `250:29`, wrapper `250:30`) đã có: 3 text style mới (Display XL, Display XL Mobile, Number XL), component set `Button Pill` (`252:37`), `Money Track` (`252:82`), hero mẫu (`252:87`). KHÔNG sửa các node đó.
- Quy tắc dấu ấn v4: số lớn làm chủ · mint = tiền hoàn trên nền tối · navy là sân khấu, xanh là hành động · một nút chính mỗi vùng · tiền luôn có vị trí.
- Logo hiện tại: ô vuông xanh chữ "C" + chữ "CashBack". Component set `Logo` đã có ở trang `02 - Components` và được dùng làm instance ở Header, Sidebar, Footer, Auth, System States. Cover (trang 00) có logo vẽ rời.

## QUYẾT ĐỊNH (Q-60…Q-62 trong DECISIONS.md)
Tên giữ **CashBack** (PO chốt). Hình ví rút gọn từ minh họa ví ở trang bìa: nắp xanh, thân navy, khóa mint. Không dùng chữ "C", không mũi tên vòng, không đồng xu, không bao Shopee/màu cam Shopee.

### Biểu tượng (mark), lưới 32×32
| Phần | Hình | Fill (bind variable, không hex) |
|---|---|---|
| Khung | Frame 32×32, bo `radius/sm` (8), clip content BẬT | — |
| Thân | Rectangle 32×32 phủ toàn khung | `color/secondary` (navy) |
| Nắp | Rectangle 32×12 ở y=0 (bị khung bo góc cắt phía trên) | `color/primary` |
| Khóa | Ellipse 8×8 tại x=19, y=18 | `color/accent` (mint) |
Dựng bằng vector/shape Figma (KHÔNG import ảnh, KHÔNG outline từ font). Đặt tên layer: `Mark / Body`, `Mark / Flap`, `Mark / Clasp`.

### Chữ (wordmark)
Chữ thường `cashback`, Be Vietnam Pro Bold (style `Bold`), letter-spacing −2%, màu `color/text/heading` trên nền sáng, `color/text/on-dark` trên nền tối. Dùng text style có sẵn gần nhất (H3 24/34) hoặc tạo text style `Logo Wordmark` (Bold 24/28, −2%) và `Logo Wordmark Small` (Bold 18/22, −2%). Nội dung văn bản thường vẫn viết "CashBack"; chỉ wordmark là chữ thường.

### Lockup ngang
Mark rồi wordmark, cách nhau `space/8`, căn giữa dọc. Size mặc định: mark 32 + chữ 24. Size nhỏ: mark 24 + chữ 18 (Mobile Menu, Tab Bar, Footer rút gọn).

### Biến thể
- `Variant=Color` (nền sáng): như bảng trên.
- `Variant=OnDark` (nền navy): Thân = `color/surface` (trắng), Nắp = `color/primary`, Khóa = `color/secondary`, chữ `color/text/on-dark`. NẾU chụp trên nền navy mà mép nắp xanh chìm (khó phân biệt với nền), đổi Nắp thành `color/primary-subtle` và ghi vào báo cáo.
- `Mark only` (favicon, avatar, ô hẹp): chỉ mark, mọi size 16/24/32.

### Quy tắc dùng
- Vùng an toàn = 1/2 cạnh mark (16 px ở size 32) mọi phía.
- Nhỏ nhất: mark 16 px; lockup cao 24 px.
- KHÔNG: co giãn lệch tỷ lệ · đổi màu ngoài token · đổ bóng/gradient · xoay · đặt bản Color lên nền navy (dùng OnDark) · dùng cam Shopee hay hình bao mua sắm · thêm viền ngoài.

### App icon và favicon
- App icon 512 và 180: ô vuông `color/secondary`, mark bản **OnDark** ở giữa, rộng 60% ô, bo góc ô `radius/xl` ở 512 (preview, không phải icon thật).
- Favicon 32 và 16: `Mark only` bản Color, nền trong suốt.

## VIỆC CẦN LÀM (theo thứ tự)
1. `ping` + `list_files`; xác nhận file `CashBack – Product Design v3`. Kiểm kê chỉ đọc: component set `Logo` ở trang 02 (tên variant, property), nơi dùng (`search_nodes` tên `Logo`), logo rời ở trang 00.
2. Trang 02: sửa **component set `Logo` tại chỗ** theo thiết kế trên. Giữ nguyên tên property và tên variant hiện có nếu chúng còn hợp lý; thêm variant còn thiếu (Color/OnDark × Default/Small, Mark only). KHÔNG xóa component, KHÔNG detach instance. Cập nhật `description` (khi nào dùng · không dùng khi nào · tên React `Logo`).
3. Trang 16: tạo frame top-level `Logo v4 / Spec` bên phải wrapper (x ≥ 1900, y = 200, rộng 1440, Auto Layout dọc, nền `color/background`, padding `space/80`, gap `space/64`) gồm các khối, mỗi khối có tiêu đề H2 và chú thích Body Medium bằng tiếng Việt:
   a. **Lockup**: bản Color trên nền sáng và bản OnDark trên nền navy (thẻ navy bo `radius/xl`), cỡ lớn ×4 để xem chi tiết.
   b. **Dựng hình**: mark phóng ×8 với lưới 32 ô, chú thích 3 phần (nắp, thân, khóa) và token màu.
   c. **Vùng an toàn và cỡ tối thiểu**.
   d. **Ứng dụng**: Header desktop và mobile (instance), Sidebar admin (instance), app icon 512/180, favicon 32/16, tất cả dùng instance của `Logo`.
   e. **Không được làm**: 6 ví dụ sai (mỗi ví dụ một thẻ, gạch chéo đỏ `color/danger`).
4. Thay logo rời ở trang 00 (Cover) bằng instance `Logo`. Các nơi khác đã dùng instance thì tự cập nhật.
5. Sau khi sửa: chụp ảnh (Figwright `get_screenshot`, scale ≥ 1) và XEM THẬT: Header Guest + Member desktop và mobile (trang 05/07), Sidebar admin (trang 08), Footer (trang 05), Auth Login (trang 06), một frame System States (trang 09), Cover. Tìm: logo tràn/đè menu, chiều cao Header đổi, logo chìm trên nền navy, chữ ngắt dòng. Sửa ở component gốc đến khi sạch.

## PHẠM VI ĐƯỢC SỬA
- Trang 02: chỉ component set `Logo` (và text style `Logo Wordmark*` nếu tạo).
- Trang 16: chỉ frame `Logo v4 / Spec` mới tạo.
- Trang 00: chỉ thay logo rời bằng instance.
- Mọi trang khác: CHỈ ĐỌC và chụp ảnh. Không đổi bất kỳ node nào khác.
- Không tạo file Figma mới. Không sửa repo.

## NGHIỆM THU (Claude kiểm bằng ảnh và node)
- [ ] Logo mới hiển thị đúng ở mọi nơi dùng; không có chỗ nào còn chữ "C" cũ.
- [ ] 0 hex rời, 0 layer tên mặc định trong `Logo` và `Logo v4 / Spec`; mọi fill bind biến.
- [ ] Mark đọc được ở 16 px (ảnh phóng 1:1 trên thẻ `Mark only` 16).
- [ ] Header không đổi chiều cao; không có chữ tràn hoặc ngắt dòng.
- [ ] Bản OnDark nhìn rõ trên nền navy.
- [ ] Danh sách node-id và ảnh đã chụp (mỗi ảnh một node-id).

## ĐẦU RA
Bảng theo mục 1–5 (đã làm / chưa làm + lý do), node-id `Logo` set, node-id frame `Logo v4 / Spec`, số instance `Logo` còn liên kết, ảnh đã chụp, điểm không chắc. Câu cuối là `LÔ_XONG_100%` khi và chỉ khi xong thật và đã chụp ảnh sau khi sửa.

## Phản hồi review lần 1 (Claude, đã quyết; Codex dừng đúng vì xung đột phạm vi, 0 lệnh ghi)
Kiểm kê của Claude: 78 instance dùng đúng bộ `Logo` (`51:3081`); 11 frame `Logo` vẽ rời nằm trong component `Footer` (trang 02, ví dụ `122:10791`…); 3 frame tài liệu `Logo*` ngoài component (ví dụ `51:3082`).
1. Được phép sửa thêm: component set `Footer` (thay 11 frame vẽ rời bằng instance `Logo`, Theme=Dark vì footer nền navy) và 3 frame tài liệu `Logo*`.
2. Giữ property hiện có của `Logo`: `Theme` (Light = Color, Dark = OnDark), `State`, `Label` (TEXT, "cashback"), `Show icon`, `Icon` (INSTANCE_SWAP). Không thêm property `Variant`, không xóa property nào.
3. Dựng component set MỚI `Logo Mark` (trang 02): Theme Light/Dark × Size 16/24/32 theo bảng mark. `Icon` của `Logo` mặc định = instance `Logo Mark`. Mark only dùng trực tiếp `Logo Mark`.
4. Cỡ mặc định của `Logo` = cỡ Header đang dùng để Header không đổi chiều cao; cỡ nhỏ làm variant `Size` nếu chưa có.
5. Thứ tự: Logo Mark → Logo → Footer → Cover → `Logo v4 / Spec` (trang 16) → chụp ảnh kiểm. Không dừng hỏi.

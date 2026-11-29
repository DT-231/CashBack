# LÔ pa2b — Sửa lỗi nhìn thấy trên ảnh sau pa1b/pa2 (vòng sửa 1/3)
LƯU Ý: dùng Figwright (xem mục KẾT NỐI FIGMA). Dùng `batch` để sửa nhiều node/frame một lần.

## A. Trang 08 — A-05 dữ liệu mẫu bị hỏng (pa1b làm mất khác biệt)
Bảng A-05 1440 (mọi frame) hiện 5 dòng đều `user01@example.com` + `Vietcombank · •••• 6789`. Khôi phục dữ liệu mẫu ĐÚNG (Q-19/Q-53) và đồng nhất ở bảng 1440, bảng 1024, mọi dialog:
- #18 · 28/11/2026 · user01@example.com · Vietcombank •••• 6789 · 100.000 ₫ · Chờ duyệt
- #17 · 27/11/2026 · an.nguyen@example.com · Techcombank •••• 4417 · 200.000 ₫ · Đã duyệt (chủ TK TRAN VAN B)
- #12 · 25/11/2026 · user01@example.com · Vietcombank •••• 6789 · 150.000 ₫ · Đã chuyển
- #9 · 23/11/2026 · binh.tran@example.com · Vietcombank •••• 1234 · 50.000 ₫ · Từ chối (lý do hiển thị)
- #8 · 22/11/2026 · le.hoa@example.com · Techcombank •••• 5521 · 75.000 ₫ · Thất bại (lý do hiển thị)
Dialog theo đúng yêu cầu: Duyệt #18 (user01), Từ chối #18, Xem số TK #17 / Đánh dấu đã chuyển #17 / Báo lỗi #17 → `an.nguyen@example.com`, Techcombank, TRAN VAN B, 4417; số mẫu khi hiện = `0000 0000 4417`. A-02 vẫn khớp (1 chờ duyệt, 100.000 ₫). Tiêu đề cột "Trạng thái" thẳng với badge (hiện lệch ~8 px).

## B. Trang 07 — User App
1. `List Row` có cửa hàng: icon cửa hàng + chữ "Shopee" ở U-07 bị vỡ (icon chồng/không đúng tỉ lệ, ngang hàng chữ lệch). Sửa icon 16 px căn giữa dọc với chữ, khoảng cách 4 px (component gốc).
2. U-12 mobile (168:36743 …): tiêu đề thẻ "Thông tin đăng nhập" / "Tài khoản ngân hàng" cỡ ~24px gần bằng tiêu đề trang. Đưa về Section Heading đúng cỡ (≈18–20 px) như các màn khác; kiểm cả U-12 desktop; kiểm U-10 mobile "Lịch sử rút tiền" cùng quy tắc.
3. U-17 (203:33002 mobile, 203:33036 desktop): thể hiện 3 giai đoạn thành bước có số/chấm nối (Stepper dọc: "1 Chờ Shopee xác nhận · 24–48 giờ" → "2 Giữ thêm N ngày (theo cấu hình)" → "3 Có thể rút"), nút Đóng full-width ở mobile; desktop dialog nút Đóng căn phải.
4. Dòng "Tối thiểu 100.000 ₫ · mỗi lần một yêu cầu" trong Balance Hero cỡ chữ quá nhỏ (<12px): tăng lên Caption ≥12px, màu `on-primary-muted` giữ ≥4,5:1.
5. CHỤP ẢNH SAU SỬA và xem thật các node pa2 chưa kịp kiểm: 144:20593, 168:36524, 168:36628, 168:36743, 168:36994, 168:37130, 168:37259, thêm U-08 desktop 143:8082 và U-17 hai frame. Sửa lỗi thấy.
Báo cáo bảng theo A, B1–B5 + node-id ảnh đã chụp.

## C. Phần dư của pa3 (trang 05, 09, component Footer)
1. Nút đóng H-07 (`227:14308`): đặt `aria-label="Đóng"` vào DESCRIPTION của component nút icon (hoặc layer text ẩn tên `aria-label`), không chỉ ở tên instance.
2. Footer `64:8385`: mục "Hỗ trợ" là dòng placeholder `[Kênh hỗ trợ – PO điền]` kiểu link (màu primary, gạch chân), không cần đích thật; ghi chú trong description component.
3. Chạy lại phép đếm fill rời/layer tên mặc định/instance mất liên kết trên H-06b (`227:14316`) và 9 frame System States thành viên; chụp H-01 `132:1113`, một frame bị ảnh hưởng bởi Footer ở trang 06 và trang 07, và xem thật.

## D. Token tương phản (sửa lỗi Claude đã đọc được trong file)
Biến `color/text/on-primary-muted` (`VariableID:201:20570`, collection Semantic `VariableCollectionId:2:3`, mode Light `2:1`, Dark `2:2`) đang alias `color/ffffff` — trùng `on-primary`, KHÔNG còn là "muted". Sửa: tạo biến Primitives `color/eaeeff` = `#EAEEFF` (scopes như các biến màu Primitives khác, codeSyntax WEB `--color-eaeeff`), đặt `on-primary-muted` mode Light = alias `color/eaeeff` (tỉ lệ 4,68:1 trên #3858F5, đạt ≥4,5). Kiểm bằng `get_variable_defs`. Xác nhận nhãn "Có thể rút" và dòng "Tối thiểu…" ở `Cashback Card` Full/Compact/Admin đang bind biến này (không phải fill rời) và đọc được khi chụp ảnh. `on-dark-muted` (#C3CCE0) chỉ dùng trên navy — kiểm không có chỗ nào dùng trên #3858F5.

# LÔ pa5 — Quét Tầng 1 và chụp ảnh nghiệm thu (chỉ đọc + sửa lỗi nhỏ thấy được)
TRANG: 00–15. Làm SAU pa1–pa4.
1. Chạy script Tầng 1 trên MỌI trang (00–15) và báo BẢNG: số fill rời (không bind), chữ không text style, chữ/khung tràn, chữ hẹp > 2 dòng, khung đè nhau (top-level chồng), frame prototype mồ côi (không có lối vào). Trước/sau nếu biết; mục tiêu = 0, mục nào còn thì sửa hoặc ghi lý do.
2. Chụp ảnh độ phân giải đầy đủ (scale ≥ 1, chia nhỏ nếu cao) và XEM THẬT các frame: H-08…H-18, U-08, U-11, NAV, A-01, A-03, A-04, A-06…A-10, trang 02 và 03, và mọi frame đã sửa ở pa1–pa4. Sửa lỗi thấy trên ảnh (chữ ngắt sai, tràn, lệch, tương phản) rồi chụp lại.
3. Liệt kê danh sách node-id đã chụp + lỗi tìm thấy/đã sửa.

## Bổ sung (Claude, sau pa4c)
- Kiểm GIÁ TRỊ thật của biến `color/text/on-primary-muted` (`VariableID:201:20570`) bằng `get_variable_defs`: phải alias một biến Primitives = `#EAEEFF`. Nếu vẫn alias `color/ffffff` thì sửa (tạo `color/eaeeff` ở Primitives, scopes như biến màu Primitives khác) và báo.
- Trang 11: KHÔNG xóa frame. Liệt kê frame top-level KHÔNG có lối vào (dự kiến còn U-14 `172:35589`, U-08 cũ `172:35153`, `239:75863` — bản cũ chờ PO duyệt xóa) và xác nhận không có frame nào khác.
- Danh sách "chưa xem ảnh" phải chụp bằng `get_screenshot` (Figwright) và xem thật: H-08…H-18, U-08, U-11, NAV (Navigation/Tab Bar/Sidebar trang 02/03), A-01, A-03, A-04, A-06…A-10, trang 02 và 03. Chụp theo lô nhỏ (3–4 frame/lần). Sửa lỗi thấy trên ảnh (chữ ngắt sai, tràn, lệch, tương phản), chụp lại; báo node-id đã chụp.
- Báo BẢNG số liệu Tầng 1 theo trang 00–15 (fill rời, chữ không text style, chữ/khung tràn, chữ hẹp >2 dòng, khung đè nhau, frame prototype mồ côi).

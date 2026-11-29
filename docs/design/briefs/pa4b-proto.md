# LÔ pa4b — Hoàn tất pa4: prototype trang 11 + 13 biến FLOAT trùng + kiểm cuối
Claude (người giao việc) CẤP NGOẠI LỆ PHẠM VI cho đúng việc này: được `clone_node` tạm trên trang nguồn (05–09) rồi `reparent_nodes` NGAY sang trang 11 để dựng bản sao prototype. Điều kiện: (a) không sửa gì khác trên trang nguồn; (b) trước/sau ghi số con cấp trên cùng của từng trang nguồn, PHẢI bằng nhau (không để bản sao tạm sót lại); (c) không đổi tên/di chuyển frame gốc. Đã xong ở pa4 (đừng làm lại): trang 15/01/04/13/10 canvas, shadow/raised, xóa Dark, 10/23 biến trùng, chữ tràn Date Range Filter/Copy Field, text style F7/F8.

## 1. Prototype trang 11 (mục 13)
Dựng lại từ frame NGUỒN mới (Header Tablet, H-06b, A-05 mới, U-08, U-17 …), giữ bố cục F1…F8 hiện có (trang 11 hiện còn bản sao cũ: thay thế bản sao nào đã lỗi thời, đặt tên `[F# …] <mã frame>`; không xóa nếu chưa có bản thay thế tốt hơn).
- F1: thêm nhánh "Link được giữ lại sau đăng ký": H-01 (dán link) → H-07 (mời đăng ký) → đăng ký/đăng nhập → H-06b (`227:14316`, ô link điền sẵn + banner "Đã giữ link bạn dán…") → Tạo link. Cập nhật cả sơ đồ F1 trang 10 nếu chưa.
- F2 và F7 đi qua U-07 → U-08 (Chi tiết đơn MVP, Q-55), KHÔNG qua U-14 (ĐỀ XUẤT). Gỡ mọi reaction trỏ tới U-14 trong F7.
- "Vì sao tiền đang chờ?" (link ở khối Đang chờ trong Ví/Homepage) → U-17 mobile (`203:33002`) / desktop (`203:33036`) bằng Overlay (mở sheet/dialog trên nền Ví), nút Đóng quay lại.
- 4 frame mồ côi (U-03 thành công, U-05 thành công, S-04, S-02): thêm lối vào hợp lý ở luồng F tương ứng (U-03/U-05 thành công là điểm cuối của F1/F4; S-02, S-04 thuộc F6) hoặc bỏ khỏi trang. Sửa ghi chú F8 cho đúng.
- Không còn frame nào trên trang 11 không có reaction vào/ra (trừ điểm cuối ghi rõ).
## 2. Biến (mục 12)
Còn 13 biến FLOAT Semantic trùng Primitives (đã xóa 10/23): chuyển TOÀN BỘ binding sang biến Primitives rồi xóa biến Semantic trùng; quét lại không còn tham chiếu mồ côi; `get_variable_defs` xác nhận. Ghi danh sách tên đã xóa.
## 3. Kiểm cuối pa4
Quét layer tên mặc định, instance mất liên kết, fill rời ở trang 01, 02, 03, 04, 10, 11, 13, 15; chụp và xem thật ảnh các frame bị ảnh hưởng bởi component dùng chung đã đổi kích thước (Date Range Filter, Copy Field, Tab Bar, Sidebar, List Row, Cashback Card). Báo số liệu.
Báo cáo bảng theo 1, 2, 3 + node-id ảnh.

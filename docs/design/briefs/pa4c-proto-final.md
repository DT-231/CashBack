# LÔ pa4c — Vòng sửa CUỐI (3/3) cho prototype trang 11. Chỉ làm đúng phần này.
Trang duy nhất được sửa: 11 - Prototype (1:12). KHÔNG sửa trang khác, KHÔNG đổi binding biến (13 biến FLOAT trùng còn lại: BỎ QUA, Claude ghi vào "chưa làm"), KHÔNG XÓA frame nào (nối lối vào thay vì xóa).
Ngoại lệ clone tạm ở pa4b vẫn còn hiệu lực nếu cần dựng bản sao còn thiếu (số con trang nguồn trước/sau phải bằng nhau).
1. F1: hoàn tất nhánh "link được giữ lại": H-01 dán link → H-07 mời đăng ký → đăng ký thành công (U-03 thành công) / đăng nhập → H-06b (ô link điền sẵn + banner) → Tạo link. Mọi reaction click trên đúng nút/trường (không gắn vào nền).
2. F4 (quên/đặt lại mật khẩu): nối U-04/U-05 và điểm cuối U-05 thành công → đăng nhập. F6 (sự cố): nối mất mạng (S-02), hết phiên, lỗi hệ thống (S-04) có lối vào từ một bước thật của luồng (ví dụ: nút "Thử lại" quay lại màn trước).
3. 4 frame mồ côi `172:35060`, `172:35153`, `172:35589`, `172:35607` (U-03 thành công, U-05 thành công, S-04, S-02 — kiểm tên khi mở): thêm ĐÚNG MỘT reaction vào mỗi frame từ luồng nói trên (không xóa). Tự kiểm: với mỗi frame top-level của trang 11, báo có/không có reaction VÀO (tìm destinationId trong mọi `get_reactions` của các frame/instance), liệt kê frame không có lối vào còn lại và lý do (điểm bắt đầu của flow được tính là có lối vào).
4. F7 phải đi Trang chủ → Ví → Rút tiền (U-07→U-08 chỉ ở F2); xác nhận không còn reaction tới U-14.
5. Chụp ảnh (get_screenshot) các frame đã nối và báo bảng: flow → danh sách frame → số reaction. Không in `LÔ_XONG_100%` nếu còn frame mồ côi chưa giải thích.

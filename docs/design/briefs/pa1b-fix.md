# LÔ pa1b — Sửa lỗi nhìn thấy trên ảnh sau pa1 (trang 08 + component Sidebar)
Nghiệm thu ảnh A-05 (146:8658, 146:8890, 190:15135) thấy:
1. Ô trợ giúp "Chỉ lọc các yêu cầu đã tải." và nhãn "Hiển thị 5 yêu cầu" có NỀN TRẮNG lạ trên nền xám xanh (hộp chữ có fill). Bỏ fill (trong suốt), căn dòng chữ đúng dưới ô tìm kiếm; "Hiển thị N yêu cầu" căn giữa dọc với nút Xem thêm.
2. A-05 1440: cột Thao tác đang xếp dọc dù còn chỗ. Ở 1440 xếp NGANG một hàng (Duyệt · Từ chối; Đánh dấu đã chuyển · Xem số TK · Báo lỗi) — chỉ 1024 được xếp dọc. Chiều cao hàng đồng đều ~72 px ở 1440. Cột Thao tác rộng đủ, không sát mép phải thẻ.
3. A-05 1024: nút "Đánh dấu đã chuyển" sát mép phải thẻ bảng (962/967 px); thêm padding phải hoặc thu cột. Thẻ bảng không bị chữ chạm viền.
4. Sidebar admin khối đáy: "Đăng xuất" lệch trái so với "Quản trị viên"/email (thụt vào); đổi sang `Button Text Link` hoặc ghost KHÔNG padding ngang, căn thẳng với chữ phía trên; tăng cỡ chữ email/phiên 2FA lên Caption đủ đọc (≥12px) và khoảng cách đều; thêm đường kẻ mảnh phía trên khối.
5. Xem lại mọi frame A-05 (kể cả 8 frame mới) sau sửa; dialog "Xem số TK – đã hiện": số tài khoản mẫu nổi bật (Body lớn/Number Small, tabular), "Tự ẩn sau 30 giây" và "Đã ghi vào nhật ký" tách thành 2 dòng ghi chú chữ phụ có icon nhỏ (đồng hồ / khiên), nút Sao chép có icon copy.
Chụp ảnh SAU KHI SỬA từng frame đã đụng, xem thật, báo node-id.

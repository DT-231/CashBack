# LÔ pa3 — Trang 05 Homepage, 06 Auth, 09 System States (mục 9, 11, 18, 20 + kiểm menu active)
TRANG ĐƯỢC SỬA: 05 (1:6), 09 (1:10), 06 (1:7) khi cần.

- **9:** thêm frame H-06 biến thể "Vừa đăng nhập từ link đã dán" (mobile 390): ô dán link ĐÃ điền sẵn `https://shopee.vn/...` (link mẫu giả, không phải link thật) + banner/toast "Đã giữ link bạn dán, bấm Tạo link để tiếp tục"; nút Tạo link là Primary. Thêm bản desktop H-02 tương ứng nếu rẻ. Tên frame `[H-06b] Home / Mobile 390 / Link được giữ lại`.
- **11 (System States, trang 09):** header khách KHÔNG tô "Trang chủ" ở 404/lỗi chung/mất mạng (không mục menu nào active); thêm bản header THÀNH VIÊN cho 404, lỗi chung, mất mạng (desktop 1440 + mobile 390; mobile dùng Header Mobile Member + Tab Bar đúng Q-43, không tab nào active). Ghi tên frame rõ `/ Thành viên`.
- **18:** H-07 bottom sheet mời đăng ký thêm nút đóng (icon X, vùng bấm 44 px, ghi `aria-label="Đóng"` trong description layer).
- **20:** H-01: thẻ Shopee bớt chiều cao trống; khối "Câu hỏi nhanh" cùng độ rộng và căn trái/phải với Stepper.
- **1 (kiểm):** mọi frame 768 thành viên (H-04, H-17) có menu active đúng trang ("Trang chủ"); kiểm lại bằng ảnh và báo cáo. Khách 768 (H-03) dùng Header Tablet Guest.
- Câu "liên hệ hỗ trợ" ở System States dùng `[Kênh hỗ trợ – PO điền]` (Q-57); Footer có mục "Hỗ trợ" trỏ tới placeholder đó (component `Footer`, sửa ở trang 02 nếu cần).

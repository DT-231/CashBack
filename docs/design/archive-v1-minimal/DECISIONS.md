# Quyết định tự đưa ra

| # | Quyết định | Lý do | Nguồn |
|---|---|---|---|
| D-01 | Plan Figma: **DT** (seat Full). Plan còn lại chỉ seat View | Cần quyền sửa | `whoami` |
| D-02 | Màu nhấn: chọn **A. Xanh ngọc `#0F766E`** (5,2:1 trên `#FAF9F6`). Phương án khác: B. Chàm `#4338CA` (7,5:1), C. Xanh lá đậm `#166534` (6,8:1) | Giữ gần màu xanh của giao diện hiện tại (`#08734F`) nên ít gây lạ; xa hẳn cam đỏ Shopee. Đổi màu = sửa biến `color/accent/default` | `frontend/src/app/globals.css` |
| D-03 | Font Inter | Hỗ trợ dấu tiếng Việt, có sẵn trong Figma, tabular-nums cho số tiền | — |
| D-04 | "Thành công" dùng màu nhấn, không thêm màu xanh lá riêng | Một màu nhấn duy nhất | Yêu cầu thiết kế |
| D-05 | Thiết kế một khung admin, staff dùng chung nhưng ẩn mục theo quyền (ghi chú trên màn). Code hiện chỉ cho `admin` vào | Tài liệu nói staff cần đơn mồ côi, khiếu nại, cờ gian lận; chưa có UI riêng | `02-tac-nhan.md`, `AdminLayout.tsx` |
| D-06 | Thêm 2 màn đề xuất mới: Khiếu nại (12), Cấu hình (30) | Luồng 7 và M7 trong tài liệu chưa có route; API `platform_settings` đã có | `04`, `03`, `modules/platform_settings` |
| D-07 | Không thiết kế UI cho Muse AI, `/go`, quản lý API key | Không có giao diện theo tài liệu | `02-tac-nhan.md` |
| D-08 | Ngưỡng rút, số dư, tên ngân hàng trong thiết kế là dữ liệu giả | Giá trị thật do `platform_settings` quyết định | — |
| D-09 | Mobile: thanh tab 4 mục (Link, Đơn, Ví, Rút) | Khớp 4 route thành viên | `app/(member)` |
| D-10 | Khách chưa đăng nhập không có thanh tab | Khách không có chức năng ngoài đăng ký/đăng nhập | `03-chuc-nang.md` |
| D-11 | Phạm vi dựng Figma: mỗi màn dựng trạng thái chính; các trạng thái phụ (lỗi, trống, tải) dựng đầy đủ cho các màn lõi tiền (Ví, Rút, Đơn, Rút tiền admin), các màn còn lại ghi trong bảng trạng thái ở trang Cover | Giữ thời gian dựng hợp lý | — |

# LÔ pa1 — Trang 08 Admin (mục 2, 3, 19, 15 phần badge)
TRANG ĐƯỢC SỬA: 08 - Admin (1:9) + component liên quan ở 02 - Components (1:3: Status Badge/Withdrawal Status, Button, Sidebar, Table*). Không đụng trang khác.

## Mục 2 — A-05 Rút tiền (10 frame: Mặc định/Duyệt/Từ chối/Xem số TK/Đánh dấu đã chuyển × 1440 và 1024; thêm frame mới ở dưới)
Quy tắc backend đã chốt ở Q-59 (đọc kỹ). Làm đủ:
1. Bảng cột: Yêu cầu · Ngày gửi · Người dùng · Ngân hàng (`Vietcombank · •••• 6789`, cụm `•••• 1234` KHÔNG ngắt dòng) · Số tiền (căn phải) · Trạng thái · Thao tác. Header và row dùng CÙNG độ rộng cột (một thông số cho mỗi cột) nên thẳng hàng. Ở 1024 (nội dung 700 px) được gộp: Ngày gửi dưới "Yêu cầu #NN", Ngân hàng dưới email; thao tác xếp dọc nếu hẹp; ghi lựa chọn vào báo cáo. Dữ liệu mẫu 4–5 hàng, ĐÚNG Q-19/Q-53: #18 chờ duyệt 100.000 ₫ user01; #17 đã duyệt 200.000 ₫ an.nguyen (Techcombank); #12 đã chuyển 150.000 ₫; #9 từ chối 50.000 ₫ (lý do hiển thị); thêm 1 hàng Thất bại (lý do hiển thị) với số tiền/ID khác không trùng. Tổng chờ duyệt = hàng `Chờ duyệt`.
2. Hành động theo hàng, mọi nút là nút Text (Button Ghost): Chờ duyệt → `Duyệt` + `Từ chối`; Đã duyệt → `Đánh dấu đã chuyển` + `Xem số TK` + `Báo lỗi`; Đã chuyển → `Xem` (mã giao dịch); Từ chối/Thất bại → hiện lý do (chữ phụ, tối đa 2 dòng) không có nút ghi. Trong dialog: nút Từ chối/Báo lỗi là Danger, nút chính Primary, Hủy là Secondary.
3. Status Badge: thêm `Thất bại` (đỏ nhạt như Từ chối nhưng nhãn khác) và `Đang xử lý` vào component `Withdrawal Status` (bộ Q-47 mở rộng), nền nhạt + chấm 6 px.
4. Toolbar trên bảng: ô tìm kiếm (placeholder "Tìm theo email hoặc mã yêu cầu") + nút `Xuất CSV` (Secondary, icon download). Dưới bảng: nút `Xem thêm` (Secondary) + dòng "Hiển thị N yêu cầu".
5. Dialog mới `Báo lỗi` (frame A-05 "Báo lỗi", cả 1440 và 1024): mô tả "Tiền sẽ được hoàn lại vào số dư có thể rút của người dùng", ô Lý do bắt buộc 3–300 ký tự (đếm ký tự), nút Báo lỗi (Danger) + Hủy.
6. Dialog `Xem số tài khoản`: giữ trạng thái xác nhận hiện có, thêm 2 frame: "Xem số TK – đã hiện" (số đầy đủ, nút Sao chép, ghi chú "Tự ẩn sau 30 giây" và "Đã ghi vào nhật ký") và "Xem số TK – đã ẩn lại" (•••• 4417, nút "Xem lại"). Dùng số mẫu giả, không giống số thật.
7. Dialog `Duyệt`: BỎ dòng "Số dư có thể rút còn lại"; thay bằng "Hạn xử lý: trong 48 giờ kể từ <ngày gửi mẫu>".
8. Dialog `Đánh dấu đã chuyển`: "Mã giao dịch" là Input MỘT dòng (không Textarea), gợi ý định dạng, lỗi hợp lệ 4–100 ký tự.
9. Sắp frame A-05 theo hàng/cột không chồng nhau, đặt tên `[A-05] Withdrawals / Desktop 1440 / <Trạng thái>`.

## Mục 3 — A-02 khớp A-05
Thẻ "Việc cần xử lý" và các số trên A-02 (cả 1440/1024, các trạng thái Mặc định/Đang tải/Cảnh báo) phải khớp bảng A-05: số yêu cầu chờ duyệt và tổng tiền chờ duyệt đúng với các hàng Chờ duyệt mẫu.

## Mục 19 — Sidebar admin
Component `Sidebar` (biến thể admin): thêm khối cuối (đáy): tên/email admin (`admin@example.com`), trạng thái phiên TOTP (chấm xanh "Phiên 2FA còn hiệu lực" / biến thể "Hết hạn" chấm đỏ), nút Text `Đăng xuất`. Cập nhật mọi frame admin dùng Sidebar (A-02…A-10). Kiểm tra không tràn ở frame cao thấp.

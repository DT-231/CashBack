# Lô 5S – 8 trạng thái Homepage (Codex làm phần lặp lại)

Trang `05 - Homepage` (id `1:6`). Claude đã dựng màn chính; bạn CHỈ nhân bản và đổi trạng thái. KHÔNG sửa 7 frame gốc `[H-01]…[H-07]`. KHÔNG detach instance. KHÔNG sửa component trên trang 02 (cần sửa thì báo). Mọi thay đổi bằng cách đổi variant/property của instance có sẵn trong bản nhân bản.

Cách làm: dùng Plugin API `node.clone()` frame gốc rồi đặt `x` ≥ 6720 (mỗi frame cách nhau ≥ 120, hai hàng: hàng trên Form, hàng dưới Dữ liệu), `y` = 0 hoặc 1000+ (không chồng). Tên frame đúng mẫu `[H-0x] Home / Mobile 390 / <Nhóm> / <Trạng thái>`.

A. Form (nhân bản `[H-05] Home / Mobile 390 / Khách`, id hiện có trong trang; tìm theo tên):
- [H-08] … / Form / Focus: instance Link Paste Field `State=Focus` (viền focus-ring rõ).
- [H-09] … / Form / Lỗi: `State=Error`, Helper đổi thành câu lỗi: "Link này không thuộc cửa hàng được hỗ trợ. Hiện chỉ nhận link sản phẩm từ shopee.vn."
- [H-10] … / Form / Đang gửi: `State=Loading` và nút trong field ở trạng thái Loading (Primary Loading).
- [H-11] … / Form / Thành công: `State=Success`; thêm instance Toast (Success) "Đã tạo link hoàn tiền" ở trên cùng khung nhìn (vị trí tuyệt đối, bám đỉnh, rộng 350), Value là `https://shopee.vn/product/123/456`.
B. Dữ liệu (nhân bản `[H-06] Home / Mobile 390 / Đã đăng nhập`): chỉ đổi section "Link gần đây" (và Ví khi nêu):
- [H-12] … / Dữ liệu / Trống: thay 3 Link Card bằng một instance Empty State (tiêu đề "Chưa có link nào", mô tả "Dán link sản phẩm Shopee ở đầu trang để tạo link hoàn tiền đầu tiên.").
- [H-13] … / Dữ liệu / Đang tải: thay Link Card và 3 số ví bằng Skeleton (instance), nút Rút tiền Disabled.
- [H-14] … / Dữ liệu / Lỗi: thêm Inline Banner (lỗi) "Không tải được dữ liệu. Thử lại." có nút Thử lại (Secondary), ẩn danh sách.
- [H-15] … / Dữ liệu / Mất mạng: thêm Alert Banner (cảnh báo) ngay dưới Header "Mất kết nối mạng. Một số thao tác tạm thời không dùng được."; nút Tạo link/Rút tiền ở Disabled.
Mỗi frame: chụp ảnh full-height và mở xem. Tự kiểm: không hex rời, không layer tên mặc định, mọi instance còn liên kết, frame cao HUG (không khóa chiều cao), không chữ tràn. Câu cuối `LÔ_XONG_100%` chỉ khi đủ 8 frame đã chụp ảnh.

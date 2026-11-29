# LÔ pb2d1b — Component `Wallet Summary`: liên kết vào thẻ, hai thẻ cao bằng nhau (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Phần còn lại của `pb2d1-wallet.md` (việc 2 và 4). Lô trước dừng vì liên kết `Vì sao tiền đang chờ?` và thẻ `Chờ xác nhận` nằm TRONG instance `Wallet Summary` (`142:11588`, ví dụ `I142:11588;66:8577` là liên kết, `I142:11588;66:8562` là thẻ) nên không reparent được trong frame. QUYẾT ĐỊNH: được phép sửa COMPONENT GỐC `Wallet Summary` ở trang `02 - Components` (tìm main component của instance `142:11588`; sửa mọi variant của nó). Không sửa component nào khác.

## Việc 1
Trong `Wallet Summary` (mọi variant: Desktop/Mobile, mọi State có thẻ Chờ xác nhận):
- Đưa liên kết `Vì sao tiền đang chờ?` vào BÊN TRONG thẻ `Chờ xác nhận`, ở cuối thẻ, sau số tiền: `Text Link` Theme Light, cỡ Body Small, có icon mũi tên. XÓA bản liên kết đứng lẻ bên ngoài thẻ trong component (chỉ bản đứng lẻ đó).
- Hai thẻ nhỏ (`Chờ xác nhận`, `Đang chờ chi trả`) cao BẰNG NHAU trong mỗi variant (dùng layout FILL/ cùng chiều cao; đặt thẻ cùng chiều cao với nội dung dài nhất, không cắt chữ). Trên desktop, hai thẻ xếp dọc bên phải thẻ "Có thể rút": tổng chiều cao hai thẻ + khoảng cách bằng chiều cao thẻ "Có thể rút" (đáy thẳng hàng). Trên mobile, hai thẻ xếp dọc cùng chiều cao nhau.
- Mọi bind biến/text style; không hex rời; không đổi nội dung, nhãn, dữ liệu mẫu.

## Việc 2 — Kiểm tra các nơi dùng
Chụp và xem thật sau sửa: Ví desktop mặc định `142:11549`, mobile `142:11665`, loading `142:12091` và `142:12162`, Home thành viên `132:1484` (H-02) và `133:4608` (H-06), H-13 `137:2874`. Sửa nếu có chữ tràn, thẻ lệch, liên kết đứng ngoài thẻ.

## KHÔNG
Không sửa component khác, không sửa frame màn hình (chỉ kiểm), không dùng Figma MCP chính thức, không xóa gì khác ngoài liên kết đứng lẻ trong component.

## NGHIỆM THU
- [ ] Liên kết nằm trong thẻ Chờ xác nhận ở mọi variant và mọi nơi dùng.
- [ ] Hai thẻ nhỏ cao bằng nhau; trên desktop đáy thẳng hàng với thẻ "Có thể rút".
- [ ] Không vỡ ở Ví và Home thành viên; skeleton vẫn thay hẳn số tiền.
Báo cáo: bảng việc 1–2, node-id variant đã sửa, id ảnh SAU SỬA, điểm chưa chắc. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

## Phản hồi review lần 1 (Claude, đã quyết)
Thẻ `Chờ xác nhận` trong `Wallet Summary` là instance của `Cashback Card` nên không thêm node con được. ĐƯỢC PHÉP sửa thêm component set `Cashback Card` (trang 02) với đúng hai property mới, KHÔNG đổi variant hiện có và KHÔNG xóa gì:
- BOOLEAN `Show help link` (mặc định TẮT) và TEXT `Help link label` (mặc định `Vì sao tiền đang chờ?`): khi bật, hiện một `Text Link` (Theme Light, Body Small, icon mũi tên) ở cuối thẻ, sau số tiền/ghi chú. Áp cho mọi variant của `Cashback Card` mà `Wallet Summary` dùng cho thẻ nhỏ (Chờ xác nhận, Đang chờ chi trả); trong `Wallet Summary` chỉ BẬT cho thẻ `Chờ xác nhận`.
- Sau đó trong `Wallet Summary` bỏ liên kết đứng lẻ bên ngoài thẻ (xóa đúng node `66:8577` và các bản tương ứng ở các variant khác), và đặt hai thẻ nhỏ FILL để cao bằng nhau (desktop: đáy hai thẻ thẳng hàng với thẻ "Có thể rút").
- Header cũ ghi "17 trang": thực tế file có 18 trang (thêm `16 - Design System v4`), đây là điều kiện hợp lệ; tiếp tục làm.
Kiểm lại bằng ảnh các nơi dùng như việc 2.

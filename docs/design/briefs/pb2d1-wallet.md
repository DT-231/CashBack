# LÔ pb2d1 — Ví: bỏ CTA trùng, gắn "Vì sao tiền đang chờ?" vào thẻ, sửa skeleton (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Phạm vi: các frame có `Section / Wallet` hoặc trang Ví. KHÔNG sửa component gốc, trang 02/11/16. Làm một frame mẫu cho đúng rồi nhân sang các frame còn lại bằng script lặp theo tên layer. Nội dung và dữ liệu mẫu giữ như hiện có (250.000 ₫ có thể rút, 24.225 ₫ chờ xác nhận, 100.000 ₫ đang chờ chi trả, yêu cầu #18).

## Frame cần xử lý
- Trang 07 `[U-09] Wallet`: desktop `142:11549`, `142:11837`, `142:12091`, `142:12262`, `142:12533`; mobile `142:11665`, `142:11958`, `142:12162`, `142:12383`, `142:12651`.
- Trang 05 (Home thành viên, `Section / Wallet`): H-02 `132:1484`, H-04 `132:2192`, H-06 `133:4608`, H-06b `227:14316`, H-12 `137:2661`, H-13 `137:2874`, H-14 `137:3077`, H-15 `137:3299`, H-16 `168:38001`, H-17 `168:38326`, H-18 `168:38637`. Bằng `search_nodes` kiểm tra thêm frame nào có `Cashback Card` + `Alert Banner` mà tôi chưa liệt kê.

## Việc 1 — Bỏ CTA trùng (Q-70)
Khi thẻ `Cashback Card` (Full, "Có thể rút") đã có nút Primary `Rút tiền`, KHÔNG hiển thị thêm banner `Alert Banner` Info "Bạn đã đủ mức rút tối thiểu — Bạn có thể gửi yêu cầu rút tiền" kèm liên kết `Rút tiền`. XÓA banner đó khỏi các frame ở trên (chỉ banner đúng nội dung này, đang ở trạng thái đủ mức rút). Giữ nguyên các banner khác (mất mạng, đồng bộ chậm, thêm tài khoản ngân hàng, xác minh email...). Liệt kê id banner đã xóa vào báo cáo.

## Việc 2 — "Vì sao tiền đang chờ?" vào thẻ Chờ xác nhận
Liên kết `Vì sao tiền đang chờ?` hiện đứng lẻ dưới thẻ. DI CHUYỂN (reparent) nó vào BÊN TRONG thẻ `Chờ xác nhận` (cuối thẻ, sau số tiền), dạng `Text Link` Theme Light có icon mũi tên, cỡ Body Small. Nếu thẻ thấp, tăng chiều cao thẻ cho vừa; hai thẻ nhỏ (Chờ xác nhận, Đang chờ chi trả) vẫn cùng chiều cao. Mọi nơi liên kết này đang xuất hiện (Ví và Home thành viên).

## Việc 3 — Skeleton không để lộ số
Ở các frame trạng thái đang tải (`142:12091`, `142:12162`, H-13 `137:2874`): skeleton đang đè lên số tiền, còn lộ ký hiệu ₫ phía sau/bên cạnh (ví dụ thanh xám đè lên "₫" của số dư). Sửa để skeleton THAY thế hoàn toàn số tiền (ẩn ký hiệu ₫ và nhãn con của thẻ đó) bằng cách chỉnh trong frame (ẩn text, hiển thị skeleton đúng cỡ), KHÔNG sửa component `Skeleton`. Kiểm bằng ảnh: không còn ký tự thật nào nhìn thấy cạnh skeleton.

## Việc 4 — Kiểm tra cuối
Chụp và xem thật: U-09 desktop mặc định `142:11549`, mobile `142:11665`, loading `142:12091`, H-02, H-06, H-13. Không chữ tràn, không thẻ lệch, hai thẻ nhỏ cao bằng nhau.

## KHÔNG
Không đổi dữ liệu mẫu, không thêm hex rời (bind biến/text style), không dùng Figma MCP chính thức, không xóa gì ngoài banner ở việc 1 và các node thay thế do việc 2/3 (liệt kê id trước khi xóa).

## NGHIỆM THU (Claude xem ảnh)
- [ ] Ví và Home thành viên: một CTA Rút tiền duy nhất (trong thẻ); không còn banner "đủ mức rút".
- [ ] "Vì sao tiền đang chờ?" nằm trong thẻ Chờ xác nhận ở mọi nơi.
- [ ] Skeleton thay hẳn số tiền ở các trạng thái đang tải.
- [ ] 0 hex rời, 0 layer tên mặc định, mọi instance còn liên kết ở phần đã sửa.
Báo cáo: bảng việc 1–4 theo frame, id đã xóa, id ảnh SAU SỬA. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

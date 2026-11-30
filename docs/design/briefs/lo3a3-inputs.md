=== LÔ 3a-3 — INPUTS === Section tên `Group / Inputs`.
TRANG ĐƯỢC SỬA: `02 - Components` (id 1:3). Section `Group / Icons` (node 8:2) ĐÃ CÓ 61 component `icon/<tên>` — dùng làm instance, không vẽ lại icon. Trang là các Section đặt NGANG; đặt Section mới ngay bên PHẢI Section cuối cùng (cách 160). Trong section: mỗi component set có khung tài liệu ngắn (tên, khi dùng / không dùng, tên React) xếp lưới. Chụp ảnh kiểm THEO SECTION (và 1-2 component phức tạp), không chụp từng component nhỏ. Gộp nhiều thao tác trong một lần use_figma khi an toàn để không hết ngân sách.

Mọi input có Label TEXT, Helper TEXT, Error TEXT, Required BOOLEAN và State:
- `Input Field`: State (Default, Hover, Focus, Filled, Error, Disabled); Prefix/Suffix BOOLEAN + INSTANCE_SWAP.
- `Password Field`: Visibility (Hidden, Visible) × State (Default, Focus, Error); nút icon eye 44×44.
- `Amount Input` (VND): hậu tố "₫", giá trị dạng `1.250.000`; State (Default, Focus, Error, Disabled); helper mẫu "Tối thiểu 100.000 ₫ · Có thể rút 250.000 ₫ (minh họa)".
- `Select Field` State (Default, Open, Disabled, Error); `Textarea` State (Default, Focus, Error) có đếm ký tự; `Checkbox` Checked(No/Yes) × State(Default, Focus, Disabled); `Radio` Selected(No/Yes) × State; `Toggle` Value(Off/On) × State(Default, Disabled).
- `OTP Input` 6 ô 48×56: State (Empty, Filled, Error).
- `Search Field`: State (Default, Focus, Filled, Disabled), nút xóa.
- `Date Range Filter`: State (Default, Open) hiển thị khoảng ngày (khung chọn, không cần lịch đầy đủ).
- `Link Paste Field`: Device (Desktop, Mobile) × State (Default, Focus, Filled, Error, Loading, Success). Property `Store` (INSTANCE_SWAP icon + TEXT tên cửa hàng) và TEXT `Accepted hosts` (hướng dẫn host theo store, để v2 thêm TikTok không đổi component). Mẫu: placeholder "Dán link sản phẩm Shopee"; Error "Link này không thuộc cửa hàng được hỗ trợ. Hãy dán link từ shopee.vn, s.shopee.vn hoặc shope.ee."; nút "Tạo link hoàn tiền" là instance Button Primary (lấy từ Group / Actions, nếu chưa có thì báo, không vẽ rời).
- `Copy Field`: State (Default, Copied) cho link /go, mã khôi phục, secret TOTP.
- `Sensitive Value`: State (Masked "•••• 6789" + nút "Xem", Revealed, Disabled). Ghi chú: chỉ admin xem đầy đủ và ghi audit.
Tự kiểm: 0 hex rời, 0 layer tên mặc định, mọi instance còn liên kết.

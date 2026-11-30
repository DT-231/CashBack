=== LÔ 3c — LAYOUT + DOMAIN === Section `Group / Layout` rồi `Group / Domain`.
TRANG ĐƯỢC SỬA: `02 - Components` (id 1:3). Đã có các Section: Group / Icons (61 icon/*), Actions (Button, Icon Button, Text Link), Inputs, Feedback. Dùng INSTANCE của chúng bên trong component mới (icon, Button…); thiếu thì báo. Đặt Section mới ngay bên PHẢI Section cuối cùng (cách 160). Mỗi component set có khung tài liệu ngắn (tên, khi dùng/không dùng, tên React). Chụp ảnh kiểm theo Section. Gộp thao tác trong một use_figma khi an toàn.

LAYOUT / MARKETING:
- `Section Heading` Align (Left, Center); `Step Item` Device (Desktop, Mobile); `Stepper` Device (Desktop, Mobile) — 4 bước: Dán link Shopee → Mua qua link hoàn tiền → Đơn được xác nhận (24–48 giờ) → Rút tiền về ngân hàng. `FAQ Item` State (Collapsed, Expanded). `Footer` Device (Desktop, Mobile): mô tả, link route thật (/login, /register, /forgot-password), "Điều khoản" + "Quyền riêng tư" nhãn "đang chờ luật sư duyệt" link vô hiệu, dòng miễn trừ "CashBack không phải là Shopee hay đối tác chính thức của Shopee." không mạng xã hội/bản tin.
- `Hero Illustration`: vector TỰ DỰNG (ví, đồng xu, thẻ "Tiền hoàn về ví"), dùng variable màu, không ảnh stock, không logo Shopee.
DOMAIN (có `Store` prop INSTANCE_SWAP + TEXT và BOOLEAN `Show store` khi liên quan):
- `Store Card` State (Default, Hover): "Nhận 60% hoa hồng của đơn hàng" (số 60 là TEXT property: ghi "minh họa, đọc từ API"); tên cửa hàng ở instance, không trong component.
- `Link Card` State (Default, Just created, Copied): tên cửa hàng chip, mã `k7m2p9`, URL cashback.vn/go/k7m2p9, số lượt bấm, ngày, nút Sao chép.
- `Order Row` Device (Desktop, Mobile) × Status (5 trạng thái tiền): "Đơn ···4821 · 27/11/2026 · +24.225 ₫" + Status Badge (không tên sản phẩm, Q-30); Show store BOOLEAN.
- `Cashback Card` Tone (Available lớn nhất, Pending, Held) khớp /me/wallet; `Wallet Summary` Device (Desktop, Mobile): 3 số 250.000 / 24.225 / 100.000 ₫ + nút Rút tiền (Primary) + link "Vì sao tiền đang chờ?" — KHÔNG có "Tổng đã nhận".
- `Withdraw Request Row` (Status = Withdrawal Status), `Bank Account Card` State (Usable, Cooling "Chờ 48 giờ", Selected, Disabled) chỉ "•••• 6789", `QR Block` (QR mẫu minh họa), `Wallet Entry Row`.
Tự kiểm: 0 hex rời; 0 layer mặc định; mọi con là instance.

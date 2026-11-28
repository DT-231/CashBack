=== LÔ 3b-2 — NAVIGATION + OVERLAYS === Section `Group / Navigation` rồi `Group / Overlays`.
TRANG ĐƯỢC SỬA: `02 - Components` (id 1:3). Đã có các Section: Group / Icons (61 icon/*), Actions (Button, Icon Button, Text Link), Inputs, Feedback. Dùng INSTANCE của chúng bên trong component mới (icon, Button…); thiếu thì báo. Đặt Section mới ngay bên PHẢI Section cuối cùng (cách 160). Mỗi component set có khung tài liệu ngắn (tên, khi dùng/không dùng, tên React). Chụp ảnh kiểm theo Section. Gộp thao tác trong một use_figma khi an toàn.

NAVIGATION:
- `Logo`: wordmark chữ "CashBack" (Variant Light/On Dark), không logo đối tác. `Navigation Item` State (Default, Hover, Active, Focus; Active = SemiBold + nền primary-subtle).
- `Header`: Device (Desktop 1440, Mobile 390) × Auth (Guest, Member). Menu theo route thật: Trang chủ, Cách nhận hoàn tiền, Link của tôi, Đơn hàng, Ví; Guest: Đăng nhập (Secondary) + Đăng ký (Primary); Member: số dư "250.000 ₫" + Avatar menu. KHÔNG có Ưu đãi/Tìm kiếm/Thông báo.
- `Mobile Menu` Auth (Guest, Member). `Tab Bar` (mobile member, cao 64 + safe area 34): Active (Links, Orders, Wallet, Withdraw) nhãn Link · Đơn · Ví · Rút; bám đáy, không vẽ thanh địa chỉ trình duyệt.
- `Sidebar` (admin, 260): MỘT component với Sidebar Item (State Default, Hover, Active, Focus; Count BOOLEAN), 9 mục: Tổng quan, Người dùng, Đơn hàng, Đơn mồ côi, Rút tiền, Cờ gian lận, Đối soát, Sức khỏe, Cookie Shopee. Active chỉnh bằng property `Active item` (VARIANT) chứ không nhân bản 9 frame.
- `Tabs` (`Tab Item` State Default, Hover, Selected; Count BOOLEAN), `Filter Chip` State (Default, Hover, Selected, Focus), `Page Header` Device (Desktop, Mobile) (tiêu đề, mô tả, hành động BOOLEAN), `Breadcrumb`, `Dropdown Menu` + `Menu Item` (State Default, Hover, Danger).
OVERLAYS:
- `Dialog`: Type (Confirm, Reason, Destructive) — Reason có Textarea bắt buộc lý do + ghi chú "Thao tác được ghi audit"; Destructive dùng Button Danger. `Confirm Dialog + Reason` là Type=Reason. `Bottom Sheet` (mobile, tay kéo, safe area), `Drawer` (phải, 480), `Tooltip`, `Scrim`.
Tự kiểm: 0 hex rời; 0 layer mặc định; mọi Button/Icon là instance.

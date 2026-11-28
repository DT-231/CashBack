=== LÔ 3b-1 — DATA DISPLAY + STATUS === Section `Group / Data display`.
TRANG ĐƯỢC SỬA: `02 - Components` (id 1:3). Đã có các Section: Group / Icons (61 icon/*), Actions (Button, Icon Button, Text Link), Inputs, Feedback. Dùng INSTANCE của chúng bên trong component mới (icon, Button…); thiếu thì báo. Đặt Section mới ngay bên PHẢI Section cuối cùng (cách 160). Mỗi component set có khung tài liệu ngắn (tên, khi dùng/không dùng, tên React). Chụp ảnh kiểm theo Section. Gộp thao tác trong một use_figma khi an toàn.

- `Status Badge` (tiền): Status (Pending "Đang chờ", Confirmed "Đã xác nhận", Available "Có thể rút", PaidOut "Đã chi trả", Cancelled "Đã hủy / trả hàng"); màu+icon+chữ (không chỉ màu); Size (Md, Sm). Prop BOOLEAN `Show date` + TEXT `Date` cho Confirmed ("Dự kiến rút 05/12" do backend trả).
- Các badge trạng thái khác cùng khung: `Withdrawal Status` (requested "Đã gửi", approved "Đã duyệt", processing "Đang chuyển", paid "Đã chi trả", rejected "Từ chối", failed "Chuyển lỗi"); `Account Status` (Active "Hoạt động", Locked "Đã khóa", Unverified "Chưa xác minh"); `Health Status` (Ok "Ổn", Warn "Cảnh báo", Down "Gián đoạn", Degraded "Chập chờn"); `Flag Status` (Open "Đang mở", Dismissed "Bỏ qua", Confirmed "Xác nhận").
- `Countdown / ETA Chip`: Variant (Soon, Later, Ready) — "Có thể rút từ 05/12".
- `Stat Card`: Tone (Default, Warning), Label/Value/Delta TEXT, Show Icon.
- `Key Value Row`: Orientation (Inline, Stacked). `Avatar`: Size (Sm, Md), chữ cái đầu email.
- `Timeline Item`: State (Done, Current, Upcoming, Cancelled) × Last (No, Yes).
- `Data Table`: dựng thật: `Table Header Cell` (Sort: None/Asc/Desc, Align), `Table Row` (Type: Default, Hover, Selected, Skeleton; hàng có 5 SLOT ô, mỗi ô INSTANCE_SWAP cho text/badge/button/amount; BOOLEAN ẩn ô thừa), `Table Footer` (Pagination). `Pagination`: State (Default, FirstPage, LastPage, Loading) kèm "Trang 2 / 5", Prev/Next.
- `Wallet Summary` KHÔNG ở đây (Lô 3c).
Tự kiểm: 0 hex rời; 0 layer mặc định.

=== LÔ 3a — COMPONENTS: ICONS · ACTIONS · INPUTS · FEEDBACK ===
TRANG ĐƯỢC SỬA: `02 - Components` (id 1:3). Bố cục trang: mỗi nhóm là một Section (figma.createSection) đặt NGANG hàng, tên `Group / Icons`, `Group / Actions`, `Group / Inputs`, `Group / Feedback` (các lô sau thêm `Data display`, `Navigation`, `Overlays`, `Layout`, `Domain` bên phải). Trong mỗi section: mỗi component set có một khung tài liệu ngắn (tên, khi dùng/không dùng, Do/Don't 1 dòng, tên React), xếp lưới có khoảng cách.
1. ICONS: 60 icon Lucide (nét 1.75, 24×24, stroke bind color/text/body hoặc để currentColor dạng variable) dạng component `icon/<tên>` trong 24px frame: link, wallet, clock, check, circle-check, chevron-down/up/left/right, menu, x, user, users, arrow-right, banknote, shopping-bag, lock, ban, hourglass, shield-check, store, inbox, help-circle, loader, plus, coins, copy, eye, eye-off, search, log-out, external-link, download, alert-circle, info, alert-triangle, file-text, layout-dashboard, key, activity, scale, flag, home, mail, refresh-cw, credit-card, receipt, qr-code, list, wifi-off, wrench, more-horizontal, landmark, timer, percent, filter, calendar, smartphone, trending-up, share-2, bell. Dùng figma.createNodeFromSvg với path Lucide chuẩn (stroke-width 1.75). Lưới 10 cột, nhãn tên dưới icon.
2. ACTIONS:
 - `Button`: Type (Primary, Secondary, Ghost, Danger) × State (Default, Hover, Pressed, Focus, Disabled, Loading) × Size (Md cao 48, Sm cao 40). Props: Label TEXT, Show Icon BOOLEAN, Icon INSTANCE_SWAP (icon/*), Icon Position (Left/Right) ở dạng BOOLEAN `Icon Right`. Radius md; chữ style Button; Primary nền color/primary chữ on-primary; Hover nền primary-text; Danger nền color/danger. Loading = spinner icon/loader + chữ "Đang xử lý". Focus = viền 2px focus-ring offset 2.
 - `Icon Button` (44×44 vùng chạm): Variant (Default, Subtle) × State(Default, Hover, Pressed, Focus, Disabled); prop Icon INSTANCE_SWAP, Label (a11y) TEXT ẩn.
 - `Text Link`: State (Default, Hover, Focus, Disabled), prop Label, Show Icon (external).
3. INPUTS (mọi input có Label TEXT, Helper TEXT, Error TEXT, State):
 - `Input Field`: State (Default, Hover, Focus, Filled, Error, Disabled). Prefix/Suffix BOOLEAN + INSTANCE_SWAP.
 - `Password Field`: Visibility (Hidden, Visible) × State (Default, Focus, Error); nút icon eye 44×44.
 - `Amount Input`: nhập số tiền VND, hậu tố "₫", hiển thị `1.250.000`; State (Default, Focus, Error, Disabled); helper "Tối thiểu 100.000 ₫ · Có thể rút 250.000 ₫" (minh họa).
 - `Select Field`: State (Default, Open, Disabled, Error). `Textarea`: State (Default, Focus, Error) có bộ đếm ký tự. `Checkbox`: Checked(No/Yes) × State(Default, Focus, Disabled). `Radio`. `Toggle`: Value(Off/On) × State(Default, Disabled).
 - `OTP Input`: 6 ô 48×56; State (Empty, Filled, Error).
 - `Search Field`: State (Default, Focus, Filled, Disabled) có nút xóa.
 - `Date Range Filter`: State (Default, Open) hiển thị khoảng ngày; ô chọn ngày chỉ khung (không lịch đầy đủ).
 - `Link Paste Field`: Device (Desktop, Mobile) × State (Default, Focus, Filled, Error, Loading, Success). Thêm prop `Store` (INSTANCE_SWAP icon + TEXT tên) và TEXT `Accepted hosts` (hướng dẫn tách theo store). Mặc định mẫu: placeholder "Dán link sản phẩm Shopee"; Error: "Link này không thuộc cửa hàng được hỗ trợ. Hãy dán link từ shopee.vn, s.shopee.vn hoặc shope.ee."; nút phụ "Tạo link hoàn tiền" là instance Button Primary (một Primary).
 - `Copy Field`: State (Default, Copied) — dùng cho link /go, mã khôi phục, secret TOTP.
 - `Sensitive Value`: State (Masked "•••• 6789" + nút "Xem", Revealed, Disabled), ghi chú: chỉ admin xem đầy đủ và ghi audit.
4. FEEDBACK:
 - `Toast`: Type (Success, Error, Info); mobile/desktop vùng. `Alert Banner`: Type (Info, Success, Warning, Error) có tiêu đề + mô tả + action tùy chọn (BOOLEAN). `Inline Banner` (sync không healthy): Variant (SyncDelayed, SyncPartial, Maintenance) — câu mẫu "Đồng bộ đơn đang chậm — tiền có thể vào ví muộn hơn bình thường.".
 - `Skeleton`: Type (Line, Card, Row, Avatar). `Spinner`: Size (Sm, Md). `Empty State`: Variant (Links, Orders, Wallet, Withdrawals, Generic) với icon, tiêu đề, mô tả, nút (BOOLEAN). `Progress/Step dots` không cần.
Cuối lô: vẽ một frame tài liệu `Doc / Components Index` ở đầu trang 02 (mục lục các nhóm, sẽ cập nhật ở lô sau).

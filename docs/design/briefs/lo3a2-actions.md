=== LÔ 3a-2 — ACTIONS === Section tên `Group / Actions`.
TRANG ĐƯỢC SỬA: `02 - Components` (id 1:3). Section `Group / Icons` (node 8:2) ĐÃ CÓ 61 component `icon/<tên>` — dùng làm instance, không vẽ lại icon. Trang là các Section đặt NGANG; đặt Section mới ngay bên PHẢI Section cuối cùng (cách 160). Trong section: mỗi component set có khung tài liệu ngắn (tên, khi dùng / không dùng, tên React) xếp lưới. Chụp ảnh kiểm THEO SECTION (và 1-2 component phức tạp), không chụp từng component nhỏ. Gộp nhiều thao tác trong một lần use_figma khi an toàn để không hết ngân sách.

- `Button`: Type (Primary, Secondary, Ghost, Danger) × State (Default, Hover, Pressed, Focus, Disabled, Loading) × Size (Md cao 48, Sm cao 40). Props: Label TEXT, Show Icon BOOLEAN, Icon INSTANCE_SWAP (icon/*), Icon Right BOOLEAN. Radius md; chữ style Button; Primary nền color/primary, chữ on-primary; Hover nền primary-text; Danger nền color/danger chữ on-primary. Loading = icon/loader + "Đang xử lý". Focus = viền 2px color/focus-ring cách 2.
- `Icon Button` 44×44: Variant (Default, Subtle) × State (Default, Hover, Pressed, Focus, Disabled); Icon INSTANCE_SWAP.
- `Text Link`: State (Default, Hover, Focus, Disabled); Label TEXT; Show Icon BOOLEAN (external-link).
Mô tả (description) trên mỗi component set. Tự kiểm: 0 hex rời, 0 layer tên mặc định.

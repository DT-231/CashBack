# DESIGN – CashBack homepage (D1 Clean & Premium)

Figma (nguồn hiện hành, v3): https://www.figma.com/design/8Dgxz00WOPIaFrkZGTKLEU (plan DT). Trang: 00 Cover · 01 Foundations · 02 Components · 03 Patterns · 04 IA · 05 Homepage · 06 Auth · 07 User App · 08 Admin · 09 System States · 10 User Flows · 11 Prototype · 12 Motion Spec · 13 Handoff · 14 Roadmap v2 · 15 Proposals. File v2 `F9j60hceMWa7Hyn0K48TEO` chỉ còn để tham khảo (không dùng làm nguồn). Quy ước frame và route: `figma-frames-v3.md`.

## Token
Màu, tương phản và lý do: xem trang 01 trong Figma và `tokens.md`. Điều chỉnh so với brief (chi tiết ở `DECISIONS.md`): Muted `#6B7385` chỉ dùng trên trắng (4,76:1; trên Soft Cloud 4,45:1); Warning `#8A4B00`/`#FFF4D6`, Error `#B42318`/`#FEECEA`; Coral chỉ ở trang Proposals.
- Font **Be Vietnam Pro** (Regular/Medium/SemiBold/Bold). Style: Display 56/68, Display Mobile 34/44, H1 40/52, H2 32/42, H2 Mobile 26/36, H3 24/34, Body Large Strong/Large 18/28, Body Medium 16/24, Body Small 14/22, Caption 12/18, Button 16/24, Number 40/52, Number Small 20/28. Line-height ≥ 1,2 để dấu tiếng Việt không bị cắt.
- Số tiền: `1.250.000 ₫` (`formatVnd`), CSS `font-variant-numeric: tabular-nums` (Figma API không bật được tính năng này).
- Spacing 4/8/12/16/20/24/32/40/48/64/80/96. Radius sm 8, md 12, lg 16, xl 24, full. Bóng: `shadow/sm` (card), `shadow/md` (dropdown, header khi cuộn). Không glow.
- Icon Lucide nét 1.75, 24px, nhập SVG, dùng instance swap.

## Lưới
Desktop 1440: 12 cột, lề 80, gutter 24 (nội dung 1280). Tablet 768: 8 cột, lề 32, gutter 24. Mobile 390: 4 cột, lề 16, gutter 16. Vùng chạm ≥ 44 (nút cao 48, mục menu cao 44).

## Component (trang 02)
Button (Primary/Secondary/Ghost × Default/Hover/Pressed/Focus/Disabled/Loading = 18) · Navigation Item (3) · Status Badge (5) · Section Heading (2) · Input Field (4) · Link Paste Field (Desktop/Mobile × Default/Focus/Error/Loading = 8) · Cashback Card (3) · Wallet Summary (2) · Store Card (2) · Step Item (2) · Stepper (2) · FAQ Item (2) · Header (Device × Auth = 4) · Mobile Menu (2) · Footer (2) · Empty State · Promotion Banner (đề xuất) · Logo (2) · Hero Illustration · 22 icon.
Mọi component dùng Auto Layout, component properties (TEXT/BOOLEAN/INSTANCE_SWAP) và biến. Quy ước tên layer tiếng Anh, nội dung tiếng Việt. Lưu ý: khi tạo instance của một variant, phải đặt lại các thuộc tính chữ (Label, Amount…) vì giá trị mặc định lấy từ variant đầu tiên.

## Responsive
- Desktop: header đầy đủ, hero 2 cột (chữ + minh họa), stepper ngang 4 cột, ví 2 cột.
- Tablet: header thu gọn (hamburger), hero 1 cột, stepper xếp dọc, footer dạng cột.
- Mobile: ô dán link và nút "Tạo link hoàn tiền" ngay màn đầu (xếp dọc, nút full-width 48), card một cột, minh họa thu 72%.
Mỗi cỡ có bản Khách và Đã đăng nhập (header, ví; bản đã đăng nhập thêm "Link bạn tạo gần đây").

## Chuyển động (đề xuất, chưa dựng prototype)
Phản hồi hành động 120 ms, hiện/ẩn khối 200 ms, đường cong ease-out `cubic-bezier(0.2, 0, 0, 1)`. Hero: đồng xu và thẻ "Tiền hoàn về ví" có thể trượt vào một lần khi tải trang, không lặp. Tôn trọng `prefers-reduced-motion`.

## Giới hạn đã biết
Hover/Pressed/Focus chỉ có ở component, chưa có prototype tương tác. Ghi chú căn cứ tài liệu nằm cạnh từng section (ngoài frame, bên phải). Chưa kiểm tra bằng công cụ đọc màn hình. Dữ liệu ví/link là ví dụ minh họa.

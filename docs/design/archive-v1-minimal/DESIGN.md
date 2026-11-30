# Hệ thiết kế Cashback

Phong cách: tối giản. Một màu nhấn. Số tiền là nhân vật chính.

## Token
| Nhóm | Token | Giá trị | Biến CSS |
|---|---|---|---|
| Nền | `color/bg/page` | `#FAF9F6` | `--color-bg-page` |
| Nền | `color/bg/surface` | `#FFFFFF` | `--color-bg-surface` |
| Nền | `color/bg/muted` | `#F2F0EB` | `--color-bg-muted` |
| Chữ | `color/text/primary` | `#1C1B19` | `--color-text-primary` |
| Chữ | `color/text/secondary` | `#5F5B54` (6,4:1 trên nền) | `--color-text-secondary` |
| Chữ | `color/text/on-accent` | `#FFFFFF` | `--color-text-on-accent` |
| Kẻ | `color/border/default` | `#E4E1DA` | `--color-border-default` |
| Kẻ | `color/border/strong` | `#8C877D` (3,4:1, dùng cho viền ô nhập) | `--color-border-strong` |
| Nhấn | `color/accent/default` | `#0F766E` (5,2:1 trên nền) | `--color-accent` |
| Nhấn | `color/accent/pressed` | `#0B5F59` | `--color-accent-pressed` |
| Nhấn | `color/accent/subtle` | `#E6F1EF` | `--color-accent-subtle` |
| Trạng thái | `color/status/warning` | `#92400E` | `--color-warning` |
| Trạng thái | `color/status/danger` | `#B91C1C` | `--color-danger` |
| Trạng thái | `color/status/danger-subtle` | `#FBEAEA` | `--color-danger-subtle` |
| Trạng thái | `color/status/warning-subtle` | `#F8EFDD` | `--color-warning-subtle` |
| Khoảng cách | `space/1..8` | 4, 8, 12, 16, 24, 32, 48, 64 | `--space-1..8` |
| Bo góc | `radius/sm` 4, `radius/md` 6 | | `--radius-sm`, `--radius-md` |

Màu "thành công" dùng chính màu nhấn (đơn giản hơn là thêm màu thứ hai). Màu cảnh báo và nguy hiểm chỉ dùng cho trạng thái, luôn kèm chữ, không dựa vào màu một mình.

## Chữ
Font: **Inter** (hỗ trợ đủ dấu tiếng Việt). Số dùng `tabular-nums`.
| Style | Cỡ / dòng | Đậm | Dùng cho |
|---|---|---|---|
| `Display/Money` | 40 / 48 | Semi Bold | Số dư chính |
| `Heading/H1` | 24 / 32 | Semi Bold | Tên màn |
| `Heading/H2` | 18 / 26 | Semi Bold | Tiêu đề khối |
| `Body/Default` | 16 / 24 | Regular | Nội dung |
| `Body/Strong` | 16 / 24 | Semi Bold | Nhấn, nút |
| `Body/Small` | 14 / 20 | Regular | Phụ, bảng admin |
| `Caption` | 12 / 16 | Medium | Nhãn, badge |
Định dạng tiền: `1.250.000 ₫` (`formatVnd`, dấu chấm ngăn nghìn). Ngày: `dd/mm/yyyy hh:mm` giờ Việt Nam (`formatDateTime`).

## Layout
- Điện thoại 375: lề 16, một cột, thanh tab dưới 56 cao, vùng chạm >= 44.
- Desktop người dùng: cột nội dung tối đa 720, căn giữa.
- Admin 1280: thanh bên 240 + nội dung, lưới 12 cột, lề 32. Bảng: hàng 48, tiêu đề 40.
- Ngăn cách bằng đường kẻ 1px và khoảng trắng; không thẻ lồng thẻ.

## Chuyển động
Chỉ phản hồi hành động. 120ms (nhấn, đổi trạng thái), 200ms (hiện/ẩn khối, toast), tối đa 400ms (chuyển màn). Một đường cong: ease-out `cubic-bezier(0.2, 0, 0, 1)`. Tôn trọng `prefers-reduced-motion`: bỏ chuyển động, giữ đổi trạng thái tức thì.

## Văn phong
Ngắn, xưng "bạn", động từ đầu câu cho nút ("Rút tiền", "Sao chép link"). Lỗi nói rõ chuyện gì và làm gì tiếp. Không dấu chấm than, không "Oops", không sáo rỗng. Ví dụ: "Chưa có đơn nào. Đơn thường hiện sau 24 đến 48 giờ kể từ khi bạn mua."

## Cấm
Bóng đổ, gradient, kính mờ, emoji, màu cam đỏ hay logo Shopee, chuyển động lặp vô hạn, parallax, confetti, animation ở admin ngoài phản hồi nút, chữ nhỏ hơn 12, vùng chạm nhỏ hơn 44 trên điện thoại, tự tính tiền ở giao diện, hiển thị số tài khoản đầy đủ.

## Icon
Lucide (nét 1.5, 20 hoặc 24), nhập dưới dạng SVG.

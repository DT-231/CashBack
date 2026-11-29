# Token Figma ↔ CSS ↔ `frontend/src/app/globals.css`

> Cập nhật 2026-11-29: token nay nằm ở file Figma v3 `8Dgxz00WOPIaFrkZGTKLEU`, trang 01 (Primitives 50 + Semantic 57; mode Dark chỉ là bản sao Light, chưa dùng). Bảng dưới vẫn đúng tên và hex.

`globals.css` hiện **chưa có token**: chỉ có màu cứng (`#08734f`, `#f4f7f5`, `#d4e0d9`…), `Arial`, bo góc 6/12 và bóng `0 2px 8px`. Cột "Biến CSS" là tên đề xuất (code syntax WEB đã đặt trong Figma). Việc chuyển `globals.css` sang token là task frontend riêng, chưa làm ở đây.

## Màu (collection Semantic, alias từ Primitives)
| Token Figma | Biến CSS | Hex | Thay cho trong globals.css |
|---|---|---|---|
| color/primary | `--color-primary` | `#3858F5` | `.button` nền `#08734f` |
| color/primary-text | `--color-primary-text` | `#2F4BE0` | `a` màu `#075e42`, `.button:hover` |
| color/primary-subtle | `--color-primary-subtle` | `#E8EDFF` | `.button.secondary` nền `#e1eee7` |
| color/secondary | `--color-secondary` | `#172C4D` | (mới) footer, khối tối |
| color/accent | `--color-accent` | `#B8F2D5` | (mới) nền hoàn tiền |
| color/accent-subtle | `--color-accent-subtle` | `#E9FAF1` | (mới) |
| color/highlight, highlight-subtle, highlight-text | `--color-highlight*` | `#FF8067` `#FFF0EB` `#C2410C` | chỉ cho Proposals |
| color/background | `--color-background` | `#F5F7FF` | `:root` nền `#f4f7f5` |
| color/surface | `--color-surface` | `#FFFFFF` | `.panel`, `.topbar` |
| color/text/heading | `--color-text-heading` | `#19233D` | `color: #172b24` |
| color/text/body | `--color-text-body` | `#586174` | |
| color/text/muted | `--color-text-muted` | `#6B7385` | chỉ trên nền trắng |
| color/text/disabled | `--color-text-disabled` | `#8992A5` | placeholder, vô hiệu |
| color/text/on-primary, on-dark, on-dark-muted, on-accent | `--color-text-on-*` | `#FFFFFF` `#FFFFFF` `#C3CCE0` `#172C4D` | `.button` chữ trắng |
| color/border, border-strong | `--color-border`, `--color-border-strong` | `#E8ECF5`, `#8992A5` | `#d4e0d9`, `#81958a` |
| color/success, success-text, success-bg | `--color-success*` | `#169B70` `#0F7A57` `#E9FAF1` | |
| color/warning-icon, -text, -bg | `--color-warning-*` | `#B7791F` `#8A4B00` `#FFF4D6` | `.sensitive-warning` |
| color/error-icon, -text, -bg | `--color-error-*` | `#D92D20` `#B42318` `#FEECEA` | `.alert` |

## Khác
| Figma | Biến CSS | Giá trị |
|---|---|---|
| space/4…96 | `--space-4`…`--space-96` | 4 8 12 16 20 24 32 40 48 64 80 96 |
| radius/sm, md, lg, xl, full | `--radius-*` | 8 12 16 24 999 |
| shadow/sm, shadow/md (effect style) | `--shadow-sm`, `--shadow-md` | `0 1px 2px #172C4D0F, 0 4px 12px #172C4D0F` · `0 8px 24px #172C4D1F` |
| Text styles | `--font-family: "Be Vietnam Pro"` + class | xem DESIGN.md (frontend chưa tải font này) |

## Section ↔ route ↔ component React
| Section homepage | Route / API | Component React hiện có / cần có |
|---|---|---|
| A Header | `/`, `/links`, `/orders`, `/wallet` · `GET /me/wallet` | chưa có (hiện `.topbar` trong layout; `AdminLayout` chỉ cho admin) → `SiteHeader`, `MobileMenu` |
| B Hero + Link Paste Field | `/` · `POST /links` | form tạo link nằm ở `/links` (`features/links`, chưa có thư mục) → `LinkPasteField` dùng lại logic đó |
| C Cửa hàng | `/` (tĩnh) | `StoreCard` (mới) |
| D Ví (đã đăng nhập) | `/wallet` · `GET /me/wallet` | `features/wallet/WalletPage.tsx` → tách `WalletSummary`, `CashbackCard`; `StatusBadge` dùng chung với `OrdersPage` |
| D Ví (khách) | `/register` | `StatusList` (tĩnh) |
| G Link gần đây | `/links` · `GET /me/links` | `RecentLinks` (mới) |
| F Cách nhận + FAQ | `#how-it-works` (tĩnh) | `Stepper`, `FaqItem` (mới) |
| I Footer | `/login`, `/register`, `/forgot-password`; trang Điều khoản/Quyền riêng tư chưa có (T-064) | `SiteFooter` (mới) |

Trạng thái tiền ↔ mã: Đang chờ = `refund_state: pending` (đơn `PENDING`); Đã xác nhận = đơn `COMPLETED` còn trong `hold_days`, `expected_release_at` do backend trả; Có thể rút = `available`; Đã chi trả = `paid_out`; Đã hủy / trả hàng = `cancelled` / `reversed`; "Đang khóa cho yêu cầu rút" = `held_vnd`.

## Component mới (v2.0) ↔ React
| Component Figma (trang 02) | Component React đề xuất | Màn dùng |
|---|---|---|
| Toast, Alert Banner | `Toast`, `Alert` (đã có `Alert` trong `components/ui`) | mọi màn |
| Password Field, Password Strength, OTP Input, Select Field, Textarea, Checkbox, Toggle | `PasswordField`, `PasswordStrength`, `OtpInput`, `SelectField`, `Textarea`, `Checkbox`, `Toggle` | Auth, Rút tiền, Admin |
| Tab Item, Filter Chip, Stat Card, Table Row, Timeline Item, Skeleton, Avatar | `Tabs`, `FilterChip`, `StatCard`, `DataTable`, `Timeline`, `Skeleton`, `Avatar` | Orders, Admin |
| Dialog, Bottom Sheet, Dropdown Menu, Menu Item | `Dialog`, `BottomSheet`, `DropdownMenu` | Admin (xác nhận + lý do), mobile |
| Tab Bar, Sidebar, Sidebar Item, Page Header | `TabBar`, `AdminSidebar`, `PageHeader` | Member mobile, Admin |
| Bank Account Card, Key Value Row, Copy Field, QR Block | `BankAccountCard`, `KeyValueRow`, `CopyField`, `QrBlock` | Rút tiền, MFA |
Biến thể nút mới: `Type=Danger` (6 trạng thái) → class `.button.danger`.

## Điểm nhấn và chiều sâu (Q-49)

| Token / component | Giá trị | Dùng cho |
|---|---|---|
| Effect style `shadow/raised` | 2 drop shadow rgba(23,44,77) 0.30 và 0.18 | Chỉ `Hero Cards` và Balance Hero (Cashback Card Available). Thẻ thường phẳng |
| `color/secondary` (navy `#172C4D`) | hero Homepage khách, nửa phải Auth, footer | Vùng tối |
| `color/accent` (mint `#B8F2D5`) | dòng 2 tiêu đề hero, chip hero, chấm thành công, tiền vào | Không dùng cho icon lợi ích |
| Balance Hero | nền `color/primary`, chữ `color/text/on-primary`, số 40 px (`Number`), ₫ 24 px `on-dark-muted`, nút trắng chữ primary | Ví, Homepage đăng nhập, Rút tiền |
| `Hero Cards` (Lg/Sm) | thẻ ví nghiêng -4° + thẻ "Vừa về ví" | Hero khách, Auth desktop |
| `Status Badge`, `Withdrawal Status` | nền nhạt + chấm 6 px; `Đã chi trả` nền `color/border` chữ `color/body` | Mọi trạng thái |

## Tương phản chữ trên nền primary / navy (lượt vá audit, tính theo công thức WCAG 2.x)
| Chữ | Nền | Tỉ lệ | Kết luận |
|---|---|---|---|
| `color/text/on-primary` `#FFFFFF` | `#3858F5` | 5,41:1 | Đạt AA |
| `color/text/on-primary-muted` **đề xuất `#EAEEFF`** | `#3858F5` | 4,68:1 | Đạt AA (chữ nhỏ), nhạt hơn on-primary |
| `color/text/on-dark-muted` `#C3CCE0` | `#172C4D` (navy hero) | 8,67:1 | Đạt, chỉ dùng trên navy |
| `color/text/on-dark-muted` `#C3CCE0` | `#3858F5` | 3,36:1 | **KHÔNG đạt** — không dùng trên Balance Hero |
| Placeholder `#8992A5` | `#FFFFFF` | 3,13:1 | Không đạt 4,5; chấp nhận vì là placeholder (hoặc làm đậm `#6B7385` = 4,76:1) |
**Lệch cần sửa trong Figma:** biến `color/text/on-primary-muted` hiện đang là `#FFFFFF` (trùng `on-primary`, Codex báo "5,41:1" là tỉ lệ của màu trắng, không phải màu muted). Đổi về `#EAEEFF` rồi kiểm lại nhãn "Có thể rút" và dòng "Tối thiểu…" ở mọi `Cashback Card` Full/Compact/Admin. Nút Disabled dưới 4,5:1 được miễn theo WCAG.


## v4 (2026-11-30) — bổ sung, không đổi token cũ
- Text style mới: `Display XL` (Be Vietnam Pro ExtraBold 96/100, −2%), `Display XL Mobile` (44/48), `Number XL` (72/76), `Logo Wordmark` (Bold 24/28, −2%).
- Vai trò màu: `color/accent` (mint `#B8F2D5`) = tiền hoàn trên nền tối; `color/success` = tiền hoàn trên nền sáng; `color/secondary` (navy) = nền hero/panel; `color/primary` = nút và liên kết.
- Nút: mọi `Button` bo `radius/full`; `Size=Sm` cao 40, chữ 16.
- Logo: mark 32×32 bo `radius/sm`, thân `color/secondary`, nắp `color/primary` cao 12, khóa `color/accent` 8×8 tại (19,18). Bản nền tối: thân `color/surface`, khóa `color/secondary`.

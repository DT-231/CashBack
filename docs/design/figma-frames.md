# Frame Figma ↔ route ↔ component React

File: https://www.figma.com/design/F9j60hceMWa7Hyn0K48TEO. Mở frame bằng `?node-id=<id đổi ":" thành "-">`. Mã frame: `[U-xx]` người dùng, `[A-xx]` admin, `[S-xx]` hệ thống. Mỗi hàng trong Figma là một màn; dòng "Căn cứ" dưới hàng ghi route, API, tài liệu.

## Trang 08 - Auth (32 khung)
| Mã | Route | Frame (Mobile trừ khi ghi) | Component React cần có |
|---|---|---|---|
| U-01 | `/login` | Mặc định `25:238` · Đang gửi `25:277` · Sai thông tin `25:312` · Bị khóa `25:357` · Chưa xác minh `25:402` · Bị giới hạn `25:456` · Desktop `41:9226`, `41:9266` | `AuthForms` (login), `TextField`, `PasswordField`, `Alert` |
| U-02 | `/register` | Mặc định `25:508` · Lỗi trường `25:544` · Email tồn tại `25:592` · Thành công `25:637` · Desktop `25:663`, `25:700` | `AuthForms` (register), `PasswordStrength` |
| U-03 | `/verify-email` | Đang xác minh `26:309` · Thành công `26:330` · Hết hạn `26:355` · Đã gửi lại `26:384` · Desktop `26:405`, `26:427` | `VerifyEmailPage`, `StateHero` |
| U-04 | `/forgot-password` | `26:460` · `26:481` · `26:501` · Desktop `26:525`, `26:547` | `ForgotPasswordPage` |
| U-05 | `/reset-password` | `26:573` · `26:616` · `26:665` · `26:714` · `26:736` · Desktop `26:757`, `26:801` | `ResetPasswordPage` |

## Trang 09 - User App (52 khung)
| Mã | Route | Frame | Component React |
|---|---|---|---|
| U-06 | `/links` | Có link `27:2` · Vừa tạo `27:159` · Không hợp lệ `27:303` · Đang tạo `27:437` · Trống `27:527` · Đang tải `27:619` · Mất mạng `27:693` · Desktop `27:779`, `27:913` | `LinkPasteField`, `LinkCard`, `Toast`, `EmptyState` |
| U-07 | `/orders` | `27:1033` `27:1192` `27:1279` `27:1365` `27:1449` `27:1527` · Desktop `27:1666`, `27:1782` | `features/orders/OrdersPage`, `StatusBadge`, `FilterChip` |
| U-08 (đề xuất) | sheet từ `/orders` | `28:1269` `28:1437` `28:1600` `28:1766` | `BottomSheet`, `Timeline` |
| U-09 | `/wallet` | `28:1922` `28:2163` `28:2288` `28:2373` · Desktop `28:2455`, `28:2660` | `features/wallet/WalletPage` → `WalletSummary`, `CashbackCard` |
| U-10 | `/withdraw` | `29:2356` `29:2506` `29:2617` `29:2728` `29:2823` `29:2953` `29:3091` `29:3163` `29:3243` `29:3325` `29:3394` `29:3512` · Desktop `29:3594`, `29:3752` | `features/withdraw/WithdrawPage`, `BankAccountCard`, `BottomSheet` |
| U-11 | `/withdraw` (form) | `30:3460` `30:3571` `30:3668` `30:3768` · Desktop `30:3892` | `SelectField`, `TextField` |
| U-12 | header, tab bar | Desktop menu tài khoản `30:3984` · Mobile menu `30:4077` · tab bar `30:4171` `30:4233` `30:4295` `30:4357` | `SiteHeader`, `TabBar`, `DropdownMenu` |

## Trang 10 - Admin (58 khung)
| Mã | Route | Frame (Desktop 1440) |
|---|---|---|
| A-01 | `/admin/mfa` | Nhập mã `31:2` · Sai `31:32` · Hết giờ `31:65` · Thiết lập `31:87` · Mã khôi phục `31:367` · Đã bật `31:424` · Mobile `31:446` |
| A-02 | `/admin` | Dữ liệu `31:476` · Cảnh báo `31:831` · Đang tải `31:1086` · 1024 `31:1227` |
| A-03 | `/admin/users` | `32:1127` `32:1486` `32:1620` `32:1756` (khóa) `32:2077` (mở khóa) |
| A-04 | `/admin/orders` | `32:2399` `32:2738` `32:2911` `32:3058` (drawer, đề xuất) |
| A-05 | `/admin/withdrawals` | Chờ duyệt `35:4310` · Đã duyệt `35:4528` · Đã chi trả `35:4710` · Từ chối/Lỗi `35:4871` · Trống `35:5054` · Tải `35:5195` · Duyệt `35:5337` · Từ chối `35:5577` · Xem số TK `35:5819` · Đã chuyển `35:6044` · Mã trùng `35:6239` · Báo lỗi `35:6434` · 1024 `35:6634` |
| A-06 | `/admin/orphans` | `36:4310` `36:4577` `36:4701` `36:4913` `36:5135` `36:5311` |
| A-07 | `/admin/fraud-flags` | `36:5512` `36:5794` `36:5954` `36:6085` `36:6220` `36:6460` |
| A-08 | `/admin/reconciliation` | `37:5871` `37:6176` `37:6436` |
| A-09 | `/admin/health` | `37:6567` `37:6779` `37:6950` |
| A-10 | `/admin/session` | `37:7104` `37:7323` `37:7474` `37:7623` `37:7772` `37:7910` `37:8060` |
Component React admin: `AdminLayout` (+ `Sidebar`), `PageHeader`, `StatCard`, `DataTable`, `Dialog` (xác nhận + lý do), `FilterChip`, `Tabs`.

## Trang 11 - System States (15 khung)
404 `38:2` `38:29` · 500 `38:57` `38:85` · Mất mạng `38:117` `38:144` `38:175` · Hết phiên `38:286` `38:308` · Bảo trì `38:334` `38:355` · Điều khoản `38:380` `38:435` · Quyền riêng tư `38:479` `38:519`.

## Trang 07 và 12
07 - User Flows: 6 sơ đồ (`41:1687`, `41:1928`, `41:2295`, `41:4974`, `41:5138`, `41:5640`). 12 - Prototype & Motion: tài liệu `41:1634`; luồng bấm được bắt đầu ở `40:620` (Luồng 1), `40:1078` (Luồng 3), `40:1587` (Luồng 5).

# Frame ↔ route (v3)

Figma: https://www.figma.com/design/8Dgxz00WOPIaFrkZGTKLEU

## 05 - Homepage (page `1:6`)
| Frame | Node | Route / trạng thái |
|---|---|---|
| [H-01] Home / Desktop 1440 / Khách | `132:1113` | `/` khách |
| [H-02] Home / Desktop 1440 / Đã đăng nhập | `132:1484` | `/` thành viên |
| [H-03] Home / Tablet 768 / Khách | `132:1849` | `/` khách, tablet |
| [H-04] Home / Tablet 768 / Đã đăng nhập | `132:2192` | `/` thành viên, tablet |
| [H-05] Home / Mobile 390 / Khách | `132:2548` | `/` khách, mobile |
| [H-06] Home / Mobile 390 / Đã đăng nhập | `133:4608` | `/` thành viên, mobile, Tab Bar 5 tab |
| [H-07] Home / Mobile 390 / Mời đăng ký sau khi dán link | `132:3199` | khách đã dán link, bottom sheet + scrim |
| [H-08…H-11] Mobile / Form / Focus · Lỗi · Đang gửi · Thành công | (Codex, Lô 5S) | trạng thái Link Paste Field |
| [H-12…H-15] Mobile / Dữ liệu / Trống · Đang tải · Lỗi · Mất mạng | (Codex, Lô 5S) | trạng thái danh sách link + ví |

Mã `H-xx` (không dùng `U-01`, vì `U-01` là `/login`), xem Q-40.

## 06 - Auth (page `1:7`)
`[U-01] Login`, `[U-02] Register`, `[U-03] Verify email`, `[U-04] Forgot password`, `[U-05] Reset password`: mỗi trạng thái 2 frame `Desktop 1440` và `Mobile 390` (40 frame). Tên frame = `[mã] màn / cỡ / trạng thái`.

## 07 - User App (page `1:8`)
`[U-06] Links`, `[U-07] Orders`, `[U-08] Order detail` (panel/sheet), `[U-09] Wallet`, `[U-10] Withdraw`, `[U-11] Add bank account` (dialog/sheet), `[NAV] Account menu`: 64 frame, 2 cỡ mỗi trạng thái.

## 08 - Admin (page `1:9`)
`[A-01]…[A-10]` Desktop 1440; A-02, A-03, A-05 có thêm Desktop 1024. Hộp thoại là frame 900 cao có scrim.

## 09 - System States (page `1:10`)
S-01 404 · S-02 500 · S-03 Offline · S-04 Hết phiên · S-05 Bảo trì · S-06 Điều khoản (bản nháp) · S-07 Quyền riêng tư (bản nháp) · S-08 Giới hạn tốc độ · S-09 Banner đồng bộ: mỗi màn Desktop và Mobile.

## 10 - User Flows / 11 - Prototype
Flow starting points trang 11: F1 `148:18399` · F2 `148:19206` · F3 `148:19869` · F4 `148:20409` · F5 `148:20601` · F6 `148:21334`.

## 14 - Roadmap v2 / 15 - Proposals
Roadmap v2: TikTok Shop, iOS 393, Android 412. Proposals (Q-28): A-11 Cài đặt, A-12 Key Muse AI, A-13 Nhật ký, A-14 Nhập CSV, U-12 Khiếu nại.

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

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

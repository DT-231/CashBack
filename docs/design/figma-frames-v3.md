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
Flow starting points trang 11 (dựng lại lần cuối 2026-11-29, v3.0): F1 `172:34904` · F2 `172:35106` · F3 `172:35196` · F4 `172:35325` · F5 `172:35386` · F6 `172:35476` · F7 `172:35556` (Trang chủ → Chi tiết link → Chi tiết đơn → Ví → Rút tiền) · F8 `172:35691` (tab Tài khoản → U-12). Trang 10 có thêm sơ đồ F7, F8. Consistency board trang 13: `172:41342`. Pattern 10 (lời nhắc) trang 03: `172:30216`.

## Frame mới (đợt đồng bộ)
Trang 07: [U-12] Account × 5 trạng thái × Desktop/Mobile (`168:36202`…`168:37259`). Trang 05: [H-16] `168:38001`, [H-17] `168:38326`, [H-18] `168:38637` (Homepage người dùng mới). Trang 03: Template 01…07. Trang 02: component `List Row` `168:20139`, `Action Item`, `Cashback Card` thêm thuộc tính `Style`.

## 14 - Roadmap v2 / 15 - Proposals
Roadmap v2: TikTok Shop, iOS 393, Android 412. Proposals (Q-28): A-11 Cài đặt, A-12 Key Muse AI, A-13 Nhật ký, A-14 Nhập CSV, U-15 Khiếu nại, U-12b Bảo mật và ngân hàng, U-13b Tổng đã nhận và biểu đồ, U-14 Chi tiết link, U-16 Thông báo (nhãn "Ưu tiên cao, sẽ làm ngay sau MVP" cho các mục có task T-072…T-076).


## Cập nhật 2026-11-30 (v4)
- Home khách: H-01 `132:1113`, H-03 `132:1849`, H-05 `132:2548`, H-07 `132:3199`, H-08…H-11 `135:12176`/`135:12317`/`135:12458`/`135:12602`. Section: `Section / Hero`, `Section / Steps #how-it-works`, `Section / Why`, `Section / Tracking`, `Section / FAQ`.
- Frame mới H-19 `289:87429`, H-20 `289:87547`. Component mới: `Logo Mark` `246:77321`, `Money Track` `289:85476`, `Logo` `51:3081`, `Cashback Card` `66:8556`, `Wallet Summary` `66:8615`, `Link Paste Field` `19:911`, `Button` `14:812`.
- Prototype trang 11: 46 frame mới `303:*` (bản cũ `172:*`, `238:*`, `239:*`, `240:*` đã xóa).

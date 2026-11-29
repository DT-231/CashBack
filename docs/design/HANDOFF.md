# HANDOFF v3.0 — chốt thiết kế MVP (2026-11-29)

**Trạng thái: SẴN SÀNG CHỐT.** Việc còn lại của PO: lưu Version history `v3.0 – chốt thiết kế MVP` trong Figma (API chưa hỗ trợ đặt tên).

Figma: file `8Dgxz00WOPIaFrkZGTKLEU` ("CashBack – Product Design v3"). Nguồn chuẩn khác: `DECISIONS.md` (Q-xx), `tokens.md`, `screen-inventory.md`, `figma-frames-v3.md`, `lessons-v2.md`. MVP chỉ Shopee + web; TikTok/app chỉ ở trang 14 (v2).

## 1. Frame theo route
| Route | Màn | Frame Figma (trang) | Ghi chú |
|---|---|---|---|
| `/` khách | H-01 desktop, H-03 tablet, H-05 mobile, H-07 mời đăng ký, H-08…H-15 trạng thái | 05 Homepage | hero navy + `Hero Cards`; ví xem trước = `Cashback Card Style=Illustrative` |
| `/` đã đăng nhập | H-02 desktop, H-04 tablet, H-06 mobile, H-16…H-18 người dùng mới | 05 Homepage | dải chào "Chào mừng quay lại" + ô dán link, Balance Hero, lời nhắc (Q-51), khối "Tổng quan của bạn" (U-13) |
| `/login` `/register` `/verify-email` `/forgot-password` `/reset-password` | U-01…U-05 | 06 Auth (40 frame) | desktop chia đôi, nửa phải navy |
| `/links` | U-06 | 07 User App | `List Row`; thẻ "Vừa tạo link" giữ dạng thẻ |
| `/orders` | U-07 (U-08 chi tiết đơn là đề xuất sheet) | 07 User App | `List Row` |
| `/wallet` | U-09 | 07 User App | Balance Hero Full, 2 khối phụ, lịch sử `List Row` |
| `/withdraw` | U-10, U-11 | 07 User App | 2 cột, Balance Hero Compact ngoài thẻ form |
| `/account` (route chưa có) | U-12 (10 frame) | 07 User App | tab Tài khoản mobile và menu avatar mở trang này |
| `/admin/*` | A-01…A-10 | 08 Admin | desktop 1440; 1024 cho 2 màn |
| hệ thống | S-01…S-09 | 09 System States | |
Luồng prototype: trang 11 (F1…F8), sơ đồ trang 10. Consistency board: trang 13. Mẫu trang: trang 03 (Template 01…07, Pattern 10 lời nhắc).

## 2. Component Figma ↔ React (đề xuất)
| Figma (trang 02) | React | Ghi chú |
|---|---|---|
| `Cashback Card` (`Style` Full/Compact/Illustrative/Admin) | `BalanceHero` | Full có nút Rút tiền; Compact đầu form rút; Illustrative = nền trắng, nhãn "Ví dụ minh họa" |
| `Wallet Summary` | `WalletSummary` | thuộc tính `Balance hero` (instance swap) |
| `List Row` (Desktop/Mobile × Default/Hover) | `ListRow` | desktop: số tiền + badge cùng hàng; mobile: 2 tầng; cả dòng bấm được |
| `Status Badge`, `Withdrawal Status`, `Account Status`, `Flag Status`, `Health Status` | `StatusBadge` | nền nhạt + chấm 6 px |
| `Action Item` | `ActionItem` (Admin Tổng quan) | bấm được, có hover |
| `Hero Cards` | `HeroCards` | chỉ hero khách và Auth |
| `Header`, `Tab Bar`, `Sidebar`, `Page Header`, `Section Heading` | `SiteHeader`, `TabBar`, `AdminSidebar`, `PageHeader`, `SectionHeading` | `Show avatar` điều khiển cả avatar và mũi tên |
| `Link Paste Field` | `LinkPasteField` | `Show store=false` ở MVP, giữ để v2 bật |
| `Button` Type Primary / Secondary / Ghost / Danger | `.button`, `.button.secondary`, `.button.ghost`, `.button.danger` | 3 kiểu dùng chính: Primary, Secondary (Hủy, Đóng), Ghost = nút Text |
| `Alert Banner`, `Inline Banner`, `Toast`, `Dialog`, `Bottom Sheet`, `Stat Card`, `Key Value Row`, `Bank Account Card`, `Table`… | xem bảng cuối `tokens.md` | |

## 3. Token Figma ↔ biến CSS
Xem `tokens.md` (màu semantic, space, radius, shadow). Thêm: `shadow/raised` = `0 …` hai lớp rgba(23,44,77) 0.30 và 0.18, chỉ cho Hero Cards, Balance Hero (và dialog, bottom sheet). Quy tắc thẻ: trắng, viền 1px `--color-border`, không bóng, bo 16 (`--radius-lg`), phần tử con bo 8 (`--radius-sm`). Số tiền dùng `font-variant-numeric: tabular-nums` (Figma không đặt được).

## 4. Q-xx dev cần biết
Q-42 màu badge (Đã chi trả xám nhạt) · Q-43 tab bar 5 tab, không có route `/account` trước đây · Q-44 "Đang chờ chi trả" + "Yêu cầu rút #NN" · Q-46 dialog admin không có OTP từng lần, chỉ phiên TOTP · Q-47 bộ tên trạng thái rút · Q-48 dòng ví, tài khoản nhận chỉ hiện 4 số cuối · Q-49 điểm nhấn và chiều sâu · Q-50 đối chiếu backend (cái gì MVP, cái gì Proposals) · Q-51 lời nhắc theo ngữ cảnh, ưu tiên 1→4 · Q-52 chuẩn hóa component/nút/thẻ · Q-53 dữ liệu mẫu bổ sung. Chữ bắt buộc: "60% hoa hồng của đơn hàng", không "hoàn 60%".

## 5. Proposals (trang 15) và task backend
| Mục | Frame | Cần backend |
|---|---|---|
| Bảo mật và ngân hàng (U-12b) | "[Đề xuất U-12b]" | T-072 đổi mật khẩu, T-073 đăng xuất mọi thiết bị, T-075 đặt mặc định/xóa tài khoản ngân hàng |
| Tổng đã nhận và biểu đồ (U-13b) | "[Đề xuất U-13b]" | T-076 tổng đã nhận từ sổ cái; API tiền hoàn theo tháng (chưa có task) |
| Chi tiết link (U-14) | "[Đề xuất U-14]" | API chi tiết link (chưa có task) |
| Khiếu nại đơn (U-15) | "[Đề xuất U-15]" | T-062 |
| Thông báo (U-16) | "[Đề xuất U-16]" | bảng và API thông báo (chưa có task); header MVP không có chuông |
| Cờ `email_verified` | trạng thái "Chưa xác minh email" của U-12 | T-074 |
| Admin A-11…A-14 | "[Đề xuất A-xx]" | xem Q-28 |
Các mục T-072…T-076 ghi nhãn "Ưu tiên cao, sẽ làm ngay sau MVP". Chi tiết tiêu chí chấp nhận: `docs/12-backlog.md` (E11).

## 6. Việc dev phải làm / lưu ý
- Frontend chưa tải font Be Vietnam Pro; chưa có route `/account`; `GET /me` chưa trả `email_verified`.
- Không dùng số liệu mà backend không tính (UI không tự cộng tiền).
- Lỗi đã biết khi dựng: xem `lessons-v2.md` mục 6 (avatar header, instance lồng).

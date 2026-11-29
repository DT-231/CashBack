# HANDOFF v3.0 — chốt thiết kế MVP (2026-11-29)

**Trạng thái: chốt có điều kiện sau lượt vá AUDIT FINAL v3 (2026-11-29)** — xem mục 7 (checklist sẵn sàng code, ghi trung thực mục nào chưa xong). Việc của PO: lưu Version history `v3.0 – chốt thiết kế MVP` trong Figma (API chưa hỗ trợ đặt tên); chọn kênh hỗ trợ; duyệt xóa frame prototype cũ.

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

## 7. Sau lượt vá AUDIT FINAL v3 (2026-11-29)
**Frame mới/đổi:** `Header Device=Tablet` (Member/Guest, Q-54) · H-06b "Link được giữ lại" (`227:14316`) · U-08 Chi tiết đơn MVP (sheet mobile / panel desktop, Q-55; chỉ trạng thái, ngày đặt, giữ đến, số tiền) · U-17 "Vì sao tiền đang chờ?" (sheet/dialog, stepper 3 bước) · A-05 bảng đủ cột (Ngày gửi, Ngân hàng), hành động theo trạng thái (Q-59), Xuất CSV, tìm kiếm trên dòng đã tải, Xem thêm, dialog Báo lỗi / Xem số TK (đã hiện, đã ẩn lại) / Xem mã giao dịch · Sidebar admin có khối phiên 2FA + Đăng xuất · System States có bản Thành viên · Footer có mục "Hỗ trợ" = `[Kênh hỗ trợ – PO điền]` (Q-57).
**Ảnh tham chiếu:** `docs/design/reference/` (214 PNG trang 05–09, bảng tra `INDEX.md`).
**Việc dev lưu ý (mục 21 audit):**
- Nút chỉ có icon (đóng sheet H-07, chevron dòng, copy…) cần `aria-label` và vùng bấm tối thiểu 44 px (`layout/touch-min`). Trong Figma `aria-label="Đóng"` của H-07 mới chỉ ghi ở tên layer, chưa chắc ở description (xem mục chưa xong).
- Placeholder `#8992A5` trên trắng = 3,13:1, KHÔNG đạt 4,5:1; chấp nhận vì là placeholder, hoặc làm đậm `#6B7385` (4,76:1). PO chọn khi dựng.
- `color/text/on-primary-muted` = `#EAEEFF` (4,68:1 trên `#3858F5`); `on-dark-muted` `#C3CCE0` chỉ dùng trên navy `#172C4D` (8,67:1), không dùng trên Balance Hero. Chữ Disabled dưới 4,5:1 là chấp nhận được.
- Ví/Homepage: khối "Đang chờ chi trả" có dòng "Đã trừ khỏi số dư có thể rút"; giá trị số và ký hiệu ₫ trong `Wallet Summary` tách riêng, giữ cách đặt này.
- "Tổng quan của bạn": chỉ số đúng tuyệt đối; `/me/links` không có tổng nên nhãn "Trong N link gần nhất" (Q-56), chờ T-077.
- Header 768: dùng `Device=Tablet`, không dùng Tab Bar.
**Checklist sẵn sàng code (trung thực):**
| Mục | Trạng thái |
|---|---|
| Homepage khách/thành viên 1440, 768, 390 + trạng thái (H-01…H-18, H-06b) | Sẵn sàng |
| Auth U-01…U-05 | Sẵn sàng |
| Links, Orders (U-06, U-07), Wallet, Withdraw, Add bank (U-09…U-11), Account U-12 | Sẵn sàng (U-12: `email_verified` chờ T-074) |
| U-08 Chi tiết đơn MVP, U-17 | Sẵn sàng |
| Admin A-01…A-10 | Sẵn sàng (A-05: tìm kiếm chỉ lọc dòng đã tải; tìm phía server → Proposals) |
| System States S-01…S-09 (+ bản Thành viên cho S-01…S-03) | Sẵn sàng |
| Token màu/khoảng cách/radius | Sẵn sàng; còn 13 biến FLOAT Semantic trùng Primitives (đã xóa 10/23, cả hai chỗ dùng được; không ảnh hưởng dựng) |
| Prototype trang 11 | **Chưa sạch:** còn 3 frame cũ không lối vào (U-14 `172:35589`, U-08 cũ `172:35153`, `239:75863`), chờ PO duyệt xóa; chưa thử overlay trong Presentation view |
| Quét Tầng 1 (fill rời, chữ không style, tràn…) toàn bộ 00–15 | **Chưa chạy lại đầy đủ** (Codex hết credit giữa pa5); chỉ có số liệu từng lô |

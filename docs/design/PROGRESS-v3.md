# PROGRESS v3 – CashBack – Product Design v3

**Figma:** https://www.figma.com/design/8Dgxz00WOPIaFrkZGTKLEU · fileKey `8Dgxz00WOPIaFrkZGTKLEU` · plan DT (`team::1510926121295308364`, seat Full)
File cũ `F9j60hceMWa7Hyn0K48TEO`: **chỉ đọc**. Font Be Vietnam Pro: xác nhận có (Thin…Black, 2026-11-28).

Phiên bị ngắt: đọc file này, kiểm kê chỉ đọc theo TÊN trong file v3, làm tiếp lô đầu tiên chưa tick.

## Lô
- [x] Lô 0: preflight + `lessons-v2.md`
- [x] Lô 1: báo cáo, PO duyệt (2026-11-28)
- [x] Lô 2: file + 17 trang + Foundations (11 section, 107 variables, 16 text style, 2 effect, 4 grid; 1 vòng; audit: 365 node, 0 fill rời, 0 layer mặc định, 172/172 chữ có style)
- [x] Lô 3a Components (Icons 61 · Actions · Inputs · Feedback): 23 component set; audit 0 fill rời, 0 layer mặc định, 0 chữ không style, 227 instance liên kết; 4 lượt Codex (3 lượt đầu dừng sớm vì brief quá lớn/thứ tự phụ thuộc sai, lượt resume hoàn tất)
- [x] Lô 3b-1 Data display · 3b-2 Navigation/Overlays · 3c Layout/Domain: trang 02 có 77 component set, 0 mô tả thiếu, 3613 instance, 0 detached; vòng sửa 1 (gán style cho 205 chữ, bind 60 fill trắng vào color/surface)
- [x] Lô 4 Patterns (trang 03, 9 frame) + IA (trang 04, 3 frame): 0 hex rời, 0 layer mặc định, 163 instance liên kết
- [x] Lô 5 Homepage (Claude tự dựng; PO duyệt có điều kiện 2026-11-29, đã xử lý 10 điểm): [H-01…H-07] + 8 trạng thái Codex [H-08…H-15] (H-14 Claude hoàn thiện, Q-45)
- [x] Lô 6 Auth: 40 frame (U-01 6 · U-02 4 · U-03 3 · U-04 2 · U-05 5 trạng thái × Desktop/Mobile), builder lưu ở `99 - Scratch`
- [x] Lô 7 User App: 64 frame (U-06 Links 6 · U-07 Đơn 5 · U-08 Chi tiết đơn 4 · U-09 Ví 5 · U-10 Rút tiền 7 · U-11 Thêm TK 4 · NAV menu tài khoản 1, × 2 cỡ); 0 fill rời, 0 layer mặc định, 1927 instance liên kết
- [x] Lô 8 Admin: 41 frame (A-01 3 · A-02 6 gồm 1024 · A-03 6 · A-04 2 · A-05 10 · A-06 3 · A-07 2 · A-08 2 · A-09 3 · A-10 4); 1024 cho A-02, A-03, A-05 (Q-33)
- [x] Lô 9 System States: 18 frame (S-01…S-09 × Desktop/Mobile)
- [x] Lô 10 User Flows: 6 sơ đồ F1…F6, mỗi bước là siêu liên kết tới frame thật
- [x] Lô 11 Prototype + Motion: 38 node trang 11, 6 Flow starting point, 31 reaction (Dissolve 200 ms ease-out); Motion Spec trang 12
- [x] Lô 12 Roadmap v2: 4 frame (TikTok Shop desktop/mobile, app iOS 393, Android 412) + nút Tải ứng dụng, nhãn "v2 – CHƯA TRIỂN KHAI"
- [x] Lô 13 Handoff, Proposals (A-11…A-14, U-12), Cover, dọn `99 - Scratch`; audit cả file
- [ ] 4 Patterns + IA · [ ] 5 Homepage · [ ] 6 Auth · [ ] 7a/b/c User App
- [ ] 8 Admin · [ ] 9 System States · [ ] 10 User Flows · [ ] 11 Prototype + Motion · [ ] 12a/b Roadmap v2 · [ ] 13 Handoff/Proposals/Cover

## Trang (node id)
00 `0:1` · 01 `1:2` · 02 `1:3` · 03 `1:4` · 04 `1:5` · 05 `1:6` · 06 `1:7` · 07 `1:8` · 08 `1:9` · 09 `1:10` · 10 `1:11` · 11 `1:12` · 12 `1:13` · 13 `1:14` · 14 `1:15` · 15 `1:16` · 99 `1:17`

## Dữ liệu mẫu duy nhất (Q-19) – mọi màn phải dùng đúng bảng này
| Mục | Giá trị |
|---|---|
| Người dùng | `user01@example.com` |
| Ví | Có thể rút **250.000 ₫** · Chờ xác nhận **24.225 ₫** · Đang khóa **100.000 ₫** (khớp yêu cầu rút #18) |
| Mã link | `k7m2p9` → `cashback.vn/go/k7m2p9` (domain là mẫu) |
| Đơn | `order_ref` chỉ 4 ký tự cuối, ví dụ `···4821`; không có tên sản phẩm (Q-30) |
| Tài khoản NH | `•••• 6789`, tên TK in hoa không dấu |
| Số cấu hình | 60% · 7 ngày · 100.000 ₫ · 48 giờ: ghi chú "dữ liệu minh họa, UI đọc từ API" |

## Chất lượng đo được (cập nhật mỗi lô)
| Lô | Frame | Hex rời | Detached | Layer tên mặc định | Vòng sửa |
|---|---|---|---|---|---|
| 2 | 11 section | 0 | 0 | 0 | 1 |
| 3a | 5 section, 23 set | 0 | 0 | 0 | 4 lượt |
| 4 | 12 frame | 0 | 0 | 0 | 0 |
| 5 | 15 frame | 0 | 0 | 0 | 0 |
| 3b/3c | 10 section, 77 set | 0 | 0 | 0 | 1 |
| 6 Auth | 40 frame | 0 | 0 | 0 | 2 |
| 7 User App | 64 frame | 0 | 0 | 0 | 3 |
| 8 Admin | 41 frame | 0 | 0 | 0 | 2 |
| 9–15 | 18+6+38+1+5+1+6 | 0 | 0 | 0 | 1 |

## Chấm thẩm mỹ tổng thể (bắt buộc từ 2026-11-29)
Mỗi lô màn hình: đặt ảnh full-page cạnh mốc v2 (`F9j60hceMWa7Hyn0K48TEO`) và chấm từng section: phân tầng nền, lưới 1440/768/390, phân cấp chữ, minh họa, footer. v3 phải tốt hơn v2 ở mọi section; không chỉ đếm lỗi kỹ thuật. Lỗi bố cục (cắt section, trống mảng lớn, tràn chữ, nút sai loại) là P0.

## Chưa làm / giới hạn
- - Trang 02: sau khi sửa component (Footer, Stepper, Hero, Wallet…), các set bị xếp lại lưới nhưng chưa dàn lại layout tài liệu của từng Section (việc dọn ở Lô 13).
- Mode Dark của collection Semantic chỉ là bản sao Light (Figma tự sao khi tạo mode); tài liệu đã cảnh báo, chưa trong phạm vi.
- Một số khoảng cách trong layer tài liệu trang 01 là số trực tiếp, chưa bind variable (chỉ ảnh hưởng frame tài liệu).

## Audit toàn file (2026-11-29, sau khi sửa)
Hex rời 0 · instance bị detach 0 · layer tên mặc định 0 · chữ không có text style 0 · khoảng 9.957 instance liên kết, khoảng 43.000 node. Trang 02: các Section đã dàn lại không chồng nhau.

## Việc PO cần cập nhật (không sửa trong lượt này)
- `docs/01-tong-quan.md`: ghi TikTok Shop và app là v2 (Q-27); tab Rút ở mobile bỏ, thay Tài khoản (Q-43); nhãn "Đang khóa" thành "Đang chờ chi trả" (Q-44).
- Q-25: `backend/app/modules/links/service.py` chỉ nhận `shopee.vn`/`www.shopee.vn`; nếu muốn nhận `s.shopee.vn` hoặc `shope.ee` phải sửa mã, không phải thiết kế.

## Giới hạn thêm
- Script dựng trang (builder) lưu tạm ở `99 - Scratch` đã bị xóa khi dọn; muốn sinh lại hàng loạt phải viết lại.
- Prototype chỉ bấm được nhánh chính; nhánh lỗi và nhập liệu không bấm được (Q-23).
- Chưa kiểm tra bằng trình đọc màn hình; chưa chạy kiểm tra tương phản tự động cho mọi frame.
- Mode Dark của Semantic chỉ là bản sao Light.
- Prototype trang 11 là bản sao frame: sửa frame gốc ở trang 05–09 thì phải nhân bản lại.

## Sửa theo review luồng tiền (2026-11-29)
P0-1 A-05 (dialog đủ thông tin, trạng thái admin, 10 frame gồm 1024) · P0-2 dòng lịch sử rút mobile sửa ở `Withdraw Request Row` · P0-3 Ví: tiền ra màu thường + badge · P1-4 header mobile bỏ ba gạch · P1-5 Q-47 · P1-6 thẻ tài khoản. Q-46…Q-48. Đã xem ảnh 34 frame U-09, U-10, A-05.

## Điểm nhấn và chiều sâu (2026-11-29)
Hero navy + `Hero Cards` (14 frame Homepage), Balance Hero ở `Cashback Card`, `shadow/raised`, Auth desktop chia đôi (20 frame), A-02 thẻ Việc cần xử lý (4 frame, chưa làm bản Đang tải). Q-49. Refero MCP hết hạn gói nên không tra cứu được; làm theo brief của PO.

## Đợt đồng bộ và cá nhân hóa (2026-11-29)
- Đã lưu brief `docs/design/briefs/round-consistency-personalization.md`.
- Đã làm trước đó (Figma): hero đăng nhập thu gọn, Wallet Summary bỏ thẻ bao, Hero Cards phóng 1.2, ví minh họa khách, `Show store=false`, badge nền nhạt + chấm 6px, avatar header desktop, header Auth, A-02 Đang tải. Q-42, Q-49 cập nhật.
- Phần B: đã đối chiếu backend, ghi Q-50. Chưa vẽ Figma.
- Phần A (A1–A5, A7–A10) và Phần C chưa làm trong Figma.
- A2 xong: `Cashback Card` thêm thuộc tính `Style` = Full | Compact | Illustrative | Admin (Balance Hero dùng chung). Rút tiền (22 frame) dùng Compact; Homepage khách (7 frame) dùng Illustrative. Admin chưa có chỗ dùng.
- A3 xong: component `List Row` (Desktop/Mobile × Default/Hover; số tiền + badge cùng hàng ở desktop, 2 tầng ở mobile). Thay Order Row / Wallet Entry Row / Withdraw Request Row ở trang 07 (168 dòng) và lưới Link của tôi (8 frame). Prototype trang 11 chưa cập nhật (làm ở Phần C).
- A5 xong: thẻ trang 05–09 bo 16, không bóng, viền 1px (176 frame); Stat Card thêm viền; Input và Button bo 8. Dialog, Bottom Sheet, Drawer, Account menu giữ bóng. Rút tiền vẫn có Balance Hero lồng trong thẻ form, xử lý ở A7.
- A1 một phần: 7 mẫu trang (Template 01…07) trên trang 03; mới chuẩn hóa Rút tiền (2 cột cân chiều cao, Balance Hero Gọn ngoài thẻ), Link/Đơn (List Row), Homepage đã đăng nhập (dải chào). Chưa soát hết mọi màn theo mẫu.
- A4: header desktop thành viên có avatar + mũi tên; mobile có tab bar ẩn ba gạch và mũi tên (66 instance). A6: badge là component nên đồng bộ; chưa mở từng màn Admin để xem lại.
- A7, A8 (mục bấm được + hover `Action Item`), A9 (95 nút phụ chuyển Ghost), A10 một phần (tiêu đề trang 32 px; CHƯA làm icon tròn cạnh tiêu đề section và chữ số tabular).
- Phần B: U-12 Tài khoản (10 frame), U-13 (khối Tổng quan + H-16…H-18 người dùng mới), lời nhắc Q-51 trên Ví và Homepage; Proposals: U-12b, U-13b, U-14, U-16 (nhãn ưu tiên cao). Backlog T-072…T-076.
- Phần C: prototype trang 11 dựng lại từ frame mới (32 frame, F7, F8), User Flows trang 10 thêm F7, F8, Consistency board trang 13 (`169:38430`), quét chữ/tràn xong.

## Vòng chốt v3.0 (2026-11-29)
- U-12: bank list dùng `List Row`, email `user01@example.com`, icon `log-out`/`plus`, cân đáy 2 cột; Account/Flag/Health Status dùng chấm 6 px.
- `Show store=false` ở mọi `Link Paste Field` (17 chỗ còn lại). Homepage thành viên desktop/tablet gộp "Cách hoạt động" (H-02, H-04, H-16, H-17).
- P0 Illustrative: sửa bằng thuộc tính INSTANCE_SWAP `Balance hero` trên `Wallet Summary`. Avatar header: nguyên nhân gốc ghi ở `lessons-v2.md` mục 6.
- Section Heading có icon tròn `primary-subtle` 32 px (bật ở Homepage thành viên). Pattern 10 (4 lời nhắc). Quét chữ/tràn: sạch.
- Prototype trang 11 dựng lại (39 frame, F1–F8), Consistency board dựng lại. `HANDOFF.md` đã viết.
- Version history `v3.0 – chốt thiết kế MVP`: Figma API chưa hỗ trợ đặt tên; cần PO bấm tay.

## Rà soát cuối (2026-11-29) — SẴN SÀNG CHỐT v3.0
- Sửa đúng lỗi thấy trên ảnh: icon trong `Section Heading` căn giữa vòng tròn 32 px (component gốc); `Cashback Card Style=Illustrative` căn giữa nội dung theo chiều dọc (H-03 tablet khách bị trống phía trên); bỏ khối "Link gần đây" ở H-16…H-18 (người dùng mới chưa có link); `Page Header` cho U-13b; nền `Action Item` mặc định trong suốt; mở rộng khung `List Row`, `Action Item` để xem được mọi variant.
- Đã xem ảnh đầy đủ: H-03, H-04, H-06, H-16, Đăng nhập, Hero Cards tablet/mobile, hover `List Row` (desktop, mobile) và `Action Item`. Không phát hiện lỗi khác.
- Admin (38 frame có sidebar: padding 48/32, gap 24, có Page Header) và Proposals (A-11…A-14 khớp mẫu Admin; U-12b, U-13b, U-14 khớp mẫu App; U-15 là form một cột giữa trang có chủ đích): đạt mẫu trang.
- Còn lại cho PO: lưu Version history `v3.0 – chốt thiết kế MVP` bằng tay (Figma API chưa hỗ trợ).

## Vá theo AUDIT FINAL v3 (2026-11-29) — brief `briefs/patch-audit-final.md`
Codex làm Figma theo lô `pa1…pa5` (`briefs/pa-run.sh`), Claude giao việc + nghiệm thu bằng ảnh.
- **Mục 1 (tablet) xong:** `Header Device=Tablet` (Member `187:13128`, Guest `187:13152`) áp H-03, H-04, H-17; xem ảnh H-04 sau sửa: menu "Trang chủ" active. Bản sao trang 11 dựng lại ở pa4. Q-54.
- **Tài liệu:** Q-54…Q-59, T-077 (backlog) đã ghi.
- **pa1 (A-05, A-02, Sidebar admin) — Codex xong, Claude đã xem ảnh 146:8658 / 146:8890 / 190:15135:** đạt cấu trúc (cột Ngày gửi/Ngân hàng, hành động theo trạng thái, Xuất CSV, tìm kiếm, Xem thêm, dialog Báo lỗi / Xem số TK đã hiện/ẩn, A-02 khớp 1 yêu cầu 100.000 ₫). Lỗi thấy trên ảnh → lô `pa1b-fix` (nền trắng ở chữ trợ giúp, hành động xếp dọc ở 1440, sát mép ở 1024, "Đăng xuất" lệch ở sidebar).
- Đang chạy: pa2 (mục 4–8, 10, 14–17) → pa1b → pa3 (9, 11, 18, 20) → pa4 (12, 13) → pa5 (quét Tầng 1 + ảnh).

### Cập nhật cuối lượt vá (2026-11-29)
- Kết nối đổi sang **Figwright** (Figma MCP chính thức hết hạn mức gói Education); Codex làm Figma qua Figwright theo lô pa2b, pa4, pa4b, pa4c, pa5. Codex hết credit giữa pa5 → Claude tự đọc/xuất ảnh.
- **Xong và đã xem ảnh/dữ liệu thật:** mục 1, 2 (A-05 đủ), 3, 4, 5, 6 (token `#EAEEFF` đã kiểm giá trị thật), 7, 8, 9, 10, 11, 14, 15, 16, 17, 19, 20; 12 một phần; 13 một phần.
- Xuất 214 PNG vào `docs/design/reference/` (+ `INDEX.md`).
- **Chưa làm / dở:** xem `HANDOFF.md` mục 7 và báo cáo cuối.

## Design System v4 và logo (2026-11-29)
- Claude dựng trang `16 - Design System v4` (id `250:29`): 5 quy tắc, bảng vai trò màu, 3 text style mới, `Button Pill` (`252:37`), `Money Track` (`252:82`), hero mẫu (`252:87`), nên/không nên. Không thêm biến; các trang v3 không đổi. PO chốt hệ thống và giữ tên CashBack (Q-60, Q-62).
- Logo chốt hướng "ví rút gọn" (Q-61). Giao Codex dựng trên Figma: `briefs/pb1-logo.md`. Claude nghiệm thu bằng ảnh.
- Còn lại: hero mobile v4; áp v4 vào Home/Ví/Admin (chưa làm); xuất SVG logo vào `frontend/public/brand/` (task riêng sau khi logo được duyệt).
- **pb1 logo xong (2026-11-30), Claude đã nghiệm thu bằng ảnh và dữ liệu thật:** `Logo Mark` `246:77321`, `Logo` `51:3081`, Spec `246:84125` (trang 16), Cover `246:84116`. Header 72 px không đổi; Footer dùng bản On Dark. Codex làm 2 lượt resume (~240k token mỗi lượt); lượt 1 dừng sớm vì xung đột phạm vi (11 logo vẽ rời trong `Footer`), đã cho phép sửa. Còn lại: Spec trình bày chưa gọn (nhãn lạc, sơ đồ vùng an toàn nhỏ); 23 layer cũ đang ẩn chờ PO duyệt để xóa; xuất SVG vào `frontend/public/brand/`.
- **pb2a Home khách v4 xong (2026-11-30), Claude nghiệm thu bằng ảnh:** H-01 `132:1113`, H-03 `132:1849`, H-05 `132:2548`, H-07–H-15; việc 0 đã dọn 23 layer logo cũ và bind chữ Logo On Dark (kiểm bằng dữ liệu: 0 layer ẩn còn lại; `Logo` 12 variant, `Footer` 11 instance Logo hiển thị). U-06 `142:3555` và H-02 `132:1484` không vỡ. Còn lại: Q-65 (4 sửa nhỏ) gộp vào lô pb2b (Ví/Admin). SVG logo đã ghi vào `frontend/public/brand/`.
- **pb2b component nền tảng xong (2026-11-30), Claude nghiệm thu bằng ảnh Figwright:** `Button` `14:812` (120 variant pill), `Link Paste Field` `19:911` (khối pill), `Money Track` `289:85476` (trang 02), `Text Link` `10:88` (Theme On Dark). 1 lượt resume, 19 lệnh ghi. Còn: 4 layer cột ẩn trong Money Track (dọn ở pb2c); hero chưa dùng Text Link On Dark.
- **pb2c (brief lớn) không xong sau 4 lượt; Claude chia lại (lỗi brief: liệt kê nhầm H-12…H-15 là frame khách).** pb2c1 xong (2026-11-30, nghiệm thu ảnh Figwright): hero khách có hàng tin cậy 3 mục và Text Link On Dark ở H-01/H-03/H-05/H-07/H-08…H-11; H-12…H-15 đã thay hero khách bằng hero thành viên (sửa lỗi có từ v3; xóa `137:2663`, `137:2876`, `137:3079`, `137:3301`). Còn: H-09 hàng tin cậy mục đầu (đưa vào pb2c2); skeleton H-13 chồng số tiền và banner trùng nút Rút tiền (pb2d). Brief: `briefs/pb2c1-hero-polish.md`, `briefs/pb2c2-home-sections.md`.
- **pb2c2 Home khách sections xong (2026-11-30), nghiệm thu ảnh Figwright:** H-01 `132:1113` (3.115 px), H-03 `132:1849`, H-05 `132:2548` (4.041 px, trước ~5.050), H-08…H-11 (~4.033–4.055). Thứ tự mới Hero → Steps → Why → Tracking → FAQ → Footer; Tracking rút gọn; 4 layer ẩn của `Money Track` đã xóa; thẻ danh sách 5 trạng thái chuyển vào `Holding / Why money waits`. Còn một bản trùng (pb2c3). Brief: `briefs/pb2c3-why-waits-dialogs.md`.
- **pb2c3 xong (nghiệm thu ảnh):** `[H-19]` `289:87429` (dialog) và `[H-20]` `289:87547` (bottom sheet) "Vì sao tiền đang chờ?"; bản trùng `132:2010` đã xóa. Q-69. Brief tiếp: `briefs/pb2d1-wallet.md` (Q-70).
- **pb2d1 Ví (một phần, nghiệm thu ảnh):** đã xóa 6 banner "đủ mức rút" trùng (`168:38887`, `168:38902`, `168:37725`, `168:37822`, `168:37912`, `227:14326`); skeleton thay hẳn số tiền ở `142:12091`, `142:12162`, `137:2874`. Liên kết "Vì sao tiền đang chờ?" nằm trong instance `Wallet Summary` nên chuyển sang pb2d1b (sửa component gốc).
- **pb2d1 / pb2d1b Ví xong (nghiệm thu ảnh Figwright):** banner trùng đã bỏ, skeleton thay hẳn số tiền, liên kết "Vì sao tiền đang chờ?" nằm trong thẻ Chờ xác nhận (`Cashback Card` `66:8556` + `Wallet Summary` `66:8615`); U-09 `142:11549`/`142:11665`/`142:12091`, H-02 `132:1484`, H-06 `133:4608` đạt. Codex 2 lượt (không để lại thay đổi nào ở lượt 2, báo "thay đổi tự mất"); Claude tự sửa phần còn lại bằng Plugin API (vòng thứ 3 theo luật). Q-71.
- **pb2d2 xong (nghiệm thu ảnh Figwright):** `[U-06]` vừa tạo `142:3823`/`142:3958` (URL mới, Sao chép Primary pill), `[U-08]` 8 frame có `Money Track` (Q-73). Codex 4 lượt (1 chạy mới + 3 resume), còn thiếu badge và URL/nút chưa cùng hàng ở desktop (chấp nhận). Rút tiền/Thêm tài khoản/Menu tài khoản/Auth: đã đúng v4 qua component, không cần lô (Q-72). Tiếp: pb2e Admin.
- **pb2e1 Admin Rút tiền xong (Claude tự sửa, nghiệm thu ảnh chính thức):** 18 frame `[A-05]`: một nút Primary mỗi hàng, cột thẳng, hàng 1440 cao 72, 1024 hành động xuống dòng gọn; dialog Duyệt không vỡ. Codex 4 lượt không ghi được gì (bảng là frame dựng tay, brief giả định component; Button `Size=Sm` có sẵn 40 px). Q-74. **Bài học:** ảnh Figwright có thể cũ ngay sau khi sửa bằng công cụ khác; kiểm bằng `get_screenshot` chính thức khi cần.
- **pb2e3 Admin còn lại xong (Claude tự làm, nghiệm thu ảnh chính thức):** Users `146:7219`, Orphans `146:11152`, Fraud `146:11577`, Reconciliation: 26 nút đổi sang `Button` Sm (Q-75). Tổng quan giữ nguyên bố cục. Tiếp: kiểm tra System States và Proposals, audit patch-audit-final, Prototype, kiểm kê cuối, xuất PNG, HANDOFF.
- **Kiểm kê cuối (2026-11-30, đang dở do hết hạn mức):** quét Tầng 1 trang 05, 06, 07, 08, 09, 15, 16, 03: 0 fill rời, 0 chữ không style, 0 tên mặc định, 0 khung đè nhau (còn 4+2 đoạn mô tả hẹp 3 dòng ở tablet/component, chấp nhận). Trang 02: đã sửa 17 chữ không style (tạo text style `Logo Wordmark`, 10 nhãn Logo đổi "CashBack" → "cashback"). CHƯA quét: 00, 01, 04, 10, 12, 13, 14, 99.
- **Prototype trang 11 đồng bộ lại:** 46 frame mới nhân bản từ frame nguồn hiện tại, 45 liên kết chuyển sang, 46 bản cũ đã xóa, 16 điểm bắt đầu luồng (9 luồng + 7 màn độc lập). Còn 1 liên kết trỏ đích cũ (`staleDest`) và 2 hành động CLOSE (hợp lệ); chưa thử bấm trong Presentation view. **Bài học:** script `use_figma` lỗi sẽ hoàn tác TOÀN BỘ thay đổi của lần chạy đó (nguyên nhân các báo cáo "thay đổi tự mất" của Codex).
- **CHƯA LÀM (chế độ tự chủ mục 3–5):** quét Tầng 1 các trang còn lại; sửa 1 liên kết prototype cũ và thử bấm F1…F8; Consistency board (trang 13); chấm điểm từng trang; xuất lại PNG vào `docs/design/reference/`; cập nhật HANDOFF, tokens.md, screen-inventory.md, figma-frames-v3.md, lessons-v2.md; push nhánh `design/full-system-v3` (không merge main); SVG logo ở `frontend/public/brand/` chưa commit (luật không sửa frontend, cần PO).

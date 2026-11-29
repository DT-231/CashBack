# AUDIT FINAL v3 — CashBack Product Design v3 (CHỈ ĐỌC)

File Figma `8Dgxz00WOPIaFrkZGTKLEU`. Kiểm toán 2026-11-29. Không có lệnh sửa nào được gọi trên Figma (chỉ `get_metadata`, `get_screenshot` và `use_figma` với script chỉ đọc).

## 0. Giới hạn của lượt kiểm toán (đọc trước)
- **Tầng 1 (script)** chạy trên 8 trang (02, 03, 05, 06, 07, 08, 09, 11) + đọc riêng trang 12, 13, 15. Chưa chạy lint trang 01, 04, 14 (chỉ xem ảnh).
- **Tầng 2 (ảnh)** KHÔNG phủ hết 355 frame ở độ phân giải đầy đủ. Đã xem ảnh thật: Homepage H-01…H-07 (đủ đầu → chân trang); User App U-06, U-07, U-09, U-10, U-12 (Desktop + Mobile); Admin A-02, A-05 + 4 hộp thoại; toàn trang 06 và 09 (ảnh tổng, độ phóng nhỏ, đọc được bố cục và trạng thái nhưng không soi từng pixel); trang 10, 12, 13, 14, 15, 01, 04, 00. **Chưa xem ảnh:** H-08…H-18, U-08, U-11, NAV menu, A-01, A-03, A-04, A-06…A-10, trang 02 và 03 (chỉ có số liệu script), trang 11 (chỉ script + kiểm tra reaction).
- Tài liệu: đọc kỹ `HANDOFF`, `DECISIONS`, `tokens`, `screen-inventory`, `figma-frames-v3`, `types.ts`, `payout/schemas.py`. `docs/01,04,05`, `links/service.py`, `api-client.ts` chỉ đọc qua `grep` (đủ để xác nhận hold_days = 7, host `shopee.vn`, có `adminFail`, `adminExportCsv`). `docs/03` và `docs/08` chưa đọc.
- Điểm /10 bên dưới là đánh giá của người kiểm toán trên phần đã xem, không phải số đo.

## 1. Bảng điểm từng trang
| Trang | Frame / mục | Đã xem ảnh | Ảnh | Điểm | Trạng thái |
|---|---|---|---|---|---|
| 00 Cover | 1 | 1 | 1 | 9 | Đạt |
| 01 Foundations | ~10 thẻ | 10 | 3 | 7 | Cần sửa nhẹ (thẻ Grid đè thẻ khác) |
| 02 Components | 80 set, 1.144 variant | 0 (script) | 0 | 7,5* | Cần sửa nhẹ (chưa xem ảnh) |
| 03 Patterns | 17 | 0 (script) | 0 | 8* | Đạt tạm (chưa xem ảnh) |
| 04 IA | 3 khối | 3 | 1 | 6 | Cần sửa nhẹ (lỗi thời, đè lớp) |
| 05 Homepage | 18 | 7 | 11 | 7,5 | **Cần sửa gấp** (tablet thành viên không có điều hướng) |
| 06 Auth | 40 | 40 (ảnh tổng) | 4 | 8,5 | Đạt |
| 07 User App | 74 | 10 (đầy đủ) | 5 | 8 | Cần sửa nhẹ |
| 08 Admin | 41 | 6 | 6 | 7 | **Cần sửa gấp** (A-05) |
| 09 System States | 18 | 18 (ảnh tổng) | 2 | 8 | Cần sửa nhẹ |
| 10 User Flows | 8 | 8 | 2 | 8 | Đạt |
| 11 Prototype | 39 + 8 nhãn | 0 | 0 | 7,5 | Cần sửa nhẹ |
| 12 Motion Spec | 1 | 1 | 1 | 8,5 | Đạt |
| 13 Handoff | 2 | 2 | 1 | 6,5 | Cần sửa nhẹ (chữ cũ) |
| 14 Roadmap v2 | 4 | 4 | 1 | 8,5 | Đạt |
| 15 Proposals | 11 | 11 | 4 | 7 | Cần sửa nhẹ (đè nhau) |
(*) chỉ có số liệu script.

## 2. Kết quả Tầng 1 (số đo thật)
| Trang | Frame cấp 1 | Node | Layer tên mặc định | Chữ không style | Fill rời | Tràn khung | Chữ hẹp >2 dòng |
|---|---|---|---|---|---|---|---|
| 05 | 18 | 3.835 | 0 | 0 | 6 (`Hero title` trắng, H-02/04/06/16/17/18) | 0 | 0 |
| 06 | 40 | 2.240 | 0 | 0 | 0 | 0 | 0 |
| 07 | 74 | 7.278 | 0 | 0 | 0 | 0 | 11 (`Yêu cầu rút #18` rộng 118 px, U-10/U-11 mobile) |
| 08 | 41 | 4.992 | 0 | 0 | 0 | 0 | 0 |
| 09 | 18 | 592 | 0 | 0 | 0 | 0 | 0 |
| 02 | 13 | 16.690 | 0 | 1 (`₫` `168:10090`) | 4 | 10 | 26 (mẫu `Input Field` hẹp) |
| 03 | 17 | 655 | 0 | 0 | 0 | 0 | 1 |
| 11 | 47 | 3.988 | 0 | 2 (nhãn F7, F8) | 4 | 0 | 5 |
- Kích thước frame: Auth/User/System 390 + 1440; Admin 1440 (30) + 1024 (11); Homepage có thêm 768. Không lệch chuẩn.
- Chữ nhỏ nhất trong file: 12 px (Caption). Không có chữ < 12 px ở trang 05 và 07.
- 16 text style, 3 effect style (`shadow/sm`, `shadow/md`, `shadow/raised`) đều có thật. Biến: Primitives 50 + Semantic 57; không biến nào để `ALL_SCOPES`.
- Prototype: 33 reaction, 0 đích hỏng, 8 điểm bắt đầu F1…F8. 4 frame không có lối vào: `172:35034` (U-03 thành công), `172:35365` (U-05 thành công), `172:35519` (S-04), `172:35545` (S-02).
- Contrast (tính từ token): Balance Hero `on-dark-muted #C3CCE0` trên `primary #3858F5` = **3,36:1** (chữ 12–16 px, không đạt 4,5). Placeholder `#8992A5` trên trắng = 3,13:1. Viền thẻ `#E8ECF5` trên `#F5F7FF` = 1,11:1. Muted `#6B7385` trên nền Cloud = 4,45:1 (đã biết, Q-02). Các cặp còn lại đạt (chữ trắng/primary 5,41; `primary-text` trên subtle 5,62; badge success 4,92; warning 6,21).

## 3. Lỗi phát hiện
### P0 — Nghiệp vụ / vỡ giao diện
1. **[H-04 `132:2192`, H-17 `168:38326`] Tablet 768 thành viên không có điều hướng.** `Header` (`132:2193`, `168:38327`) dùng `Device=Mobile` kéo giãn 768 px (chỉ có logo, số dư, avatar), không có menu, không có nút ba gạch, không có Tab Bar. Người dùng chỉ đi tiếp được qua chân trang. → Chốt quy tắc 768: dùng `Header Device=Desktop` bản rút gọn (4 mục) hoặc Tab Bar như mobile.
2. **[A-05 `146:8658` và các hộp thoại] Thiếu lối vào và trạng thái so với backend.** Hàng bảng chỉ có `Duyệt` / `Chuyển khoản` / `Xem`; không thấy nút nào mở hộp thoại `Từ chối` và `Xem số tài khoản`. `types.ts` có `processing` và `failed`, `api-client.ts` có `adminFail`, nhưng thiết kế admin chỉ có 4 trạng thái (Chờ duyệt, Đã duyệt, Đã chuyển, Từ chối), không có hành động "Đánh dấu thất bại". → Hàng `Chờ duyệt`: `Duyệt` + `Từ chối`. Hàng `Đã duyệt`: `Đánh dấu đã chuyển`, `Xem số TK`, `Báo lỗi`. Thêm badge `Thất bại`.

### P1 — Hệ thống / bố cục
3. **[A-05 `146:8658`, bản 1024 `146:8890`] Tiêu đề cột lệch ô dữ liệu:** `Yêu cầu` x=321 vs ô 333; `Trạng thái` 421 vs badge 441; `Người dùng` 718 vs 726; `Số tiền` 1016 vs 1010; `Thao tác` 1106 vs 1130. `Số tiền` chưa căn phải. Thiếu cột `Ngày gửi` và ngân hàng, thiếu nút `Xuất CSV` (API `adminExportCsv` và `screen-inventory` có "CSV"), thiếu tìm kiếm và phân trang.
4. **[A-02 `145:201` vs A-05] Dữ liệu mẫu mâu thuẫn:** Tổng quan ghi "Chờ duyệt rút **3** · Tổng 450.000 ₫", bảng A-05 chỉ có 1 yêu cầu chờ duyệt (#18, 100.000 ₫). → Sửa thành 1 · 100.000 ₫ hoặc thêm hàng.
5. **[Hộp thoại `Xem số tài khoản` `146:10140`] Thiếu trạng thái sau khi xác nhận:** không có màn hiện số đầy đủ, nút sao chép, tự ẩn sau N giây. Đây là chức năng nhạy cảm nhất của `PayoutAccountOut`.
6. **[U-09 `142:11549`] Cột số tiền không thẳng hàng** khi dòng có badge (`-100.000 ₫` ở x≈1183, `+31.050 ₫` ở x≈1338). → Chừa cột badge rộng cố định, hoặc đặt badge dưới ngày.
7. **[U-12 mobile `168:36743`] "Vietcombank · •••• 6789" xuống dòng giữa chuỗi che số**, trong khi dòng Techcombank nằm gọn. **[U-10/U-11 mobile `144:18690`, `142:19003`, …]** `Yêu cầu rút #18` xuống 2 dòng (11 chỗ). **[U-06 mobile `142:3674`]** link `cashback.vn/` ngắt ở dấu `/`. → `nowrap` + cắt bớt, hoặc bỏ tiền tố domain, chỉ hiện mã.
8. **[Balance Hero: H-02 `132:1484`, U-09, U-10, mọi bản]** Nhãn "Có thể rút" và dòng "Tối thiểu 100.000 ₫ · mỗi lần một yêu cầu" dùng `on-dark-muted` trên primary = 3,36:1. → Dùng `color/text/on-primary` (trắng, 5,41:1) hoặc tạo token `on-primary-muted` đạt 4,5.
9. **[Trang 13 Handoff `151:97`, `151:135`, `151:144`, `151:147`] Chữ cũ:** "77 component set" (thực tế 80), "User App U-06…U-11" (thiếu U-12), "User Flows F1…F6" và "Prototype bấm được F1…F6" (thực tế F1…F8).
10. **[Trang 04 IA] Lỗi thời:** (a) 3 instance `Tab Bar` 4 tab cũ (`Link · Đơn · Ví · Rút`) nằm đè lên thẻ Sitemap ở góc trên trái, kèm 1 spinner đè nhãn "Khách"; (b) mục C ghi "Mobile · Link · Đơn · Ví · Rút; menu tài khoản trong Header", trái Q-43 (5 tab, có Tài khoản); (c) Sitemap và ma trận quyền không có `/account`; (d) mẫu menu mobile thành viên vẫn có "Cách nhận hoàn tiền", trái quy tắc menu thành viên của H-02.
11. **[Trang 15 Proposals] Frame đè nhau trên canvas:** `152:457` (A-13) ⨯ `169:10571` (U-12b); `152:633` (A-14) ⨯ `169:11073` (U-16); `169:10787` ⨯ `169:10916` (U-14 Desktop và Mobile cùng toạ độ 3400,4500). U-12b, U-13b, U-16 chỉ có Desktop.
12. **[Trang 01 Foundations]** 3 khung Grid "01 Compact / 02 Spacious / 03 Grouped" đè lên thẻ Icons, Motion Tokens, Voice & Tone, Dark Mode. Thẻ Shadow chỉ mô tả `sm` và `md`, thiếu `shadow/raised` (đã có thật trong file).
13. **[Trang 02 Components]** `List Row` (`168:20139`) đè `Action Item` trên canvas; 10 chữ tràn khung cha (ví dụ `18:672`, `18:697`, `18:709`, `18:714`, `161:14164`); 4 fill rời (`160:27073`, `160:27091`, …); Primitives và Semantic đều chứa cùng 23 biến FLOAT `space/*`, `radius/*`, `motion/*`, `layout/*` (trùng lặp); Semantic mode Dark chỉ là bản sao Light.
14. **[Trang 11 Prototype]** 4 frame không có lối vào (xem Tầng 1); F7 đi qua U-14 (màn ĐỀ XUẤT, chưa có backend) và U-08 (sheet đề xuất): luồng chính phụ thuộc màn chưa chốt. Nhãn `169:37022`, `169:37705` thiếu text style. Ghi chú ở ô H-06 của F8 vẫn nói "Bước 'Chi tiết link' là ĐỀ XUẤT" dù F8 không có bước đó.
15. **[Luồng F1, trang 10] Link đã dán của khách** "được giữ lại" (H-07) nhưng sau đăng ký/đăng nhập H-06 ô dán trống: không có frame cho thấy link được áp dụng lại.
16. **[Trang 09 System States, 18 frame]** Header khách tô `Trang chủ` ở mọi màn (404, 500, bảo trì…), trong khi Auth đã tắt. Không có bản cho người dùng đã đăng nhập.
17. **[U-13 trên H-02 `132:1484`]** "Tổng lượt bấm 34", "Link nhiều lượt bấm nhất", "Từ ngày 14/11/2026" được suy ra từ `GET /me/links` có `limit/offset`. Nếu người dùng có nhiều link hơn một trang thì tổng sai. → Cần số do backend tính hoặc ghi "trong N link gần nhất".

### P2 — Tinh chỉnh
18. [H-01 `132:1113`] Thẻ "Shopee" ở mục "Hiện chỉ hỗ trợ Shopee" cao, phần lớn trống; "Câu hỏi nhanh" hẹp hơn và lệch trái so với Stepper.
19. [H-02, U-09] Banner "Bạn đã đủ mức rút tối thiểu" lặp lại 250.000 ₫ và 100.000 ₫ ngay trên Balance Hero. Nếu giữ (Q-51) thì thêm nút "Rút tiền" ở banner, bớt số.
20. Nút Ghost/Text bị thụt ~16 px so với chữ xung quanh: "Thêm tài khoản ngân hàng" (U-10), "Đăng xuất" (U-12). → biến thể Text Link không padding ngang.
21. [U-12 Desktop `168:36202`] Thẻ "Thông tin đăng nhập" kéo dài để bằng thẻ phải, trống phần dưới. [U-10 Desktop] cột phải có khoảng trống lớn.
22. Chip "Chờ 48 giờ" (U-12) chữ nhỏ hơn `Status Badge` cạnh nó.
23. [A-05 `146:10638`] Mã giao dịch (một dòng) dùng `Textarea` cao 96 px, placeholder căn giữa theo chiều dọc. `146:9626` Từ chối dùng nút Primary thay vì `Danger` (Q-26, Q-52). `146:9122` Duyệt ghi "Số dư có thể rút còn lại: 250.000 ₫" gây hiểu nhầm (duyệt không đổi số dư).
24. Sidebar Admin không có tên admin, đăng xuất, trạng thái phiên TOTP.
25. [U-07] Mọi số tiền `+` màu xanh lá kể cả đơn `Đang chờ`/`Đã xác nhận`, trái ý Q-42 (chỉ `Có thể rút` xanh lá). Dòng đơn không có dấu hiệu bấm được (chevron) dù HANDOFF nói cả dòng bấm được.
26. [U-06] Nút sao chép chỉ có icon: cần `aria-label` và vùng bấm 44 px (dev ghi chú). Placeholder `#8992A5` = 3,13:1.
27. [H-07 `132:3199`] Bottom sheet không có nút đóng (chỉ scrim và thanh kéo).
28. [Trang 14] Hero v2 dùng minh họa sáng cũ, khác hero navy v3 (đã gắn nhãn v2 nên chỉ cảnh báo khi dev copy).
29. [Trang 13 Consistency board] Có thẻ "Chi tiết link (đề xuất)" trong bảng MVP; thumbnail mobile của Homepage bị cắt giữa chừng. `Hero title` trắng chưa gắn biến (`132:1522`, …).
30. Văn bản lỗi Auth ("liên hệ hỗ trợ") không có kênh hỗ trợ nào được thiết kế.

## 4. Chi tiết theo 7 chặng (a: hiện có · b: tốt · c: lỗi · d: thiếu)
### Chặng 1 — Nền tảng (00–04)
- (a) Primitives 50 + Semantic 57 biến, 16 text style (Be Vietnam Pro), 3 effect style, 80 component set, 9 pattern + Template 01–07 + Pattern 10, sơ đồ IA.
- (b) Token đồng bộ `tokens.md` (màu, space 4→96, radius 8/12/16/24/full, shadow sm/md/raised). Không set nào chỉ có 1 variant. Không layer mặc định, không chữ thiếu style trên toàn file đã quét.
- (c) Mục 11, 12, 13, 10 ở trên. Contrast `on-dark-muted` (mục 8).
- (d) Biến chuyển động chỉ là số; chưa có token `on-primary-muted`; chưa có variant Focus riêng cho nhiều component (chưa kiểm tra từng set vì chưa xem trang 02 bằng ảnh).
### Chặng 2 — Homepage (05)
- (a) Khách: hero navy, `Link Paste Field` ẩn nhãn cửa hàng, `Hero Cards` -4° + pill `+24.225 ₫`, 5 trạng thái tiền, ví minh họa trắng số primary, Stepper 4 bước, 3 FAQ, footer navy có nhãn "(đang chờ luật sư duyệt)" và dòng miễn trừ Shopee. Thành viên: dải chào + ô dán link, lời nhắc, Balance Hero + 2 khối phụ, "Tổng quan của bạn" (5 · 34 · k7m2p9), 3 link gần đây, khối "Cách hoạt động", Tab Bar 5 tab (Trang chủ active).
- (b) Mobile thành viên đã bỏ ba gạch và mũi tên avatar, Tab Bar active đúng; sheet "Mời đăng ký" giữ link `https://shopee.vn/product/123/456`, có scrim; chữ "60% hoa hồng của đơn hàng" đúng; số mẫu khớp Q-19/Q-53; bóng Balance Hero không bị clip.
- (c) P0-1 (tablet), P1-8, P1-15, P1-17, P2-18, P2-19, P2-27.
- (d) Đích của "Vì sao tiền đang chờ?" (xuất hiện ở H-02, U-09) chưa có thiết kế; không có kênh hỗ trợ.
### Chặng 3 — Auth (06)
- (a) 40 frame; desktop chia đôi (form trái, navy + thẻ ví phải), mobile 1 cột; trạng thái mặc định, đã điền, sai thông tin, bị khóa, chưa xác minh, quá nhiều lần, đang gửi.
- (b) Header không tô `Trang chủ`; câu lỗi cụ thể, có tiếng Việt tự nhiên; viền đỏ + câu dưới ô cho lỗi trường.
- (c) Chỉ xem ở độ phóng nhỏ: chưa phát hiện lỗi bố cục; P2-30.
- (d) "Liên hệ hỗ trợ" không có đích; không có màn hướng dẫn kiểm tra thư rác/hết hạn 24 giờ ngoài văn bản.
### Chặng 4 — User App (07)
- (a) U-06 đến U-12 + NAV, mỗi trạng thái Desktop + Mobile.
- (b) `List Row` nhất quán (desktop 1 hàng, mobile 2 tầng); badge nền nhạt + chấm; tiền vào xanh lá, tiền ra chữ tối kèm badge; Page Header 32/26; Balance Hero Compact đầu cột trái U-10; `Bank Account Card` có tên ngân hàng + 4 số cuối + tên chủ in hoa; U-12 dùng `List Row` không thẻ lồng thẻ; hai cột U-10 cao bằng nhau.
- (c) P1-6, P1-7, P2-20…22, P2-25, P2-26.
- (d) Hành trình: tạo link → chờ đơn → chi tiết đơn (chỉ là đề xuất) → ví → rút → tài khoản. Chỗ cụt: (1) "Vì sao tiền đang chờ?"; (2) sau khi rút xong chưa có màn theo dõi riêng cho yêu cầu (chỉ nằm trong lịch sử); (3) không có đường quay lại từ "Đã gửi yêu cầu" đến ví ngoài menu; (4) không có "Rút toàn bộ" hoặc số tiền gợi ý; (5) không có thời gian xử lý dự kiến (< 48 giờ theo `docs/01`) ở form rút.
### Chặng 5 — Admin (08) và System States (09)
- (a) A-01…A-10 (1440, 1024 cho A-02/A-03/A-05) và S-01…S-09.
- (b) Thẻ "Việc cần xử lý" viền xanh 2 px có 3 `Action Item` có mũi tên `>`; sidebar 9 mục khớp route; hộp thoại không tràn chữ ra ngoài hộp trắng; câu "Thao tác được ghi vào nhật ký" nhất quán với audit.
- (c) P0-2, P1-3, P1-4, P1-5, P1-16, P2-23, P2-24.
- (d) Chưa xem A-01, A-03, A-04, A-06…A-10. Còn thiếu: trạng thái Thất bại, xuất CSV, tìm kiếm, phân trang, tên admin/đăng xuất, mẫu email (xác minh, đặt lại mật khẩu, đã chi trả, bị từ chối: `docs/04` có bước "Email thông báo").
### Chặng 6 — Flows (10), Prototype (11), Motion (12), Handoff (13)
- (a) 8 sơ đồ F1…F8 khớp 8 điểm bắt đầu trang 11; Motion Spec có token 120/200/320 ms, easing, giảm chuyển động; Consistency board 11 màn desktop + 11 mobile (Admin mobile ghi "chỉ có desktop").
- (b) 33 reaction, 0 đích hỏng. Sơ đồ có cả nhánh lỗi.
- (c) P1-9, P1-14, P1-15, P2-29.
- (d) Prototype chỉ có mobile + 5 admin; chưa có luồng desktop cho người dùng.
### Chặng 7 — Roadmap v2 (14) và Proposals (15)
- (a) Roadmap: TikTok Shop, iOS 393, Android 412, đều có chip "v2 – CHƯA TRIỂN KHAI". Proposals: A-11, A-12, A-13, A-14, U-12b, U-13b, U-14, U-15, U-16, đều có nhãn "ĐỀ XUẤT"; U-12b, U-13b ghi "Ưu tiên cao, sẽ làm ngay sau MVP".
- (b) Nhãn rõ ràng, nêu cả task backend (T-072…T-076).
- (c) P1-11, P2-28.
- (d) Nên đưa vào MVP: A-14 Nhập CSV? Không (đã có sync). Nên nâng lên: **U-14/U-08 (chi tiết đơn)**, vì F2 và F7 phụ thuộc; **đổi mật khẩu** (U-12b) vì bảo mật tài khoản có ví tiền. Chưa có ở cả MVP và Proposals: mẫu email giao dịch, trang liên hệ/hỗ trợ, giải thích "Vì sao tiền đang chờ", xóa tài khoản/xuất dữ liệu (quyền riêng tư), màn danh sách yêu cầu rút cho một người dùng bên admin (A-03 chi tiết).

## 5. Product & UX gaps
**Người dùng dễ bối rối:** (1) "Đang chờ chi trả 100.000 ₫" và "Có thể rút 250.000 ₫" cùng hiện, dễ hiểu nhầm tổng là 350.000 ₫; (2) tiền `+` xanh lá ở đơn đang chờ; (3) sau đăng ký không thấy link đã dán; (4) tablet không có menu (P0-1); (5) tài khoản ngân hàng "Chờ 48 giờ" nhưng không nói rõ rút bằng tài khoản nào trong thời gian đó.
**Admin dễ nhầm:** không biết bấm đâu để từ chối/xem số TK; số liệu Tổng quan lệch bảng; không thấy ngày yêu cầu để ưu tiên theo hạn 48 giờ.
**Làm ngay trước khi code Frontend:** P0-1, P0-2, P1-3…P1-5, P1-8, mục (d) Chặng 4/5 (đích "Vì sao tiền đang chờ?", kênh hỗ trợ), quyết định U-08/U-14 có vào MVP hay gỡ khỏi F2/F7.
**Để v2:** biểu đồ tiền hoàn, thông báo trong ứng dụng, khiếu nại đơn, TikTok Shop, app iOS/Android, A-11…A-13.

## 6. Checklist sẵn sàng code Frontend
| Hạng mục | Trạng thái |
|---|---|
| Token màu, space, radius, shadow, text style | Sẵn sàng (sửa `on-dark-muted` trên primary) |
| Component trang 02 và quy tắc `List Row`, `Status Badge`, `Balance Hero` | Sẵn sàng; nên xem ảnh trang 02 một lượt |
| Auth (U-01…U-05) | Sẵn sàng |
| User App desktop + mobile | Sẵn sàng sau khi sửa P1-6, P1-7 |
| Homepage khách, thành viên desktop + mobile | Sẵn sàng |
| Homepage thành viên tablet | **Chưa**: cần P0-1 |
| Admin: Tổng quan, Người dùng, Đơn, Đơn mồ côi, Cờ gian lận, Đối soát, Sức khỏe, Cookie | Sẵn sàng (chưa xem ảnh một nửa) |
| Admin Rút tiền (A-05) | **Chưa**: cần P0-2, P1-3, P1-5 |
| Tài liệu Handoff / IA | Cần vá chữ (P1-9, P1-10) |
**Kết luận:** chưa đủ 100% để giao. Cần **một lượt vá nhỏ** (2 lỗi P0, khoảng 10 lỗi P1 chủ yếu là sửa chữ, căn cột và dọn canvas). Có thể bắt đầu code song song: token, component, Auth, User App, Homepage desktop/mobile.

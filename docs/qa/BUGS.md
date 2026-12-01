# BUGS (QA toàn diện)

Mức: P0 sai tiền/bảo mật/chặn luồng · P1 sai chức năng hoặc thông báo · P2 giao diện/UX · P3 tinh chỉnh. Nhóm: A thông báo, B form, C luồng, D trạng thái, E giao diện, F truy cập, G kỹ thuật.

| Mã | Màn / route | Kích thước | Nhóm | Mức | Tái hiện | Mong đợi | Ảnh | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| QA-001 | `/`, `/links` (ô dán link) | mọi | B | P1 | Để trống, bấm "Tạo link hoàn tiền" → bong bóng "Please fill out this field" | Lỗi tiếng Việt dưới ô, viền lỗi, aria-invalid, focus vào ô | `shots/QA-001-after-1440.png` | ĐÃ SỬA (39c6c60, 232f608): `PasteLinkForm` + `noValidate` mọi form + `qa-rules.test.ts` |
| QA-002 | `/` hero | mọi | E | P1 | Focus ô dán link → hai lớp viền | Một vòng focus cho cả cụm | `shots/QA-001-after-1440.png` | ĐÃ SỬA (39c6c60): vòng focus ở cụm, ô con `outline-none` |
| QA-003 | Header khách `/` | 1440, 1024, 768 | E | P1 | "Đăng nhập" cùng kiểu chữ, liền sau menu | Menu sau logo; Đăng nhập pill phụ + Đăng ký chính ở sát phải | `shots/QA-003-after-1440.png` | ĐÃ SỬA (39c6c60); header thành viên cũng tách menu |
| QA-004 | Mọi trang gọi API | mọi | A | P1 | Gây lỗi 422 (vd email sai ở form đăng ký phía server) → hiện nguyên văn `"email: value is not a valid email address"` của pydantic | Câu tiếng Việt, không lộ tên trường/tiếng Anh | — | ĐÃ SỬA: `lib/error-messages.ts` + `error-messages.md` (test `error-messages.test.ts`) |
| QA-005 | `/` (đã đăng nhập) | mọi | C/E | P1 | Đăng nhập, mở `/` → header khách (Cách nhận hoàn tiền, Câu hỏi…), không có Đơn hàng/Ví/số dư/avatar, không có tab bar mobile | Header thành viên + tab bar như các trang thành viên | `shots/QA-005-after-1440.png`, `…-390.png` | ĐÃ SỬA: `MemberHeader`, `MemberTabBar` dùng chung |
| QA-006 | `/` (đã đăng nhập) | 1440 | E | P2 | Thẻ ví/tổng quan thụt 20px so với hero; 3 thẻ tổng quan xếp 2 cột lẻ một thẻ | Thẳng lề với hero; 3 thẻ một hàng | `shots/QA-005-after-1440.png` | ĐÃ SỬA |
| QA-007 | Mọi trang trừ vài trang tĩnh | mọi | G | P2 | `<title>` chỉ là "CashBack" ở `/`, đăng nhập, đăng ký, quên/đặt lại mật khẩu, xác minh, offline, link, đơn, ví, rút tiền, tài khoản, toàn bộ admin | Mỗi màn một tiêu đề riêng "… · CashBack" | — | ĐÃ SỬA (metadata/layout) |
| QA-008 | Header, link dưới form, FAQ, footer | mọi | E | P2 | Vùng chạm cao 18–32px (<44px): menu, "Quên mật khẩu?", "Đăng ký", "Hỗ trợ", FAQ summary, số dư và avatar mobile, link footer | ≥ 44px | — | ĐÃ SỬA (cần quét lại, xem BUGS cập nhật) |
| QA-009 | `/withdraw` | mọi | B | P0 | Gõ `100.5` hoặc `abc` vào số tiền → `Number()` cho số thập phân/NaN đi tiếp tới API | Chỉ nhận số nguyên VND (cho phép `1.250.000`), lỗi tiếng Việt, không gửi | — | ĐÃ SỬA: `parseVnd` + test |
| QA-010 | Mọi trang cho khách | mọi | G | P3 | Console ghi "401 Unauthorized" từ `/bff/api/auth/me` khi chưa đăng nhập | Không có lỗi đỏ | — | PARKED (kỳ vọng: kiểm tra phiên cần gọi `/me`; e2e cho phép riêng 401 này) |
| QA-011 | Mọi trang khi API 500 | mọi | A | P1 | API trả 500 → hiện nguyên "lỗi không xác định" | Câu tiếng Việt chuẩn + Thử lại | e2e `states.spec.ts` | ĐÃ SỬA |
| QA-012 | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | 390, 1440 | F | P1 | axe: `color-contrast` ("Cần giúp đỡ?", muted trên nền) và `link-in-text-block` (link chỉ khác màu) | Đạt WCAG AA | e2e `guest.spec.ts` | ĐÃ SỬA (Q-93, gạch chân link) |
| QA-013 | `/admin` | 1440, 1024 | F | P1 | axe `link-in-text-block` ở thẻ "Đơn mồ côi chưa gán" | Link có gạch chân | e2e `admin.spec.ts` | ĐÃ SỬA |
| QA-014 | `/account` | 390 | F | P1 | axe `definition-list`: `<dl>` có `<div>` không dt/dd | Cấu trúc dl hợp lệ | e2e `member.spec.ts` | ĐÃ SỬA |
| QA-015 | Header khách | 768 | E | P2 | Sau QA-003, chữ menu và nút xuống 2 dòng, logo bị co | Một dòng, logo giữ cỡ | `shots/QA-003-after-768.png` | ĐÃ SỬA (khoảng cách theo `lg:`, `whitespace-nowrap`, `shrink-0`) |
| QA-016 | Cụm dán link khi focus | 1440 | E | P2 | Sau QA-002 còn khe tối giữa vòng focus và cụm | Vòng focus ôm sát | `shots/QA-002-after-1440.png` | ĐÃ SỬA (`outline-offset-0`) |
| QA-017 | Đăng nhập bằng `127.0.0.1:3000` | — | G | P3 | `next start -H 127.0.0.1`, mở bằng 127.0.0.1 → login 403 `csrf` (Origin ≠ request.url) | Dùng `localhost`/tên miền thật | — | PARKED (Q-94, hành vi an toàn; ghi vào runbook) |

| QA-018 | Dialog, BottomSheet (Trang chủ "Vì sao tiền đang chờ?", đăng ký giữ link) | mọi | F | P1 | `aria-modal` nhưng Tab thoát ra trang bên dưới (không có bẫy focus) | Tab/Shift+Tab xoay vòng trong hộp; Esc đóng và trả focus | e2e `keyboard.spec.ts` + `ui.test.tsx`; đột biến bỏ bẫy → đỏ | ĐÃ SỬA |
| QA-019 | `scripts/e2e.sh` (hạ tầng test) | — | G | P1 | Bản đầu chạy seed/clean và `DELETE FROM rate_limits` trên **DB dev**; cleanup `trap` dùng đường dẫn tương đối nên lỗi âm thầm (role `cashback_e2e` sót quyền trong DB dev) | DB riêng `cashback_e2e` tạo bằng migration, guard `ALLOW_E2E=1` + host cục bộ, cleanup có cảnh báo | `docs/runbooks/e2e.md` | ĐÃ SỬA |

| QA-020 | `/login`, `/register`, `/reset-password`, `/account` (mọi ô mật khẩu) | 1440, 390 | E | P2 | Ô mật khẩu có dòng lỗi → icon hiện/ẩn bị đặt theo đáy của cả khối (ô + lỗi) nên tụt xuống đè viền dưới ô (tâm icon 466 vs tâm ô 440) | Icon luôn căn giữa dọc theo CHÍNH ô nhập, có hoặc không có lỗi | `shots/QA-020-before-1440.png|390.png`, `shots/QA-020-after-1440.png|390.png` | ĐÃ SỬA: `TextField` có `trailing` (icon nằm trong khối chỉ gồm ô nhập); e2e đo hình học ở 1440 và 390 |
| QA-021 | Mọi form nhiều ô | mọi | B | P1 | Báo: đăng nhập trống cả Email và Mật khẩu chỉ báo lỗi Mật khẩu | Báo tất cả ô sai cùng lúc, focus ô lỗi đầu tiên | e2e `forms.spec.ts` | ĐÃ SỬA phần có thật; **không tái hiện được ở trang đăng nhập trên HEAD** (đã thử: bấm nút, Enter ở ô Email, Enter ở ô Mật khẩu, bấm đúp, Email toàn khoảng trắng, mô phỏng autofill bắn `input`: luôn đủ cả hai lỗi và focus Email, ở 1440 và 390). Rà mọi form nhiều ô thì **Đặt lại mật khẩu** chỉ báo MỘT lỗi mỗi lần (và xóa cả hai ô khi sai): đã sửa thành lỗi theo từng ô. Nếu PO còn gặp ở đăng nhập, cần trình duyệt/phiên bản và các bước chính xác |
| QA-022 | Mọi chuyển trang khu thành viên/admin/đăng nhập | mọi | UX | P1 | Chuyển trang “nhảy bụp”, khựng: CLS tới 0,54 (390) / 0,34 (1440), màn “Đang tải tài khoản…”, header biến mất rồi hiện lại | Chuyển mềm, header đứng yên, không lệch layout, hiệu ứng vào 160 ms | e2e `smoothness.spec.ts` (CLS < 0,05, header không remount, reduced-motion) | ĐÃ SỬA. **Gốc**: menu/tab/avatar dùng `<a href>` thường ⇒ mỗi lần bấm tải lại cả tài liệu (remount layout, gọi lại `/me`, vẽ lại từ trắng) + layout chặn toàn bộ bằng một dòng “Đang tải…” + thanh cuộn 15 px xuất hiện/biến mất đẩy ngang + font swap. Xem `docs/qa/smoothness/README.md` (bảng trước/sau) |
| QA-023 | Header khách `/` → neo `#how-it-works`, `#faq` | 1440, 1024, 768, 390 | UX | P1 | Bấm "Cách nhận hoàn tiền" → nhảy giật xuống, mục chui dưới header, URL đổi bằng tải lại | Cuộn mượt, chừa chỗ cho header dính, hash đổi không tải lại, từ trang khác chuyển mềm rồi cuộn, mục đang xem được đánh dấu, focus vào tiêu đề, giảm chuyển động thì nhảy thẳng | `motion/` | ĐÃ SỬA: `GuestHeader` + `lib/scroll.ts` + `scroll-margin-top`; `landing.spec.ts` |
| QA-024 | `/` hero ô dán link | 1440, 1280, 1024 | E | P1 | Bấm "Tạo link hoàn tiền" khi trống → hình tròn + thẻ tiền cột phải bị đẩy xuống 33–45 px | Chỉ phần ngay dưới ô được đẩy; cột phải đứng yên | `motion/before/guest-1440.json` | ĐÃ SỬA: `lg:items-start`, lỗi gọn (`Alert compact`) |
| QA-025 | `/` hero hình tròn xanh | 1440 (và mọi cỡ) | E | P2 | Hình tròn cắt vuông ở mép trên/phải | Tròn trọn vẹn | `landing.spec.ts` | ĐÃ SỬA: hình tròn 340 px nằm trong khung, bỏ `overflow-hidden` |
| QA-026 | `/` hero tiêu đề | 1440, 1024, 390 | E | P2 | "hoa / hồng" ngắt hai dòng | Giữ "hoa hồng", "60%", số tiền không tách; `text-wrap: balance` | `landing.spec.ts` | ĐÃ SỬA |
| QA-027 | `/login`, `/register`, `/forgot-password`, `/reset-password` | 1440, 390 | E | P1 | Hiện lỗi → CẢ khối form nhảy lên 14–38 px (cột căn giữa dọc) | Khối form đứng yên, chỉ phần dưới lỗi đi theo | `motion/before/guest-*.json` | ĐÃ SỬA: `AuthLayout` căn đầu (`justify-start`) |
| QA-028 | Banner "Xác minh email" (mọi trang thành viên) | 390 | E | P1 | Bấm "Gửi lại email xác minh" → hộp kết quả đẩy cả trang xuống 90 px, CLS 0,078 | Không đẩy nội dung | `motion/before/forms-390.json` | ĐÃ SỬA: thông báo là `Toast` nổi (CLS 0,000); nút đếm ngược vẫn báo trạng thái |
| QA-029 | Mọi trang thành viên (ví, đơn…) tải → có dữ liệu | 1440, 390 | E | P1 | CLS 0,09 (1440) / 0,17 (390): banner "đồng bộ chậm" tới sau và đẩy cả trang; thẻ ví đổi chiều cao khi có dữ liệu (căn giữa, thiếu dòng/thẻ giữ chỗ); lề `my-8` của khung chờ "xuyên" ra ngoài rồi biến mất | Không nhảy khi dữ liệu tới | `motion/before/member-*.json` | ĐÃ SỬA: hỏi trạng thái đồng bộ cùng lúc với `/me` trước khi vẽ, banner nằm trong cùng khung với nội dung, thẻ ví căn đầu + giữ chỗ bằng skeleton đúng cỡ, `py-8` thay `my-8` |
| QA-030 | `/` (khách) đang tải → nội dung | 1440, 390 | E | P1 | Chân trang nằm ngay dưới dòng "Đang tải…" rồi nhảy xuống khi hero tới: CLS 0,43 | Không nhảy | `landing.spec.ts` "cuộn…CLS" | ĐÃ SỬA: khung chờ `min-h-svh` (chân trang vẫn ngoài màn hình cả trước và sau) |
| QA-031 | `/links`, `/` (đã đăng nhập) tạo link thành công | 390 | E | P2 | Kết quả chèn vào đẩy danh sách xuống tức thì (CLS tới 0,24) | Kết quả trượt vào, không nhảy | `motion/before/member-390.json` | CHẤP NHẬN CÓ ĐIỀU KIỆN: nội dung người dùng vừa yêu cầu nên phần dưới đi theo; làm mượt bằng `Expand` (trượt xuống) + `animate-rise`; CLS chuẩn 0,00; phần trên/bên cạnh đứng yên (test). Xem `motion/README.md` |

## Tổng kết
| Mức | Tổng | Đã sửa | PARKED |
|---|---|---|---|
| P0 | 1 (QA-009) | 1 | 0 |
| P1 | 19 (QA-001,002,003,004,005,011,012,013,014,018,019,021,022,023,024,027,028,029,030) | 19 | 0 |
| P2 | 9 (QA-006,007,008,015,016,020,025,026,031) | 9 (QA-031 chấp nhận có điều kiện) | 0 |
| P3 | 2 (QA-010, QA-017) | 0 | 2 |

Tổng 31 lỗi: 29 đã sửa (QA-031 chấp nhận có điều kiện), 2 PARKED (P3). QA-023…031: đợt UX motion, số liệu `docs/qa/motion/README.md`. Báo cáo dọn DB dev: `docs/qa/db-cleanup-report.md`.

## Đột biến (rà PR #4)
Mỗi đột biến: commit trước, phá, chạy đúng test e2e liên quan, phải ĐỎ, hoàn lại bằng `git checkout -- <file>`, xác nhận file sạch.
| Đột biến | Test đỏ |
|---|---|
| Bỏ `noValidate` ở `AuthForms.tsx` | `00-login-errors` (đăng nhập sai), `guest` QA-001 |
| Bỏ kiểm số nguyên ở `parseVnd` (chấp nhận `100000.5`, `1e5`) | `member` "rút tiền: số tiền sai" |
| Bỏ map lỗi 422 (`friendlyMessage` trả nguyên văn) | `guest` QA-004 |
| Bỏ bẫy focus của Dialog | `keyboard` "dialog" |
| (vô nghĩa, bỏ) Bỏ `noValidate` ở `PasteLinkForm` | vẫn xanh vì ô đó không có `required`: không phải đột biến thật |
Lần đầu hai đột biến (số nguyên, map 422) bị `\&` thừa do quoting làm hỏng cú pháp nên "đỏ" vì lỗi build: đã làm lại bằng file Python và kiểm `tsc` hợp lệ + có test đỏ thật.

## Còn lại / chưa kiểm
- Chưa so ảnh Figma từng màn; admin mới phủ luồng rút tiền (duyệt/từ chối/lỗi/chi trả) và quét chung các trang khác; hệ thống **không có** chuyển trạng thái `processing` (không có route) nên không thể kiểm.
- **PO xác nhận đã xoay khoá bí mật: CHƯA XONG (việc của PO).** QA không đọc và không suy luận được từ thời gian sửa `.env`.
- **Q-99** Chuyển trang: `template.tsx` ở `(member)`, `(admin)`, `(auth)`, `(public)` bọc nội dung bằng `.animate-route` (fade + trượt 6 px, token `--duration-route: 160ms`, `--ease-out`). Không thêm thư viện; View Transitions của Next 15 cần React canary nên dùng CSS. Tắt hẳn trong khối reduced-motion duy nhất. Khu đăng nhập chuyển sang route group `(auth)` có `layout.tsx` (URL không đổi).
- **Q-100** `next/font`: `display: "optional"` (thay `swap`): chữ đã preload thì dùng ngay, chưa kịp thì giữ chữ dự phòng đã chỉnh size-adjust cho cả lượt tải đó, không đổi giữa chừng. `html { overflow-y: scroll }` (kèm `scrollbar-gutter: stable`) vì riêng `scrollbar-gutter` KHÔNG giữ chỗ ở Chrome khi trang không tràn (đã đo: 15 px → 0).
- **QA-022 đột biến** (commit trước, khôi phục bằng `git checkout -- src`): bỏ `overflow-y: scroll`+gutter, bỏ `.animate-route{animation:none}`, ép liên kết header hard-nav → `smoothness.spec.ts` ĐỎ (CLS 0,47/0,34/0,05 ở 3 bước; “header remount”; “hiệu ứng chuyển trang còn chạy” khi chỉ bỏ quy tắc reduced-motion). Cổng: `make e2e` 66/66 xanh hai lần liên tiếp, không skip; vitest 417/417; lint + tsc sạch; không còn DB `cashback_e2e`.
- **Việc PO: Kết nối lại phiên Shopee trước khi tắt MOCK.** Dòng `shopee_sessions` (id 1) trong DB dev bị một lần chạy `test_shopee_session.py` bị ngắt giữa chừng (QA dừng pytest lúc 22:38 +07, 30/11/2026) ghi đè: `updated_by` trỏ tới user `itest-%`, `updated_at` = 2026-11-30 15:38:14 UTC, trạng thái `degraded`. Fixture của test chụp và khôi phục dòng này khi teardown nhưng bị ngắt nên không khôi phục; cookie hiện tại có thể là cookie test. Từ nay test chạy trên DB riêng (`cashback_test`) nên không còn đụng bảng này.
- **Dọn rác test trong DB dev (PO duyệt, đã chạy 2026-11-30):** `clean_test_residue.py --apply` trong MỘT transaction, sau khi sao lưu mã hoá `~/backups/backup-20261130-161721.dump.enc` (248,6 KB, `verify` OK). Xóa 625 user `itest-%` và dữ liệu đi kèm, 347 đơn `ITEST-%`, 30 posts `itest-%`, 129 products shop 990001–5; giữ 1 product bị link của user smoke tham chiếu. Sau commit: 5 trigger chỉ-thêm đều `tgenabled = O`, `itest-%` = 0, `review-%` = 6, link 21020 và 30 clicks còn nguyên. Lần `--apply` đầu vỡ khoá ngoại `shopee_orders.click_id → clicks` và **hoàn tác toàn bộ** (kể cả trigger); đã sửa thứ tự xóa (đơn trước clicks) rồi chạy lại.
- **User `smoke-*@example.test` trong DB dev (PO: giữ nguyên, KHÔNG xóa):** hiện có **1** (`smoke-1796029154586@example.test`, member, tạo 2026-11-30 08:59:16 UTC; số trong tên là mili-giây epoch = 08:59:14 UTC). Không có test hay script nào trong repo tạo email `smoke-*`; khả năng do smoke cuối đợt BUILD (không phải test tự động). **PO quyết: giữ nguyên, bỏ qua vì production dùng DB mới.** Nó có link 21020 (30 clicks) trỏ vào sản phẩm fixture shop 990002/item 777001, nên product đó được giữ lại.


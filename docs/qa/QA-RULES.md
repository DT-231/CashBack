Lưu nguyên văn yêu cầu này vào `docs/qa/QA-RULES.md` và commit (chỉ add đúng đường dẫn) TRƯỚC khi làm. Phiên có thể bị nén ngữ cảnh: luôn đọc lại file này và `docs/qa/QA-STATE.md`.

# ĐỢT QA TOÀN DIỆN (UI, chức năng, UX, thông báo)

Bạn (Claude Code) là QA Lead kiêm Tech Lead. Làm liên tục, không dừng hỏi, đến khi xong mọi bước. Codex được dùng để sửa lỗi giao diện theo task (quy tắc như `docs/autopilot/BUILD-RULES.md`: file cấm, Tailwind, gate, không `git add -A`, không `git checkout -- file`).

Nhánh: `qa/full` tạo từ nhánh mới nhất đang chứa toàn bộ code (`main` nếu PR #2 và #3 đã merge, nếu chưa thì `build/next`; ghi rõ trong QA-STATE.md). Không đụng `main`; kết thúc bằng một Pull Request.

Điều kiện trước: việc xoay khoá bí mật đã xong (nếu `.env` vẫn là khoá cũ đã lộ thì làm việc xoay khoá trước, không in giá trị).

Lỗi PO tự phát hiện trong lúc QA chạy sẽ được gửi thêm dạng "thêm vào BUGS.md: …": ghi ngay với mã kế tiếp và xếp theo mức độ.

Môi trường: dùng `.env` hiện có (MOCK=1), dữ liệu `backend/scripts/seed_ui_review.py`. KHÔNG in giá trị khoá bí mật ra màn hình. Mở web bằng `http://localhost:3000`. Ảnh chụp không chứa bí mật.

## Lỗi mẫu PO vừa thấy (sửa trước, rồi tìm mọi lỗi cùng loại)

Ghi ba lỗi này vào BUGS.md với mã QA-001…QA-003, mức P1, sửa ngay đầu tiên:

1. **QA-001 – Thông báo lỗi mặc định của trình duyệt:** ô dán link ở hero, bấm "Tạo link hoàn tiền" khi ô trống hiện bong bóng "Please fill out this field" (tiếng Anh, sai thiết kế). Thiết kế có trạng thái Error riêng với câu tiếng Việt dưới ô.
2. **QA-002 – Viền focus đôi:** khi focus, cụm dán link có hai lớp viền (khung pill trắng + viền xanh dày của ô bên trong). Thiết kế: một vòng focus cho cả cụm.
3. **QA-003 – Header khách: "Đăng nhập" trông giống một mục menu** (cùng kiểu chữ, nằm liền sau "Câu hỏi thường gặp"), người dùng dễ tưởng là một trang. Sửa ở component Header: menu điều hướng (Trang chủ, Cách nhận hoàn tiền, Câu hỏi thường gặp) đặt ngay sau logo, bên trái; cụm tài khoản sát lề phải, cách menu một khoảng rõ ràng; "Đăng nhập" là nút phụ dạng pill (viền hoặc nền nhạt) cao bằng "Đăng ký"; "Đăng ký" là nút chính duy nhất của header. Áp cho 1440, 1024, 768; mobile giữ quy tắc hiện có (Logo + Đăng ký + menu). Kiểm tra header thành viên và header trang Auth theo cùng nguyên tắc (menu tách khỏi cụm số dư/avatar). Nếu Figma đang vẽ giống lỗi này: ghi Q-xx là lệch có chủ đích, cập nhật HANDOFF.

Mỗi lỗi có ảnh trước/sau đặt cạnh Figma.

Sửa tận gốc: mọi `<form>` dùng `noValidate`; kiểm tra phía client bằng logic của component, thông báo tiếng Việt hiển thị đúng biến thể Error (viền, chữ dưới ô, `aria-invalid`, `aria-describedby`), focus vào ô lỗi đầu tiên. Tìm và sửa MỌI chỗ còn dùng `required`, `pattern`, `type=email/number/url` để trình duyệt tự báo lỗi tiếng Anh, `setCustomValidity`, `alert()`, `confirm()`, `prompt()`.

## Bước 1 — Lập danh sách kiểm thử

Từ `docs/design/screen-inventory.md`, `HANDOFF.md`, User Flows F1–F8 và route thật trong `frontend/src/app`, viết `docs/qa/test-plan.md`: mỗi màn × mỗi trạng thái × mỗi vai trò (khách, thành viên, thành viên mới, admin) × 3 kích thước (1440, 768, 390).

## Bước 2 — Kiểm thử khám phá bằng Playwright (MCP), theo các nhóm

**A. Thông báo và chữ**
- Không còn chữ tiếng Anh lộ ra người dùng: thông báo trình duyệt, lỗi mặc định, mã lỗi backend thô (`INVALID_...`, `422`, `detail`), stack trace, "undefined", "null", "NaN", "[object Object]", ngày giờ sai định dạng, tiền không định dạng `1.250.000 ₫`.
- Mọi mã lỗi API mà frontend có thể nhận (đọc `backend/app/modules/*/errors.py` và schema lỗi) đều có câu tiếng Việt tự nhiên, nói rõ chuyện gì và cần làm gì; lập bảng mã lỗi → câu hiển thị trong `docs/qa/error-messages.md`, kiểm từng mã bằng cách gây lỗi thật hoặc giả lập mạng.
- Toast, banner, dialog: đúng chữ, đúng màu theo loại, tự ẩn đúng thời gian, không chồng nhau, đọc được bằng trình đọc màn hình (`role=status`/`alert`).

**B. Form và nhập liệu** (đăng nhập, đăng ký, quên/đặt lại mật khẩu, dán link, rút tiền, thêm tài khoản ngân hàng, đổi mật khẩu, TOTP, các form admin)
- Để trống, nhập sai định dạng, quá ngắn/dài, khoảng trắng đầu cuối, ký tự đặc biệt, emoji, dán chuỗi rất dài, link không phải shopee.vn, link rút gọn, link có tham số lạ.
- Số tiền: âm, 0, thập phân, dấu chấm/phẩy, vượt số dư, dưới tối thiểu, chữ.
- Bấm gửi hai lần nhanh, nhấn Enter, gửi khi mạng chậm, gửi khi mất mạng, quay lại bằng nút Back, tải lại trang giữa chừng.
- Ô mật khẩu có nút hiện/ẩn, trình quản lý mật khẩu điền tự động được (autocomplete đúng), bàn phím mobile đúng loại (`inputMode`).

**C. Chức năng theo luồng** (F1–F8): chạy trọn từng luồng, kiểm số liệu khớp giữa các màn (header, Ví, Rút tiền, Tổng quan, admin), trạng thái đổi đúng sau mỗi thao tác, không cần tải lại trang. Phân quyền: thành viên không mở được trang admin, admin hết phiên TOTP bị hỏi lại, người dùng A không xem được dữ liệu người B (thử đổi id trên URL/API).

**D. Trạng thái**: đang tải, trống, lỗi, mất mạng, hết phiên (token hết hạn giữa chừng), API chậm 3–5 giây (giả lập), API trả 500. Mọi trạng thái có thiết kế tương ứng và nút Thử lại hoạt động.

**E. Giao diện và responsive**: 1440, 1024, 768, 390, 360; không tràn ngang, không chữ bị cắt, không chồng lớp, vùng chạm ≥ 44px, focus thấy rõ và chỉ một vòng, khớp ảnh Figma (`docs/design/reference/`), header/tab bar đúng mục đang chọn.

**F. Truy cập**: chạy axe-core (`@axe-core/playwright`, thêm làm devDependency nếu cần, ghi Q-xx) trên mọi màn; điều hướng toàn bộ bằng bàn phím; nhãn form, tên nút icon, thứ tự heading, tương phản; `prefers-reduced-motion`.

**G. Kỹ thuật phía trình duyệt**: console không có lỗi/cảnh báo đỏ; network không có request 4xx/5xx ngoài dự kiến, không gọi trùng lặp thừa; không lộ dữ liệu nhạy cảm trong localStorage/sessionStorage/URL; tiêu đề trang (`<title>`) đúng từng màn; favicon và logo đúng.

## Bước 3 — Ghi lỗi

`docs/qa/BUGS.md`: mỗi lỗi một dòng gồm mã (QA-001…), màn/route, kích thước, nhóm (A–G), mức độ (P0 sai tiền/bảo mật/chặn luồng; P1 sai chức năng hoặc thông báo; P2 giao diện/UX; P3 tinh chỉnh), các bước tái hiện, kết quả mong đợi, ảnh (trong `docs/qa/shots/`, không bí mật), trạng thái.

## Bước 4 — Sửa

- P0 và P1 bạn tự sửa hoặc review từng dòng; P2, P3 giao Codex theo task gom theo màn.
- Mỗi lỗi sửa xong phải có test hồi quy (vitest theo role/hành vi, hoặc e2e ở Bước 5) và ảnh sau khi sửa.
- Tối đa 3 vòng mỗi lỗi; không sửa được thì ghi PARKED kèm lý do.

## Bước 5 — Bộ test tự động để lỗi không quay lại

- Thêm Playwright Test (không phải MCP) vào `frontend/e2e/` chạy với API + DB dev + seed: các luồng F1–F8, kiểm tra không có chữ tiếng Anh mặc định của trình duyệt, không lỗi console, axe-core không có vi phạm mức serious/critical trên mọi màn chính, ảnh không tràn ngang ở 390.
- Lệnh `make e2e` (khởi động, seed, chạy, clean). Ghi cách chạy vào README hoặc runbook. Đưa vào gate trước khi mở PR.
- Thêm luật ESLint hoặc test tĩnh chặn: thuộc tính `required`/`pattern` không kèm `noValidate` trên form, `alert/confirm/prompt`, chuỗi tiếng Anh cứng trong JSX hiển thị cho người dùng (danh sách từ thường gặp).

## Bước 6 — Kết thúc

Gate hai lần (vitest, tsc, eslint, build, `make test` 0 skip, `make e2e`). Cập nhật QA-STATE.md, BUGS.md (bảng tổng: số lỗi theo mức độ, đã sửa, còn lại), lessons. Mở PR `qa/full` → nhánh nền (hoặc `main`), mô tả gồm bảng lỗi, test đã thêm, việc còn lại, việc PO cần quyết. Không merge. Dọn dữ liệu review. Dừng.

## Luật môi trường xem tay (thêm 2026-12-01)
- **Khi PO đang xem tay (web `next start`/`next dev` chạy ở cổng 3000), KHÔNG build vào `.next`.** Build ghi đè `.next` làm server đang chạy trả 500 (đã xảy ra). Gate/build/kiểm tra dùng thư mục riêng: `NEXT_DIST_DIR=.next-gate npm run build` (`make e2e` đã dùng `.next-e2e`). Server xem tay build một lần trước khi mời PO, không build lại cho tới khi PO xong và đã dừng server.
- Không tắt tiến trình của PO bằng `pkill`; muốn dừng thì theo cổng và báo trước (script `stop.sh` của môi trường xem tay làm đúng như vậy).
- **Bí mật của môi trường xem tay KHÔNG để ở Desktop** (Desktop có thể đồng bộ iCloud): mật khẩu role DB nằm ở `~/.cashback-secrets/app-db.url`, mật khẩu seed chỉ sinh tạm trong phiên và đưa cho PO qua kênh riêng. Xong việc: `seed_ui_review.py clean`, xoá thư mục xem tay. Không tự đặt lại mật khẩu role `cashback_app` (đọc từ file; chỉ đổi khi PO yêu cầu xoay khoá và ghi lại).


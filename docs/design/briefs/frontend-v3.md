# Brief frontend-v3 (bản đầy đủ, đặt tại docs/design/briefs/frontend-v3.md)

## Bổ sung bắt buộc (ưu tiên hơn phần bên dưới nếu mâu thuẫn)

- **Nhánh:** tạo `ui/v3` từ `main` SAU KHI PO đã merge `design/full-system-v3` vào `main`. Nếu `main` chưa có `docs/design/HANDOFF.md` và `frontend/public/brand/`, tạo `ui/v3` từ `design/full-system-v3` và ghi rõ trong `FRONTEND-PROGRESS.md`.
- **Vai trò (theo AGENTS.md):** Claude Code giữ kiến trúc, bảo mật, chia việc, viết brief task, review và nghiệm thu bằng ảnh; Codex dựng UI qua `scripts/codex-task.sh` trong worktree riêng, mỗi task một nhánh `task/<id>`, Claude review rồi merge vào `ui/v3`. Phần token, component nền dùng chung, `api-client`/`types` và mọi thứ chạm BFF/bảo mật do Claude làm hoặc review từng dòng. Không chạy hai task Codex sửa cùng một file một lúc.
- **Logo:** đã có 5 SVG trong `frontend/public/brand/` (commit `ddc0bfa`). Dùng chúng cho header, footer, favicon; không vẽ lại.
- **Ảnh tham chiếu:** nghiệm thu so với `docs/design/reference/`. Nhiều ảnh trong đó có thể là bản trước v4 (xem `reference/INDEX.md`). Ảnh nào ghi "trước v4" thì đọc frame tương ứng qua Figma MCP chính thức (Figwright có thể trả ảnh cũ, xem `lessons-v2.md`) trước khi coi là chuẩn; tiết kiệm hạn mức (200 lượt đọc/ngày). Nếu PO đã xuất lại toàn bộ ảnh, `INDEX.md` sẽ ghi rõ.
- **Kênh hỗ trợ (ghi đè ghi chú `support@gmail.com` trước đó):** đặt ở MỘT chỗ cấu hình duy nhất (biến môi trường `NEXT_PUBLIC_SUPPORT_EMAIL`, có trong `.env.example`). Hiện PO chưa có email: để giá trị giữ chỗ và hiển thị câu trung tính khi chưa cấu hình; KHÔNG dùng `support@gmail.com` hay bất kỳ địa chỉ nào PO không sở hữu. Thêm trang tĩnh `/support`: email hỗ trợ, thời gian phản hồi "trong 24 giờ làm việc", thông tin cần gửi kèm (email tài khoản, 4 số cuối mã đơn, mã yêu cầu rút), link tới câu hỏi thường gặp; footer có mục "Hỗ trợ". Ghi Q-xx.
- **Dialog và Bottom Sheet:** có vùng chứa nội dung (`children`, Q-69) ngay khi dựng component.
- **Admin Rút tiền ở 1024:** hành động trong bảng dùng menu `⋯` thay vì xuống dòng (lệch có chủ đích so với Figma 1024, ghi Q-xx và cập nhật `HANDOFF.md`).
- **Đọc trước khi bắt đầu:** `DECISIONS.md` đến Q-78, `lessons-v2.md`, `HANDOFF.md`, `REVIEW-v4.md`.
- **6 quy tắc bổ sung sau Q-78 (Tailwind v4):**
  1. **Gate backend 0 skip:** khởi động Postgres dev (`make db-up` / đặt `DATABASE_URL` đúng), chạy `make test` hai lần liên tiếp phải **0 skip** (khoảng 735 pass). Ghi kết quả cho `3b26791` và `5215863` vào `FRONTEND-PROGRESS.md`. Có skip là gate đỏ, không commit.
  2. **Test UI không kiểm tên class Tailwind:** kiểm theo `role`, tên truy cập, `aria-*` và nội dung (`getByRole('button', { name })`, `aria-invalid`, `aria-busy`, `aria-disabled`...). Sửa `ui.test.tsx`, áp cho mọi test mới và ghi vào `lessons-v2.md`.
  3. **Phân quyền file cứng cho Codex:** task Codex KHÔNG được sửa `frontend/src/components/ui/**`, `frontend/src/app/tokens.css`, `frontend/src/app/globals.css`, `frontend/src/lib/**`, `frontend/next.config.ts`. Thêm các đường dẫn này vào `forbidden_paths()` của `scripts/codex-task.sh` và vào các file `backlog/tasks/UI-*.md`. Thiếu component dùng chung nào thì Claude tự làm ở `components/ui/`.
  4. **Kiểm tra worktree & chốt 3 điểm khi merge `task/UI-AUTH`, `task/UI-HOME`, `task/UI-LINKS-ORDERS`, `task/UI-WALLET`:** đảm bảo symlink `node_modules` không lọt vào `git status`; khối navy của `UI-AUTH` dùng thông điệp Figma (`"Mỗi con số trong ví đều có lý do..."`) + thẻ ví mẫu; nối luồng `H-06b` giữa `UI-HOME` và `AuthForms.tsx` để giữ và tự điền lại link Shopee khách đã dán sau khi đăng nhập; xác nhận nhãn `"Đang chờ chi trả"` + `"Đã trừ khỏi số dư có thể rút"` cho `held_vnd` theo `Q-44`.
  5. **`UI-ADMIN` do Claude tự làm** (hoặc viết task nhưng review từng dòng) vì chạm rút tiền, `view_account` và phiên TOTP.
  6. **Backlog ESLint:** thêm task vào `docs/12-backlog.md` và `backlog/issues.csv` cho ESLint thật (`next/core-web-vitals` + `jsx-a11y`), không chặn tiến độ hiện tại.

---

Ghi tiến độ vào `docs/design/FRONTEND-PROGRESS.md` sau mỗi bước để phiên sau làm tiếp đúng chỗ.

# Mục tiêu

Dựng lại giao diện web (`frontend/`) theo đúng bản thiết kế đã chốt trong Figma (fileKey `8Dgxz00WOPIaFrkZGTKLEU`, bao gồm các cập nhật Design System v4 ở `Q-60…Q-75`), dùng `docs/design/HANDOFF.md`, `tokens.md`, `DECISIONS.md`, `figma-frames-v3.md`, `lessons-v2.md` làm căn cứ. Đây là việc đổi giao diện, KHÔNG đổi nghiệp vụ.

Làm liên tục theo thứ tự bên dưới, không dừng hỏi giữa chừng. Điểm mơ hồ: chọn phương án an toàn nhất, ghi Q-xx vào `docs/design/DECISIONS.md`, làm tiếp. Chỉ dừng khi xong toàn bộ, hoặc gặp lỗi kỹ thuật cứng, hoặc gate không thể giữ xanh.

# Ràng buộc bắt buộc

1. Nhánh `ui/v3` (xem mục Bổ sung ở đầu file). Không commit vào `main`. Commit nhỏ, mỗi bước một commit.
2. KHÔNG sửa `backend/`, migration, API, logic BFF (`frontend/src/lib/bff/*`: allowlist, proxy, auth, upstream, CSRF), cookie, header bảo mật, `next.config.ts` phần bảo mật. Chỉ đổi lớp trình bày (component, trang, CSS) và `api-client`/`types` khi cần đọc thêm trường đã có sẵn trong API.
3. Chỉ dựng màn MVP (trang 05–09 trong Figma) + trang tĩnh `/support`. Các màn ở trang 15 - Proposals và mọi tính năng chưa có API (đổi mật khẩu, đăng xuất mọi thiết bị, `email_verified`, đặt mặc định/xóa tài khoản ngân hàng, tổng đã nhận, biểu đồ, chi tiết link, thông báo, chuông) KHÔNG làm. Ghi chú trong `FRONTEND-PROGRESS.md`.
4. Dữ liệu luôn lấy từ API thật qua `api-client`. Không hard-code số liệu mẫu của Figma (250.000 ₫, `k7m2p9`…). Các số cấu hình (60%, 7 ngày, 100.000 ₫, 48 giờ) đọc từ API/config nếu có; nếu đang hard-code ở code hiện tại thì giữ nguyên nguồn đó, không thêm hằng số mới.
5. Gate trước MỖI commit: `npm test` (vitest, hiện 323 test, không skip), `npx tsc --noEmit`, `npm run lint`, `npm run build` đều xanh; `make test` backend vẫn xanh (không được bị ảnh hưởng). Test vỡ vì đổi markup thì sửa test nhưng GIỮ NGUYÊN các khẳng định về hành vi (gọi đúng API, xử lý lỗi, chống bấm đúp, điều hướng khi hết phiên, CSRF…). Không xóa test hành vi. Component mới có test cho trạng thái và tương tác chính.
6. **Bắt buộc dùng Tailwind CSS cho toàn bộ giao diện (`ui/v3`):** cài đặt và cấu hình Tailwind CSS trong `frontend/`, ánh xạ toàn bộ biến Figma trong `src/app/tokens.css` vào theme của Tailwind (`@theme` hoặc `tailwind.config`) để dùng class chuẩn (`bg-primary`, `bg-secondary`, `text-heading`, `text-body`, `text-accent`, `border-border`, `rounded-lg`, `rounded-full`, `shadow-sm`, `shadow-raised`, `tabular-nums`…). Cấm dùng mã màu hex rời (`bg-[#...]`, `text-[#...]`) ngoài file khai báo token. Icon: được thêm `lucide-react` (cùng bộ icon với Figma); ghi Q-xx. Font Be Vietnam Pro tải bằng `next/font` (tự host, không gọi CDN ngoài, để không phá CSP); kiểm tra CSP sau khi thêm.
7. Bảo mật hiển thị: số tài khoản luôn che (`•••• 1234`), không log dữ liệu nhạy cảm ra console, không đưa dữ liệu người dùng vào `dangerouslySetInnerHTML`.

# Cách đọc thiết kế từ Figma

- Nạp skill `figma-design-to-code` trước mọi lần gọi `get_design_context`. Dùng `create_session` với fileKey trên.
- Mã do Figma trả về chỉ là THAM KHẢO: chuyển sang component và token của dự án, không dán nguyên.
- Lấy ID frame từ `docs/design/figma-frames-v3.md`. Với mỗi trang: đọc bản Desktop 1440 và Mobile 390 cùng các trạng thái (tải, trống, lỗi, mất mạng, thành công…).
- Đọc trang 12 - Motion Spec cho chuyển động; trang 04 - Information Architecture và 10 - User Flows cho điều hướng; trang 16 - Design System v4 (`Q-60…Q-75`) cho quy tắc nút pill, `Display XL`, `Money Track` và logo mới.

# Thứ tự làm

**Bước 0 – Khảo sát.** Liệt kê route hiện có, component hiện có, hệ style, test hiện có. Lập bảng trong `FRONTEND-PROGRESS.md`: route ↔ frame Figma ↔ component React sẽ dùng ↔ trạng thái cần có ↔ API. Ghi các chênh lệch giữa thiết kế và dữ liệu API thật.

**Bước 1 – Token & Tailwind CSS.** Cài đặt Tailwind CSS vào `frontend/`, chuyển variables Figma thành biến CSS trong `tokens.css` theo `tokens.md` và map toàn bộ vào Tailwind theme (màu semantic, khoảng cách, bo góc, bóng gồm cả `shadow-raised`, cỡ chữ gồm cả `Display XL` / `Number XL` theo Q-60, line-height, chuyển động). Không còn mã màu rời trong code giao diện (trừ trong file token). Toàn bộ component ở Bước 2 và các trang ở Bước 3–4 viết bằng class Tailwind. Thêm quy tắc `font-variant-numeric: tabular-nums` (`tabular-nums`) cho mọi số tiền (Q-52), `prefers-reduced-motion`, focus ring rõ ràng.

**Bước 2 – Component nền** (khớp tên component Figma theo bảng trong `HANDOFF.md` mục 2 & 8): Button (mọi kiểu đều bo pill `radius/full` theo Q-66: Primary, Secondary, Text/Ghost, Danger; Size Md 48px / Sm 40px; Default, Hover, Focus, Disabled, Loading), Input, Password, Amount, Select, Link Paste Field (khối pill theo Q-67; Default, Focus, Error, Loading, Success; `showStore=false` ở MVP), Status Badge (chấm 6px, Q-42/Q-47), Money Track (4 bước, `showAllLabels` tắt ở mobile/thẻ hẹp theo Q-68), Card (quy tắc thẻ: viền 1px, bo 16px, không bóng; chỉ thẻ nổi có bóng), List Row (desktop một hàng, mobile hai tầng, hover, hành động icon), Balance Hero / Cashback Card (Full, Compact, Illustrative, Admin; `showHelpLink` ở thẻ Chờ xác nhận theo Q-71), Wallet Summary, Hero Cards, Stat Card, Action Item, Section Heading (icon tròn 32px), Page Header, Header (Khách, Thành viên; desktop/tablet theo Q-54 có avatar và menu; mobile thành viên không có nút ba gạch và chevron), Tab Bar mobile 5 tab, Sidebar admin (có khối phiên 2FA + Đăng xuất), Dialog (có slot `children`), Bottom Sheet (có slot `children`), Dropdown Menu (cho menu tài khoản và nút `⋯` bảng Admin 1024), Toast, Inline Banner/Hint (theo Q-51 đã cập nhật bởi Q-70: bỏ lời nhắc "đủ mức rút" khi đã có nút Rút tiền trong Balance Hero), Skeleton, Empty State, Error State, Stepper, FAQ Item, Footer. Mỗi component có test.

**Bước 3 – Mẫu trang** theo trang 03 - Patterns: Marketing, App-Tổng quan, App-Danh sách, App-Chi tiết, App-Form, Auth (chia đôi, khối navy), Admin.

**Bước 4 – Trang**, mỗi trang đủ trạng thái như Figma, theo thứ tự:
1. Auth: Đăng nhập, Đăng ký, Xác minh email, Quên mật khẩu, Đặt lại mật khẩu.
2. Homepage: khách (hero navy `Nhận lại 60% hoa hồng` Display XL theo Q-64, Hero Cards, 4 bước, Vì sao bạn yên tâm, Theo dõi hoàn tiền có ví minh họa + `Money Track`, Câu hỏi nhanh) và thành viên (dải chào gọn `"Chào mừng quay lại"`, Balance Hero, lời nhắc theo Q-70, Tổng quan của bạn `"Trong N link gần nhất"` chỉ với số liệu tính được từ `/me/links` theo Q-56, Link gần đây, khối Cách hoạt động ngắn), bottom sheet mời đăng ký khi khách dán link (`H-07`), giữ lại link đã dán sau đăng nhập (`H-06b`), dialog/sheet `"Vì sao tiền đang chờ?"` (`H-19`/`H-20`).
3. Link của tôi (`List Row`, khối Link vừa tạo có nút `Sao chép` Primary pill theo Q-73), Đơn hàng (bộ lọc, Xem thêm), Chi tiết đơn (`U-08` MVP dạng sheet mobile / panel desktop có `Money Track` theo Q-55 & Q-73; dòng thời gian đầy đủ thuộc Proposals).
4. Ví (một CTA `Rút tiền` duy nhất theo Q-70,弹窗 `"Vì sao tiền đang chờ?"` `U-17`), Rút tiền (2 cột desktop cân đáy, Balance Hero Compact ngoài thẻ form, đủ trạng thái lỗi nghiệp vụ, tính năng đang tắt khi `WITHDRAWALS_ENABLED=0`), Thêm tài khoản ngân hàng, Tài khoản (`U-12`, chỉ phần có API theo Q-50).
5. Admin: MFA, Tổng quan (`Việc cần xử lý`), Người dùng, Đơn hàng, Đơn mồ côi, Rút tiền (một nút Primary `Sm` mỗi hàng theo Q-74, bản 1024 dùng menu `⋯`; dialog Duyệt/Từ chối/Báo lỗi/Đánh dấu đã chuyển/Xem số tài khoản/Xem mã giao dịch theo Q-59; tên trạng thái theo Q-47; thao tác cần phiên TOTP còn hiệu lực theo Q-46, hiển thị dialog/chuyển nhập lại TOTP khi API báo hết phiên), Cờ gian lận, Đối soát, Sức khỏe, Cookie Shopee (các bảng A-03/A-06/A-07/A-08 dùng nút `Sm` theo Q-75).
6. System States: 404, lỗi chung, mất mạng, hết phiên, bảo trì, trang điều khoản và quyền riêng tư (bản nháp), và trang tĩnh `/support`.

**Bước 5 – Chuyển động** theo Motion Spec: phản hồi nút, toast, dialog, bottom sheet, sao chép link, skeleton; tắt khi `prefers-reduced-motion`.

# Nghiệm thu mỗi trang (bắt buộc trước khi sang trang sau)

- Chạy app ở chế độ dev với dữ liệu thật hoặc dữ liệu test trên DB dev (không gọi Shopee thật).
- Dùng Playwright chụp ở 1440, 768 và 390; đối chiếu với ảnh trong `docs/design/reference/` (hoặc gọi `get_screenshot` của Figma cho frame tương ứng nếu ảnh trong `reference/` là bản trước v4); đặt hai ảnh cạnh nhau và tự so: bố cục, khoảng cách, cỡ chữ, màu, trạng thái. Sửa đến khi khớp hoặc ghi rõ lý do lệch (do dữ liệu thật khác dữ liệu mẫu).
- Kiểm tra: không tràn ngang ở 390; vùng chạm ≥ 44px; điều hướng bằng bàn phím và focus thấy rõ; tương phản đạt AA; tiêu đề trang và nhãn form có ý nghĩa cho trình đọc màn hình.
- Lưu ảnh so sánh vào `docs/design/compare/<route>-<viewport>.png` (đã che dữ liệu nhạy cảm) và đánh dấu trang đó xong trong `FRONTEND-PROGRESS.md`.
- Nếu có skill Impeccable: chạy `critique` cho trang đó, sửa các mục P0/P1.

# Kết thúc

- Chạy toàn bộ gate hai lần liên tiếp (`vitest`, `tsc`, `lint`, `build`, `make test`).
- Cập nhật `docs/design/HANDOFF.md` (cột trạng thái đã dựng), `FRONTEND-PROGRESS.md`, `DECISIONS.md`.
- Push nhánh `ui/v3`. Báo cáo: danh sách trang đã dựng và trạng thái; số test trước/sau; các chỗ lệch thiết kế còn lại và lý do; Q-xx mới; việc chưa làm. Dừng chờ tôi duyệt; KHÔNG tự merge vào `main`.

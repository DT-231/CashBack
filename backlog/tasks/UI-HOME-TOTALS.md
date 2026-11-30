# UI-HOME-TOTALS — Tổng quan (U-13): dùng tổng thật từ API
## Luật chung frontend-v3 (đọc trước)
- Đọc docs/design/briefs/frontend-v3.md (mục Ràng buộc), docs/design/HANDOFF.md §2,§8, docs/design/tokens.md, docs/design/lessons-v2.md. Ảnh tham chiếu: docs/design/reference/<thư-mục>/<node-id>.png (bảng tra reference/INDEX.md; ảnh chưa ghi "v4 refresh" là bản cũ về nút/logo: nút luôn pill, logo dùng /brand/*.svg qua components/Logo.tsx).
- CHỈ sửa lớp trình bày. KHÔNG sửa backend/, frontend/src/lib/bff/*, next.config.ts, lib/api-client.ts, lib/types.ts, tests/ui-rules.test.ts, components/ui/index.tsx (muốn thêm component dùng chung thì tạo file mới ngay trong thư mục task của bạn).
- **TAILWIND BẮT BUỘC (Q-78):** viết toàn bộ giao diện bằng class Tailwind theo `@theme` trong src/app/tokens.css (`bg-primary`, `text-heading`, `text-body-sm`, `border-border`, `rounded-lg`, `shadow-raised`, `tabular-nums`…). CẤM: tạo file CSS rời (`*.css`), sửa globals.css/tokens.css, mã hex (`#…`, `bg-[#…]`, `text-[#…]`), `style={{color…}}`. Màu, bo góc, bóng chỉ qua class đã map. Số tiền luôn có `tabular-nums`. Icon: lucide-react.
- **FILE CẤM SỬA (script sẽ chặn commit):** `frontend/src/components/ui/**`, `frontend/src/app/tokens.css`, `frontend/src/app/globals.css`, `frontend/src/lib/**`, `frontend/next.config.ts`. Thiếu component dùng chung thì ghi vào báo cáo, Claude sẽ làm; không tự tạo bản sao.
- **TEST THEO HÀNH VI/A11Y:** kiểm bằng role, tên truy cập, `aria-invalid/busy/disabled/current`, nội dung (`getByRole('button',{name})`). KHÔNG assert tên class Tailwind.
- Dùng components/ui (Button variant/size/loading, TextField, Alert, StatusBadge, MoneyTrack, Dialog, BottomSheet, Skeleton, EmptyState, CopyButton) và components/Logo.tsx. Icon: lucide-react.
- Giữ NGUYÊN hành vi và mọi khẳng định trong test hiện có (gọi API, lỗi, chống bấm đúp, điều hướng); test vỡ vì markup thì sửa test nhưng giữ khẳng định hành vi. Component mới có test. Không hard-code số liệu mẫu Figma.
- Gate trong thư mục frontend: npm test, npx tsc --noEmit, npm run build đều xanh. Không commit.
- Gate trong frontend: npm test, npx tsc --noEmit, npm run build đều xanh. Không commit.
Phạm vi file: frontend/src/features/wallet/*, frontend/src/features/withdraw/*, frontend/src/features/account/* (mới) + frontend/src/app/(member)/account/page.tsx (mới), CSS riêng trong từng thư mục. Không sửa layout.
## API đã có (backend + BFF xong, KHÔNG sửa `lib/`, đã có trong `api` của `lib/api-client.ts` và `lib/types.ts`)
- `api.changePassword({current_password,new_password})` -> `{ok:true}`; lỗi `ApiError` code `wrong_password` (400), `password_unchanged` (400), 422 (mật khẩu mới < 10 ký tự), 429 `rate_limited`. Thành công: các thiết bị khác bị đăng xuất, phiên này giữ nguyên (BFF tự đổi cookie).
- `api.logoutAll()` -> void. Thành công thì phiên này CŨNG hết hạn: gọi xong chuyển `router.replace("/login")`. Lỗi: hiện Alert, KHÔNG chuyển trang.
- `api.me()` có `email_verified?: boolean`.
- `api.setDefaultBankAccount(id)`, `api.deleteBankAccount(id)`; `BankAccountOut.is_default?: boolean`. Xóa lỗi 409 code `bank_account_in_use` ("Tài khoản đang gắn với yêu cầu rút chưa xong"), 404 thì tải lại danh sách.
- `api.wallet()` có `paid_total_vnd?: number` (tổng đã nhận, từ sổ cái; UI KHÔNG tự cộng). `api.linkSummary()` -> `{total_links,total_clicks}` (tổng của TẤT CẢ link).

Phạm vi file: CHỈ `frontend/src/features/home/*` (HomePage.tsx, HomePage.test.tsx) và `frontend/src/features/wallet/*` nếu cần hiện "Tổng đã nhận" ở Ví. Không đụng features khác.
Việc:
1. Home thành viên, khối "Tổng quan của bạn": thay `links.length` và tổng click tính từ 50 link gần nhất bằng `api.linkSummary()` (`total_links`, `total_clicks`). Bỏ dòng "Trong N link gần nhất". Thêm thẻ "Tổng đã nhận" = `wallet.paid_total_vnd` (formatVnd; chỉ hiện khi có giá trị số; 0 hiện "0 ₫"). Gọi `api.linkSummary()` song song với wallet/myLinks; nếu riêng linkSummary lỗi thì chỉ ẩn khối tổng quan link (không hỏng trang, các khối khác vẫn hiện). Danh sách link gần đây giữ nguyên.
2. Trang Ví (`features/wallet`): nếu `paid_total_vnd` là số, thêm một dòng/thẻ "Tổng đã nhận" cạnh các thẻ số dư, cùng kiểu thẻ hiện có. UI không tự cộng gì.
Test: tổng lấy từ API dù danh sách chỉ có 2 link (total_links=120 hiện 120); linkSummary lỗi thì trang vẫn hiện số dư; paid_total 0 và undefined; Ví hiện/ẩn "Tổng đã nhận". Giữ mọi test cũ.

# UI-ADMIN-SEARCH-SYNC — Admin: tìm đơn theo mã; Thành viên: SyncBanner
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
## API đã có (không sửa `lib/`)
- `api.adminOrders({ q, status, source, limit, offset })`: `q` tìm theo mã đơn (chứa chuỗi, không phân biệt hoa thường), backend yêu cầu 3 đến 64 ký tự (ngắn hơn trả 422).
- `api.syncStatus()` -> `{ healthy: boolean }` (thành viên). Banner `SyncBanner` có sẵn trong `components/ui` (`state="stale"`; KHÔNG truyền `ageHours`, thành viên không được biết chi tiết nội bộ).
Phạm vi file: CHỈ `frontend/src/features/admin/OrdersPage.tsx` + `OrdersPage.test.tsx`, và `frontend/src/app/(member)/layout.tsx` + `frontend/tests/ui/layout.test.tsx`. Không đụng gì khác.
Việc:
1. Admin Đơn hàng: ô "Tìm theo mã đơn" (label truy cập, nút "Tìm", Enter gửi). Dưới 3 ký tự: lỗi "Nhập ít nhất 3 ký tự" ngay phía client, KHÔNG gọi API. Tìm giữ nguyên bộ lọc trạng thái/nguồn đang chọn; "Xem thêm" giữ `q`; có nút "Xóa tìm kiếm" khi đang tìm. Không có kết quả: "Không có đơn nào khớp". Chống bấm đúp, giữ nguyên hành vi/test cũ.
2. Thành viên layout: gọi `api.syncStatus()` một lần sau khi `ready` (cùng lúc với tải số dư, lỗi thì BỎ QUA im lặng, không chặn gì). Nếu `healthy === false` hiện `<SyncBanner state="stale" />` ngay dưới header (trong luồng, không che nội dung). Test: healthy=true không hiện; false hiện; lỗi API không hiện và layout vẫn dựng; không hiện ageHours. Cập nhật mock `api` trong `tests/ui/layout.test.tsx` có `syncStatus`.

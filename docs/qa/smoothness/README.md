# QA-022 — Độ mượt khi chuyển trang (TRƯỚC / SAU)

Đo bằng Playwright + Chrome thật (thanh cuộn cổ điển 15 px, không ẩn), build production, API MOCK=1, dữ liệu seed. Video: `before/*.webm`, `after/*.webm`; số liệu thô: `*/*.json`. Tái hiện: `SMOOTH_PHASE=after ALLOW_E2E=1 ./scripts/e2e.sh smoothness` (bộ đo ở `frontend/e2e/smooth.ts`).

Cột: **CLS** (layout-shift, PerformanceObserver) · **Mềm** = chuyển trang không tải lại tài liệu · **Header giữ** = cùng phần tử header sau khi đổi trang (không unmount/remount) · **Trắng/Đang tải** = ms không có header + ms còn dòng “Đang tải tài khoản…” · **Cuộn lệch** = px thay đổi bề rộng khung nhìn do thanh cuộn · **Ổn định** = ms từ lúc bấm tới khi hết skeleton và DOM yên 300 ms (máy local, API mock: chỉ so sánh tương đối).

> Bước *Khách → Đăng nhập* và *Gửi form đăng nhập* đi qua ranh giới khu vực (trang chủ khách → khu đăng nhập → thành viên) nên header khác nhau là đúng thiết kế, không tính “giữ header”.

> ⁽¹⁾ CLS thô của *Khách → Đăng nhập* ở 390 (0,51) và 1440 sau-chưa-lọc (0,43) là do **footer trang chủ bị gỡ** khi rời trang (shift có `currentRect` rỗng), không phải nội dung bị đẩy. Bộ đo SAU bỏ loại shift này; bản TRƯỚC giữ số thô.

## Thành viên · 1440

| Bước | CLS trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|
| Khách → Đăng nhập | 0.000 → **0.000** | ✓ → ✓ | ✗ → ✗ | 0/0 → 0/0 | 15 → 0 | 76 → 91 |
| Gửi form đăng nhập | 0.000 → **0.000** | ✓ → ✓ | ✗ → ✗ | 17/50 → 0/50 | 0 → 0 | 293 → 404 |
| → Trang chủ thành viên | 0.338 → **0.000** | ✗ → ✓ | ✗ → ✗ | 0/49 → 0/50 | 15 → 0 | 128 → 140 |
| Trang chủ → Ví | 0.140 → **0.000** | ✗ → ✓ | ✗ → ✗ | 10/60 → 0/33 | 15 → 0 | 224 → 107 |
| Ví → Rút tiền | 0.028 → **0.000** | ✗ → ✓ | ✗ → ✓ | 2/102 → 0/50 | 15 → 0 | 179 → 111 |
| Rút tiền → Đơn hàng | 0.068 → **0.000** | ✗ → ✓ | ✗ → ✓ | 20/36 → 0/17 | 0 → 0 | 124 → 75 |
| Đơn hàng → Tài khoản | 0.141 → **0.000** | ✗ → ✓ | ✗ → ✓ | 11/44 → 0/17 | 15 → 0 | 109 → 74 |

## Thành viên · 390

| Bước | CLS trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|
| Khách → Đăng nhập | 0.512⁽¹⁾ → **0.000** | ✓ → ✓ | ✗ → ✗ | 0/0 → 0/0 | 15 → 0 | 107 → 94 |
| Gửi form đăng nhập | 0.000 → **0.000** | ✓ → ✓ | ✗ → ✗ | 0/17 → 0/33 | 15 → 0 | 142 → 192 |
| → Trang chủ thành viên | 0.542 → **0.000** | ✗ → ✓ | ✗ → ✗ | 0/43 → 0/33 | 0 → 0 | 143 → 108 |
| Trang chủ → Ví | 0.200 → **0.000** | ✗ → ✓ | ✗ → ✗ | 8/25 → 0/33 | 15 → 0 | 123 → 112 |
| Ví → Rút tiền | 0.124 → **0.000** | ✗ → ✓ | ✗ → ✓ | -2/31 → 0/17 | 15 → 0 | 123 → 78 |
| Rút tiền → Đơn hàng | 0.097 → **0.000** | ✗ → ✓ | ✗ → ✓ | 1/34 → 0/50 | 15 → 0 | 106 → 125 |
| Đơn hàng → Tài khoản | 0.316 → **0.000** | ✗ → ✓ | ✗ → ✓ | 12/29 → 0/17 | 15 → 0 | 94 → 72 |

## Admin · 1440

| Bước | CLS trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|
| Tổng quan → Rút tiền | 0.026 → **0.000** | ✗ → ✓ | ✗ → ✓ | 23/73 → 0/17 | 15 → 0 | 159 → 123 |
| Mở chi tiết yêu cầu rút | 0.000 → **0.000** | ✓ → ✓ | ✓ → ✓ | 0/0 → 0/0 | 0 → 0 | -259 → 0 |
| Rút tiền → Đơn hàng | 0.022 → **0.000** | ✗ → ✓ | ✗ → ✓ | 15/48 → 0/33 | 0 → 0 | 106 → 103 |

## Admin · 390

| Bước | CLS trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|
| Tổng quan → Rút tiền | 0.044 → **0.000** | ✗ → ✓ | ✗ → ✓ | 8/75 → 0/33 | 15 → 0 | 157 → 140 |
| Mở chi tiết yêu cầu rút | 0.000 → **0.000** | ✓ → ✓ | ✓ → ✓ | 0/0 → 0/0 | 0 → 0 | -264 → 0 |
| Rút tiền → Đơn hàng | 0.038 → **0.000** | ✗ → ✓ | ✗ → ✓ | 16/50 → 0/17 | 15 → 0 | 136 → 83 |
## Nguyên nhân gốc và cách sửa

| Nguyên nhân (đã đo) | Sửa |
|---|---|
| Mọi liên kết nội bộ ở header, tab bar, menu tài khoản, sidebar admin, trang Ví/Tài khoản/đăng nhập là `<a href>` ⇒ **tải lại cả tài liệu** (0/… bước “mềm”), remount layout, gọi lại `/me`, trắng rồi mới vẽ | Đổi sang `next/link` (prefetch mặc định ở production) |
| Layout thành viên/admin trả về một dòng “Đang tải tài khoản…” thay cả trang cho đến khi `/me` xong ⇒ header biến mất rồi hiện, nội dung bị đẩy (CLS 0,34–0,54) | Header, tab bar, sidebar có ngay từ lần vẽ đầu; chỉ vùng nội dung giữ chỗ `min-h-[60vh]`; số dư có chỗ giữ sẵn, avatar không nháy “?” |
| Thanh cuộn 15 px xuất hiện/biến mất giữa trang ngắn và dài ⇒ cả trang lệch ngang | `html { overflow-y: scroll }` (`scrollbar-gutter: stable` một mình không đủ ở Chrome) |
| Header khu đăng nhập nằm trong từng trang | Route group `(auth)` + `layout.tsx` dùng `AuthLayout` |
| Không có hiệu ứng vào | `template.tsx` + `.animate-route` 160 ms; tắt hẳn khi reduced-motion |
| Font: `display: swap` có thể đổi chữ sau khi hiện | `display: "optional"` (font đã preload và có fallback chỉnh size-adjust) |

## Chưa làm / giới hạn
- Trang chủ `/` tự vẽ header riêng (cùng một trang cho khách và thành viên) nên Trang chủ → Ví vẫn đổi header (CLS 0, mềm). Muốn giữ nguyên header cần đưa `/` vào layout thành viên: đụng cấu trúc trang chủ, chưa làm.
- Bố cục skeleton từng trang đã đủ để CLS = 0 trong các luồng đo; chưa viết `loading.tsx` vì các trang là client component tự tải dữ liệu (không có Suspense của route để hiện `loading.tsx`).
- Số “Ổn định” là máy local + API mock, không phải thời gian người dùng thật.
- Bộ đo bỏ shift chỉ do node bị gỡ (chú thích ⁽¹⁾).
- Video lưu `.webm` (Playwright ffmpeg, đã tải một lần bằng `npx playwright install ffmpeg`).

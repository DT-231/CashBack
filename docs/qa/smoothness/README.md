# QA-022 — Độ mượt khi chuyển trang (TRƯỚC / SAU)

Đo bằng Playwright + Chrome thật (thanh cuộn cổ điển 15 px, không ẩn), build production, API MOCK=1, dữ liệu seed. **Cả hai cột đo bằng cùng một bộ đo** (`frontend/e2e/smooth.ts`, cùng kịch bản). Cột TRƯỚC đo lại trên commit `f8147ca` (trước QA-022) trong một worktree riêng. Video: `before/*.webm`, `after/*.webm`; số thô: `*/*.json`. Tái hiện: `SMOOTH_PHASE=after ALLOW_E2E=1 ./scripts/e2e.sh smoothness`.

**Hai cách tính CLS, ghi cho cả hai cột:** *thô* = mọi layout-shift không do thao tác; *lọc* = bỏ shift mà mọi nguồn chỉ là **node bị gỡ** (`currentRect` rỗng). Chỉ khác nhau ở bước “Khách → Đăng nhập” (xem mục Footer). Ngưỡng của e2e dùng số lọc.

Cột khác: **Mềm** = đổi trang không tải lại tài liệu · **Header giữ** = đúng phần tử header cũ còn sau khi đổi trang · **Trắng/Đang tải** = ms không có header / ms còn dòng “Đang tải tài khoản…” · **Cuộn lệch** = px bề rộng khung nhìn đổi do thanh cuộn · **Ổn định** = ms từ lúc bấm tới khi hết skeleton và DOM yên 300 ms (máy local, API mock: chỉ so sánh tương đối; mỗi lần chạy lệch vài chục ms).

> Bước *Khách → Đăng nhập* và *Gửi form đăng nhập* đi qua ranh giới layout (trang chủ khách → khu đăng nhập → thành viên) nên header khác là đúng thiết kế.

> Số TRƯỚC của bước “Khách → Đăng nhập” ở 1440 dao động giữa các lần đo (0 và 0,47: phụ thuộc thanh cuộn/font kịp tải hay chưa); bảng dưới là lần đo lại ngày này.

## Thành viên · 1440

| Bước | CLS thô trước → sau | CLS lọc trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|---|
| Khách → Đăng nhập | 0.472 → **0.000** | 0.472 → **0.000** | ✓ → ✓ | ✗ → ✗ | 0/0 → 0/0 | 15 → 0 | 86 → 227 |
| Gửi form đăng nhập | 0.000 → **0.000** | 0.000 → **0.000** | ✓ → ✓ | ✗ → ✗ | 17/50 → 0/33 | 0 → 0 | 262 → 222 |
| → Trang chủ thành viên | 0.338 → **0.000** | 0.338 → **0.000** | ✗ → ✓ | ✗ → ✓ | 0/69 → 0/50 | 15 → 0 | 180 → 143 |
| Trang chủ → Ví | 0.152 → **0.000** | 0.152 → **0.000** | ✗ → ✓ | ✗ → ✓ | 1/51 → 0/17 | 15 → 0 | 129 → 75 |
| Ví → Rút tiền | 0.054 → **0.000** | 0.054 → **0.000** | ✗ → ✓ | ✗ → ✓ | 2/35 → 0/50 | 15 → 0 | 114 → 111 |
| Rút tiền → Đơn hàng | 0.068 → **0.000** | 0.068 → **0.000** | ✗ → ✓ | ✗ → ✓ | 3/37 → 0/17 | 0 → 0 | 97 → 79 |
| Đơn hàng → Tài khoản | 0.138 → **0.000** | 0.138 → **0.000** | ✗ → ✓ | ✗ → ✓ | 12/29 → 0/17 | 15 → 0 | 97 → 78 |
| Tài khoản → Trang chủ | 0.338 → **0.000** | 0.338 → **0.000** | ✗ → ✓ | ✗ → ✓ | 0/52 → 0/33 | 15 → 0 | 145 → 93 |
| Trang chủ → Đơn hàng | 0.031 → **0.000** | 0.031 → **0.000** | ✗ → ✓ | ✗ → ✓ | 4/37 → 0/17 | 0 → 0 | 97 → 74 |

## Thành viên · 390

| Bước | CLS thô trước → sau | CLS lọc trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|---|
| Khách → Đăng nhập | 0.512 → **0.513** | 0.000 → **0.000** | ✓ → ✓ | ✗ → ✗ | 0/0 → 0/0 | 15 → 0 | 70 → 308 |
| Gửi form đăng nhập | 0.000 → **0.000** | 0.000 → **0.000** | ✓ → ✓ | ✗ → ✗ | 17/33 → 0/17 | 15 → 0 | 147 → 156 |
| → Trang chủ thành viên | 0.542 → **0.000** | 0.542 → **0.000** | ✗ → ✓ | ✗ → ✓ | 0/72 → 0/17 | 0 → 0 | 644 → 92 |
| Trang chủ → Ví | 0.200 → **0.000** | 0.200 → **0.000** | ✗ → ✓ | ✗ → ✓ | 15/49 → 0/17 | 15 → 0 | 130 → 77 |
| Ví → Rút tiền | 0.070 → **0.000** | 0.070 → **0.000** | ✗ → ✓ | ✗ → ✓ | 6/39 → 0/17 | 15 → 0 | 97 → 88 |
| Rút tiền → Đơn hàng | 0.156 → **0.000** | 0.156 → **0.000** | ✗ → ✓ | ✗ → ✓ | 5/22 → 0/17 | 15 → 0 | 79 → 90 |
| Đơn hàng → Tài khoản | 0.316 → **0.000** | 0.316 → **0.000** | ✗ → ✓ | ✗ → ✓ | 7/23 → 0/17 | 15 → 0 | 76 → 89 |
| Tài khoản → Trang chủ | 0.542 → **0.000** | 0.542 → **0.000** | ✗ → ✓ | ✗ → ✓ | 0/22 → 0/33 | 0 → 0 | 96 → 92 |
| Trang chủ → Đơn hàng | 0.156 → **0.000** | 0.156 → **0.000** | ✗ → ✓ | ✗ → ✓ | 6/23 → 0/0 | 15 → 0 | 81 → 76 |

## Admin · 1440

| Bước | CLS thô trước → sau | CLS lọc trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|---|
| Tổng quan → Rút tiền | 0.026 → **0.000** | 0.026 → **0.000** | ✗ → ✓ | ✗ → ✓ | 17/33 → 0/17 | 15 → 0 | 121 → 89 |
| Mở chi tiết yêu cầu rút | 0.000 → **0.000** | 0.000 → **0.000** | ✓ → ✓ | ✓ → ✓ | 0/0 → 0/0 | 0 → 0 | 0 → 0 |
| Rút tiền → Đơn hàng | 0.022 → **0.000** | 0.022 → **0.000** | ✗ → ✓ | ✗ → ✓ | -2/15 → 0/17 | 0 → 0 | 74 → 73 |

## Admin · 390

| Bước | CLS thô trước → sau | CLS lọc trước → sau | Mềm | Header giữ | Trắng/Đang tải (ms) | Cuộn lệch (px) | Ổn định (ms) |
|---|---|---|---|---|---|---|---|
| Tổng quan → Rút tiền | 0.044 → **0.000** | 0.044 → **0.000** | ✗ → ✓ | ✗ → ✓ | 4/54 → 0/17 | 15 → 0 | 139 → 101 |
| Mở chi tiết yêu cầu rút | 0.000 → **0.000** | 0.000 → **0.000** | ✓ → ✓ | ✓ → ✓ | 0/0 → 0/0 | 0 → 0 | 0 → 0 |
| Rút tiền → Đơn hàng | 0.038 → **0.000** | 0.038 → **0.000** | ✗ → ✓ | ✗ → ✓ | 5/22 → 0/17 | 15 → 0 | 74 → 87 |

## Footer biến mất: artefact đo hay CLS thật?
Số thô còn lại duy nhất sau sửa là *Khách → Đăng nhập* ở 390 (0,51). Nguồn duy nhất của shift là `footer` của trang chủ, `previousRect` y=412 cao 432 px, `currentRect` = 0×0, tức **node bị gỡ**, không phải nội dung bị đẩy. Khung hình trích từ video SAU (`after/frames-khach-dang-nhap-390/`): `t0.4.png` là trang chủ, `t0.5.png` là form đăng nhập đang mờ vào. Cả trang được thay trong **một khung hình**, không có phần tử nào dịch chuyển. Kết luận: artefact của định nghĩa layout-shift khi thay cả trang, người dùng không thấy lệch; không có gì để sửa. Nếu vẫn muốn con số thô bằng 0 thì cần bỏ footer khỏi khung nhìn lúc rời trang, không có lợi cho người dùng.

## Nguyên nhân gốc và cách sửa

| Nguyên nhân (đã đo) | Sửa |
|---|---|
| Mọi liên kết nội bộ ở header, tab bar, menu tài khoản, sidebar admin, Ví/Tài khoản/đăng nhập là `<a href>` ⇒ **tải lại cả tài liệu**, remount layout, gọi lại `/me`, trắng rồi mới vẽ | Đổi sang `next/link` (prefetch mặc định ở production) |
| Layout thành viên/admin trả một dòng “Đang tải tài khoản…” thay cả trang cho đến khi `/me` xong ⇒ header biến mất rồi hiện, nội dung bị đẩy (CLS 0,34–0,54) | Header, tab bar, sidebar có ngay từ lần vẽ đầu; chỉ vùng nội dung giữ chỗ `min-h-[60vh]`; số dư có chỗ giữ sẵn |
| Trang chủ `/` tự vẽ header riêng ⇒ Trang chủ ↔ Ví đổi header | `/` chuyển vào route group `(member)`: **một layout** cho `/` và khu thành viên. Khách ở `/` thấy `GuestHeader` (không tab bar, không bị chuyển về /login); thành viên thấy `MemberHeader`; trong lúc chưa biết là khung rỗng cao 64 px để không nháy |
| Thanh cuộn 15 px lúc có lúc không ⇒ cả trang lệch ngang | `html { overflow-y: scroll }` (`scrollbar-gutter: stable` một mình không đủ ở Chrome) |
| Header khu đăng nhập nằm trong từng trang | Route group `(auth)` + `layout.tsx` |
| Không có hiệu ứng vào | `template.tsx` + `.animate-route` 160 ms; tắt hẳn khi reduced-motion |
| Font `swap` đổi chữ sau khi hiện | `display: "optional"` + `adjustFontFallback: true` (đặt tường minh) |

## Font dự phòng (font `optional` chưa kịp tải)
Chặn toàn bộ `/_next/static/media/**` rồi chụp trang chủ và đăng nhập ở 1440 và 390: `font-fallback/*-du-phong.png` (so với `*-font-that.png`). Dấu tiếng Việt hiển thị đúng (ă â ê ô ơ ư đ và các dấu), không tràn ngang, chiều cao trang lệch dưới 12% so với font thật (e2e `font-fallback.spec.ts`, chạy lại với `FONT_SHOTS=1` để chụp ảnh). Fallback là Arial với `size-adjust` 110%.
Phát hiện thêm khi xem ảnh: header khách ở ≥1024 hiện “Cách nhậnhoàn tiền”, “Câu hỏithường gặp” (mất dấu cách giữa hai phần tử flex), lỗi có từ trước, độc lập với font. Đã sửa ở `GuestHeader`.

## Giới hạn
- `loading.tsx` chưa viết: các trang là client component tự tải dữ liệu nên route không có Suspense để hiện nó; skeleton trong trang đủ giữ CLS = 0 ở các luồng đo.
- Số “Ổn định” là máy local + API mock, không phải thời gian người dùng thật.
- Trang chủ gọi `/me` hai lần (layout và `HomePage`); chưa gộp.
- Video `.webm` ghi bằng ffmpeg của Playwright (`npx playwright install ffmpeg`, bản này không có bộ lọc tile/fps nên khung hình trích từng tấm).

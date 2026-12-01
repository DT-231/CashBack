# QA-023…031 — Chuyển động và "nhảy bố cục khi tương tác" (TRƯỚC / SAU)

Đo bằng Playwright + Chrome thật (thanh cuộn cổ điển, build production, API MOCK=1, dữ liệu seed), `prefers-reduced-motion: reduce` để vị trí đo là vị trí bố cục thật (hiệu ứng transform không lẫn vào). Bộ đo: `frontend/e2e/motion.ts`. Cả hai cột dùng CÙNG bộ đo và cùng kịch bản (`frontend/e2e/motion.spec.ts`, `landing.spec.ts`); cột TRƯỚC chạy trên `main` (a59fed6) trước khi sửa. Video: `before/*.webm`, `after/*.webm`. Số thô: `*/*.json`. Tái hiện: `MOTION_PHASE=after ALLOW_E2E=1 ./scripts/e2e.sh motion.spec.ts landing.spec.ts`.

**Hai cách tính CLS.** *Chuẩn* = layout-shift không nằm trong 500 ms sau một thao tác (số của trình duyệt/Web Vitals). *Kể cả sau bấm* = cộng cả shift ngay sau cú bấm. Các lỗi này đều xảy ra NGAY SAU một cú bấm nên số chuẩn luôn là 0 và che mất lỗi; vì vậy bộ đo của ta cộng cả hai và kiểm thêm **vị trí**: phần tử nằm TRÊN hoặc BÊN CẠNH chỗ nội dung mới chèn vào phải đứng yên (chỉ phần phía dưới được đi theo).

**Quy tắc.** Thao tác chỉ HIỆN THÊM nội dung người dùng vừa yêu cầu (lỗi dưới ô, kết quả tạo link, mở FAQ, lọc danh sách) được đẩy phần phía dưới (trần 0,25, thực đo nhỏ hơn nhiều, ghi ở bảng); kết quả tạo link và vùng chèn trượt xuống mượt (`Expand`) thay vì nhảy. Mọi thao tác còn lại (toast, menu, dialog, tải xong dữ liệu) phải < 0,05.

## LCP trang chủ khách (1440, trung vị 5 lần)
| | Các lần (ms) | Trung vị |
|---|---|---|
| Trước | 96, 104, 108, 116, 168 | **108 ms** |
| Sau | 88, 88, 92, 92, 100 | **92 ms** |

Tiêu đề hero chỉ trượt (không bắt đầu ở opacity 0) nên chữ chính vẫn thấy ngay. Ngân sách của e2e: trước + 100 ms.

## Kích thước JS (First Load JS, gzip, `next build`)
| Route | Trước | Sau |
|---|---|---|
| `/` | 120 kB | **122 kB** (+2 kB, không thư viện mới; ngân sách +15 kB) |
| `/login` | 116 kB | 117 kB |
| `/wallet` | 116 kB | 119 kB |
| `/links` | 116 kB | 119 kB |
| shared | 103 kB | 103 kB |

Số đầy đủ: `before/build.txt`, `after/build.txt`.

## CLS theo từng tương tác
> Cột TRƯỚC được đo bằng bản đầu của bộ đo (chưa loại chính nút vừa bấm tự đổi nhãn/độ rộng và chưa dung sai 16 px của khoảng cách liền kề), nên dòng "Sao chép link: toast … có" là do nút `Sao chép → Đã sao chép` đổi độ rộng, không phải lỗi bố cục. Các dòng "có → không" thật sự: ô dán ở hero (cột phải bị đẩy 33–45 px ở 1440), bốn form đăng nhập/đăng ký/quên/đặt lại (cả khối form nhảy 14–38 px vì căn giữa dọc), banner xác minh ở 390 (90 px).

### 1440

| Tương tác | CLS (kể cả shift ngay sau bấm) trước → sau | CLS chuẩn trước → sau | Phần tử trên/bên cạnh bị đẩy, trước → sau |
|---|---|---|---|
| Banner xác minh: bấm gửi lại (hiện kết quả) | 0.032 → **0.000** | 0.000 → **0.000** | không → **không** |
| Rút tiền: lỗi form | 0.001 → **0.001** | 0.000 → **0.000** | không → **không** |
| Thêm ngân hàng: lỗi form | 0.008 → **0.008** | 0.000 → **0.000** | không → **không** |
| Hero: hiện lỗi ô dán link | 0.012 → **0.003** | 0.000 → **0.000** | có → **không** |
| Hero: ẩn lỗi khi gõ | 0.012 → **0.003** | 0.012 → **0.003** | có → **không** |
| Hero: lỗi link sai định dạng | 0.016 → **0.003** | 0.000 → **0.000** | có → **không** |
| FAQ: mở | 0.014 → **0.014** | 0.000 → **0.000** | không → **không** |
| FAQ: đóng | 0.014 → **0.014** | 0.000 → **0.000** | không → **không** |
| Dialog: mở | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Dialog: đóng | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Form Đăng nhập: hiện lỗi | 0.004 → **0.004** | 0.000 → **0.000** | có → **không** |
| Form Đăng ký: hiện lỗi | 0.004 → **0.003** | 0.000 → **0.000** | có → **không** |
| Form Quên mật khẩu: hiện lỗi | 0.001 → **0.000** | 0.000 → **0.000** | có → **không** |
| Form Đặt lại mật khẩu: hiện lỗi | 0.003 → **0.002** | 0.000 → **0.000** | có → **không** |
| Link: hiện lỗi ô dán | 0.006 → **0.004** | 0.000 → **0.000** | không → **không** |
| Link: tạo thành công (kết quả hiện) | 0.096 → **0.085** | 0.006 → **0.004** | không → **không** |
| Sao chép link: toast | 0.000 → **0.000** | 0.000 → **0.000** | có → **không** |
| Menu tài khoản: mở | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Menu tài khoản: đóng | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Đơn hàng: đổi bộ lọc | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Đơn hàng: đổi bộ lọc lại | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Tài khoản: lỗi đổi mật khẩu | 0.007 → **0.007** | 0.000 → **0.000** | không → **không** |
| Ví: đang tải → có dữ liệu | 0.091 → **0.003** | 0.091 → **0.003** | không → **không** |

### 390

| Tương tác | CLS (kể cả shift ngay sau bấm) trước → sau | CLS chuẩn trước → sau | Phần tử trên/bên cạnh bị đẩy, trước → sau |
|---|---|---|---|
| Banner xác minh: bấm gửi lại (hiện kết quả) | 0.078 → **0.000** | 0.000 → **0.000** | có → **không** |
| Rút tiền: lỗi form | 0.002 → **0.002** | 0.000 → **0.000** | không → **không** |
| Thêm ngân hàng: lỗi form | 0.047 → **0.047** | 0.000 → **0.000** | không → **không** |
| Hero: hiện lỗi ô dán link | 0.024 → **0.015** | 0.000 → **0.000** | không → **không** |
| Hero: ẩn lỗi khi gõ | 0.024 → **0.015** | 0.024 → **0.015** | không → **không** |
| Hero: lỗi link sai định dạng | 0.024 → **0.019** | 0.000 → **0.000** | không → **không** |
| FAQ: mở | 0.036 → **0.036** | 0.000 → **0.000** | không → **không** |
| FAQ: đóng | 0.036 → **0.036** | 0.000 → **0.000** | không → **không** |
| Bottom sheet: mở | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Bottom sheet: đóng | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Form Đăng nhập: hiện lỗi | 0.021 → **0.019** | 0.000 → **0.000** | có → **không** |
| Form Đăng ký: hiện lỗi | 0.019 → **0.016** | 0.000 → **0.000** | có → **không** |
| Form Quên mật khẩu: hiện lỗi | 0.006 → **0.002** | 0.000 → **0.000** | có → **không** |
| Form Đặt lại mật khẩu: hiện lỗi | 0.022 → **0.016** | 0.000 → **0.000** | có → **không** |
| Link: hiện lỗi ô dán | 0.023 → **0.007** | 0.000 → **0.000** | không → **không** |
| Link: tạo thành công (kết quả hiện) | 0.245 → **0.207** | 0.023 → **0.007** | không → **không** |
| Sao chép link: toast | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Menu tài khoản: mở | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Menu tài khoản: đóng | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Đơn hàng: đổi bộ lọc | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Đơn hàng: đổi bộ lọc lại | 0.000 → **0.000** | 0.000 → **0.000** | không → **không** |
| Tài khoản: lỗi đổi mật khẩu | 0.031 → **0.031** | 0.000 → **0.000** | không → **không** |
| Ví: đang tải → có dữ liệu | 0.171 → **0.007** | 0.171 → **0.007** | không → **không** |

## Bốn lỗi PO báo
| Lỗi | Trước | Sau | Test chặn hồi quy |
|---|---|---|---|
| QA-023 neo header | `Link` cuộn tức thì (Next tắt cuộn mượt khi đổi route), tiêu đề mục không có chỗ chừa, không đánh dấu mục, không focus | `scrollIntoView` mượt (nhảy thẳng khi giảm chuyển động), `section[id]{{scroll-margin-top: var(--header-height)+16px}}`, header dính, hash đổi bằng `pushState` (không tải lại), từ trang khác chuyển mềm rồi cuộn, `aria-current="location"` theo vị trí cuộn, focus vào tiêu đề | `landing.spec.ts` "QA-023" (4 test) |
| QA-024 lỗi ô dán đẩy cột phải | hiện lỗi: cột phải xuống 33 px (câu ngắn) / 45 px (link sai) ở 1440 | 0 px: lưới `lg:items-start`; lỗi gọn (`Alert compact`) | `landing.spec.ts` "QA-024" ×4 cỡ + `motion.spec.ts` |
| QA-025 hình tròn cắt vuông | `-right-24 -top-24 size-[420px]` trong khung `overflow-hidden` | hình tròn 340 px nằm trọn trong khung, không tổ tiên nào cắt | `landing.spec.ts` "QA-025" ×4 cỡ (1440/1280/1024/390) |
| QA-026 ngắt "hoa / hồng" | `Nhận lại 60% hoa hồng` ngắt tự do | `whitespace-nowrap` cho "60%" và "hoa hồng", `text-wrap: balance` cho mọi h1–h3; số tiền `tabular-nums` một dòng | `landing.spec.ts` "QA-026" ×4 cỡ |

## Đột biến (commit trước, phá, chạy đúng test, hoàn tác bằng `git stash`)
| Đột biến | Kết quả |
|---|---|
| Bỏ `scroll-margin-top` của `section[id]` | ĐỎ (`landing` QA-023) |
| Hero `lg:items-start` → `lg:items-center` | ĐỎ (`landing` QA-024) |
| Bỏ nhánh reduced-motion của cuộn neo | ĐỎ (`landing` "giảm chuyển động: nhảy thẳng") |
| Bỏ nhánh reduced-motion của hiện dần (JS + CSS) | ĐỎ (`landing` "giảm chuyển động: không có hoạt ảnh…") |
| Bỏ cụm `whitespace-nowrap` "hoa hồng" và `text-wrap: balance` | ĐỎ (`landing` QA-026) |
| Hình tròn trở lại `-right-24 -top-24` + `overflow-hidden` | ĐỎ (`landing` QA-025) |
| Form đăng nhập căn giữa dọc trở lại | ĐỎ (`motion` form đăng nhập: khối form nhảy) |
| Thông báo gửi lại email trở lại hộp trong dòng | ĐỎ (`motion` banner xác minh 390) |
Lần chạy đầu hai đột biến báo XANH: (1) `scroll-margin-top` vì test chỉ đo tiêu đề (đã có padding 64 px tự chừa chỗ), nay đo cả mép trên của mục đích; (2) QA-025 vì mẫu `-g` sai nên không test nào chạy. Cả hai đã sửa rồi chạy lại: ĐỎ.

## Video trước / sau (`before/*.webm`, `after/*.webm`)
| Kịch bản | Tệp |
|---|---|
| Trang chủ cuộn từ đầu tới cuối, bấm neo header, hiện lỗi ô dán link (1440) | `video-home-cuon-neo-loi-1440.webm` |
| Tạo link, sao chép, ví (đã đăng nhập, 1440) | `video-tao-link-vi-1440.webm` |
| Khách: hero, FAQ, dialog/sheet, form lỗi (1440, 390) | `guest-1440.webm`, `guest-390.webm` |
| Thành viên: tạo link, menu, lọc đơn, lỗi form, ví tải chậm (1440, 390) | `member-1440.webm`, `member-390.webm` |
| Banner xác minh, rút tiền, thêm ngân hàng (1440, 390) | `forms-1440.webm`, `forms-390.webm` |

Video "trước" quay trên `main` (a59fed6) bằng cùng kịch bản; hai video `video-*` chạy với chuyển động bật, các video còn lại chạy với giảm chuyển động (để thấy rõ bố cục nhảy).

## Hiệu ứng đã thêm (Q-106)
Trang chủ khách: tiêu đề/mô tả/ô dán/liên kết hiện lần lượt (stagger 80 ms; tiêu đề chỉ trượt); thẻ ví vào bằng scale+trượt, số `250.000 ₫` đếm lên một lần, thanh tiến độ chạy tới, thẻ "+24.225 ₫ Vừa về ví" trượt vào sau, cả cụm lơ lửng 6 s; mỗi mục hiện dần + trượt lên khi vào màn hình (một lần, thẻ con stagger); "Nhận hoàn tiền trong 4 bước": đường nối tự vẽ theo tiến độ cuộn, từng bước sáng lên; thanh tiến độ cuộn mảnh ở đầu trang (CSS `animation-timeline: scroll()`); neo header cuộn mượt + đánh dấu mục; FAQ mở/đóng mượt chiều cao. Toàn site: nút nổi nhẹ khi hover / thu 0,98 khi nhấn, thẻ nổi bóng (`lift`), ô nhập đổi viền mượt, `Sao chép` → dấu tick + "Đã sao chép", kết quả tạo link trượt vào (`Expand` + `animate-rise`), số dư đếm khi đổi (header, trang chủ, ví), huy hiệu trạng thái đổi màu mượt, toast trượt vào/ra, dialog/bottom sheet scale/trượt. Giảm chuyển động: tắt hết hiệu ứng trang trí, nội dung đủ ngay.

## Review PR #6 (vòng 2)
**Banner xác minh email** (QA-028, sửa lại): KHÔNG dùng toast. Banner hiện liên tục tới khi xác minh; ô thông báo kết quả nằm TRONG banner, `role="status"` (không cướp focus), luôn cao bằng câu dài nhất (các câu còn lại xếp chồng vô hình, `aria-hidden`) nên kết quả hiện ra không đẩy gì (CLS 0,000, không phần tử nào xê dịch ở 1440 và 390); không nổi nên không che thanh điều hướng dưới. Có nút "Ẩn tạm" (sessionStorage: ẩn trong phiên, mở phiên mới vẫn hiện). Test: `ux-review.spec.ts` (đợi 11 s vẫn còn, axe, tràn ngang, điểm giữa ô không bị che, không focus trong ô).

**Mọi hoạt ảnh lặp vô hạn trong ứng dụng (chỉ 2):**
| Hoạt ảnh | Nơi | Điều khiển |
|---|---|---|
| `animate-float` (thẻ ví lơ lửng, 6 s) | hero trang chủ khách | `data-loop`; dừng khi ra khỏi màn hình và khi tab ẩn; tắt hẳn khi giảm chuyển động |
| `animate-shimmer` (skeleton, 1,2 s) | `Skeleton` mọi trang | `data-loop`; như trên |

`LoopGuard` (layout gốc): IntersectionObserver gắn `data-offscreen`, `visibilitychange` gắn `html[data-tab-hidden]`; CSS `animation-play-state: paused`. Thanh tiến độ cuộn là hoạt ảnh gắn với cuộn, không chạy khi đứng yên. Test: `ux-review.spec.ts` "hoạt ảnh lặp vô hạn chỉ chạy khi thấy".

**Máy yếu** (Playwright CPU chậm 4×, 390×844, cuộn trang chủ khách từ đầu tới cuối, 3 lần, lấy lần giữa; khung rớt = khoảng cách giữa hai khung > 25 ms):
| | Khung hình | Khung rớt | Khung tệ nhất | Long task |
|---|---|---|---|---|
| Trước (`main`) | 120 | 1 | 33 ms | 0 (0 ms) |
| Sau | 131 | 1 | 33 ms | 0 (0 ms) |

Số thô: `before/perf.json`, `after/perf.json`. Test chặn hồi quy: khung rớt ≤ max(1,5× trước, trước + 10), long task ≤ max(1,5× trước, trước + 300 ms).

**QA-031**: ở 390, sau khi tạo link, kết quả được cuộn vào tầm nhìn (`scrollIntoView({block:"nearest"})` sau khi vùng mở xong, `scroll-mt-20 scroll-mb-24` chừa header và thanh dưới; giảm chuyển động thì nhảy thẳng). Test cả hai chế độ chuyển động ở viewport 390×640.

Đột biến thêm (đều ĐỎ): bỏ cuộn kết quả vào tầm nhìn; bỏ `animation-play-state: paused` của `data-loop`; bỏ các câu xếp chồng giữ chỗ trong ô thông báo.

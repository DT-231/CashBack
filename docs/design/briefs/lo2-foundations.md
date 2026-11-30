VAI TRÒ: Senior UI Designer dựng Figma bằng Figma MCP. Trước khi gọi tool Figma, đọc `.agents/skills/figma-use/SKILL.md` và `.agents/skills/figma-generate-library/SKILL.md` (và figma-design-system nếu có). Gọi `create_session` trước mọi tool file; truyền `skillNames`.
FILE: fileKey 8Dgxz00WOPIaFrkZGTKLEU — TRANG ĐƯỢC SỬA: chỉ `01 - Foundations` (id 1:2) và các Variables/Styles toàn file. Không đụng trang khác.
FILE CŨ F9j60hceMWa7Hyn0K48TEO: chỉ đọc, tuyệt đối không ghi. Không copy frame/component từ file cũ.
Font: Be Vietnam Pro (đã xác nhận có; style tên "Regular","Medium","SemiBold","Bold"). Phải gọi listAvailableFontsAsync trước nếu nghi ngờ.

LÀM (theo thứ tự):
1. VARIABLES. Collection `Primitives` (1 mode) và `Semantic` (mode `Light`; thêm mode `Dark` để TRỐNG, ghi chú "chưa trong phạm vi"). Semantic alias về Primitives. Mọi variable phải đặt `scopes` cụ thể (không để ALL_SCOPES) và code syntax WEB `--color-*`, `--space-*`, `--radius-*`.
   Màu Semantic (hex nằm ở Primitives, tên Primitives tự đặt như `blue/600`):
   color/primary #3858F5 · primary-text #2F4BE0 · primary-subtle #E8EDFF · secondary #172C4D · accent #B8F2D5 · accent-subtle #E9FAF1
   color/background #F5F7FF · surface #FFFFFF
   color/text/heading #19233D · body #586174 · muted #6B7385 (chỉ trên nền trắng) · disabled #8992A5 · on-primary #FFFFFF · on-dark #FFFFFF · on-dark-muted #C3CCE0 · on-accent #172C4D
   color/border #E8ECF5 · border-strong #8992A5
   color/success #169B70 (icon) · success-text #0F7A57 · success-bg #E9FAF1
   color/warning-icon #B7791F · warning-text #8A4B00 · warning-bg #FFF4D6
   color/error-icon #D92D20 · error-text #B42318 · error-bg #FEECEA
   color/danger #B42318 (nền nút Danger, chữ trắng)
   color/highlight #FF8067 · highlight-subtle #FFF0EB · highlight-text #C2410C (CHỈ cho trang 15 Proposals)
   color/focus-ring = primary
   color/store/shopee và color/store/tiktok: chỉ dùng cho chấm/viền/nhãn nhỏ; shopee #EE4D2D chỉ làm CHẤM nhận diện nhỏ ở v2 docs, không dùng ở màn MVP. tiktok #111111. (Ghi chú trong description).
   Number: space/4,8,12,16,20,24,32,40,48,64,80,96 · radius/sm 8, md 12, lg 16, xl 24, full 999 · motion/fast 120, base 200, slow 320 (FLOAT, ms) · layout/safe-area-bottom 34 · layout/touch-min 44 · layout/button-height 48.
2. TEXT STYLES (Be Vietnam Pro): Display 56/68 Bold · Display Mobile 34/44 Bold · H1 40/52 Bold · H2 32/42 Bold · H2 Mobile 26/36 Bold · H3 24/34 SemiBold · Body Large Strong 18/28 SemiBold · Body Large 18/28 Regular · Body Medium 16/24 Regular · Body Medium Strong 16/24 SemiBold · Body Small 14/22 Regular · Body Small Strong 14/22 SemiBold · Caption 12/18 Medium · Button 16/24 SemiBold · Number 40/52 Bold · Number Small 20/28 SemiBold. Line-height ≥ 1,2.
3. EFFECT STYLES: shadow/sm = 0 1 2 #172C4D @6% + 0 4 12 #172C4D @6% ; shadow/md = 0 8 24 #172C4D @12%.
4. GRID STYLES: Desktop 1440 (12 cột, lề 80, gutter 24) · Laptop 1024 (12 cột, lề 32, gutter 24) · Tablet 768 (8 cột, lề 32, gutter 24) · Mobile 390 (4 cột, lề 16, gutter 16).
5. TRANG `01 - Foundations`: dựng tài liệu bằng Auto Layout, chỉ dùng biến/style vừa tạo (không hex cứng ở layer; ngoại lệ duy nhất: swatch màu bind vào chính variable). Các section, mỗi section là một frame tên rõ: `Doc / Colors – Primitives`, `Doc / Colors – Semantic` (swatch + tên token + hex + code syntax), `Doc / Contrast (WCAG)` (bảng cặp chữ/nền với tỉ lệ đã kiểm: Heading/Body trên background và surface, Muted CHỈ trên surface 4,76:1, Body trên background 5,81:1, success-text trên success-bg 4,92:1, warning-text trên warning-bg 6,21:1, error-text trên error-bg 5,76:1, on-primary trên primary; icon/viền ≥ 3:1; ghi "Muted trên background 4,45:1 KHÔNG đạt AA nên cấm"), `Doc / Typography` (mẫu mọi style, kèm câu tiếng Việt có dấu đầy đủ ví dụ "Tiền hoàn về ví của bạn"), `Doc / Spacing & Radius`, `Doc / Shadow`, `Doc / Grid` (4 frame minh họa lưới), `Doc / Icons` (Lucide nét 1.75, 24px: chỉ ghi quy tắc; icon dựng ở Lô 3), `Doc / Motion Tokens` (bảng 120/200/320 ms + easing vào cubic-bezier(0.2,0,0,1), ra cubic-bezier(0.4,0,1,1), reduced-motion chỉ fade), `Doc / Voice & Tone` (giọng tiếng Việt: ngắn, nói rõ việc tiếp theo; mẫu lỗi "điều gì xảy ra + làm gì tiếp"; tiền định dạng `1.250.000 ₫`; viết "60% hoa hồng của đơn" không viết "hoàn 60%" trơ trọi; chữ "Shopee" chỉ chữ thường, không logo), `Doc / Dark Mode` (ghi "mode Dark để trống, chưa trong phạm vi"). Xếp các section theo lưới ngang có khoảng cách ≥ 120, không chồng nhau, không đặt ở (0,0) chồng nhau.
   Tên layer tiếng Anh có nghĩa (không `Frame 12`). Nội dung tiếng Việt thật, không lorem ipsum.

NGHIỆM THU Codex phải tự kiểm trước khi báo: đếm Variables (Primitives/Semantic), text/effect/grid styles; không còn variable ALL_SCOPES; không node fill hex rời ngoài swatch; screenshot từng section không chữ bị cắt.
ĐẦU RA: (1) id collection + số variable, tên/ id mọi style, (2) node-id các section ở trang 01, (3) screenshot (node id) từng section, (4) điểm chưa làm/không chắc.
KHÔNG: sửa repo, đọc .env, gọi Shopee/Facebook, ghi file Figma cũ, tạo/sửa trang khác, tạo thêm file.

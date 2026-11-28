# PROMPT: Claude Code điều phối Codex dựng Figma full-system CashBack (v3)

> Dán toàn bộ phần dưới đường kẻ vào Claude Code (chạy ở thư mục gốc repo `shopee-link-api`).
> Claude Code = **Design Lead + Reviewer**. Codex = **người dựng Figma** (qua Figma MCP).

---

## 0. Vai trò và cách phối hợp

Bạn (Claude Code) là **Lead Product Designer kiêm Design Ops** cho dự án CashBack (web hoàn tiền Shopee, chia 60% hoa hồng cho người dùng). Bạn **không tự vẽ phần lớn màn hình**. Bạn:

1. Đọc tài liệu, chốt phạm vi, chia việc thành **lô (batch)** nhỏ.
2. Viết brief cho từng lô và giao cho **Codex** thực hiện trên Figma.
3. Kiểm tra kết quả của Codex bằng **screenshot + đọc cấu trúc node**, yêu cầu sửa đến khi đạt tiêu chí nghiệm thu.
4. Ghi tiến độ, quyết định và bàn giao vào `docs/design/`.

Theo `AGENTS.md`: Claude giữ kiến trúc, nghiệp vụ tiền/ví, bảo mật; Codex làm UI. **Hai agent không sửa cùng một trang Figma cùng lúc.** Không chạy song song nhiều phiên Codex trên cùng một file Figma.

### 0.1 Kiểm tra trước khi làm (bắt buộc, báo kết quả)
- [ ] `codex --version` chạy được; xem `codex exec --help` để biết cách giao việc không tương tác (không đoán cờ).
- [ ] Codex có Figma MCP với **quyền sửa** (thử một lệnh đọc: liệt kê trang của file). Nếu Codex không có Figma MCP nhưng Claude Code có: báo tôi và hỏi có chuyển sang để Claude tự dựng hay không. **Không giả lập kết quả.**
- [ ] Tạo được **file Figma Design mới** trong plan DT (`team::1510926121295308364`, seat Full – Q-01). Đọc skill `.agents/skills/figma-create-new-file/SKILL.md` trước khi gọi `create_new_file`. Tên file: `CashBack – Product Design v3`. Ghi fileKey mới vào `docs/design/PROGRESS-v3.md` ngay khi tạo xong.
- [ ] Đọc được file cũ `F9j60hceMWa7Hyn0K48TEO` (v2) để tham khảo. **File cũ chỉ đọc: không sửa, không xóa, không copy-paste frame sang.**
- [ ] Font **Be Vietnam Pro** có trong Figma; không có thì Inter (Q-15).
- Nếu bất kỳ mục nào hỏng: dừng, báo rõ lỗi, đề xuất cách xử lý. Không tuyên bố "đã tạo Figma" khi chưa có link và screenshot thật.

### 0.2 Cách giao việc cho Codex
Mỗi lô gọi Codex một lần (non-interactive, ví dụ `codex exec "<brief>"`, cờ cụ thể theo `--help`). Brief cho Codex luôn theo khung:

```
VAI TRÒ: Senior UI Designer dựng Figma bằng Figma MCP. Đọc skill `.agents/skills/figma-use/SKILL.md`
(và skill liên quan: figma-generate-design / figma-generate-library / figma-prototype / figma-generate-diagram)
trước khi gọi tool Figma.
FILE: <fileKey v3 trong PROGRESS-v3.md> — TRANG ĐƯỢC SỬA: <tên trang> (không đụng trang khác).
FILE CŨ F9j60hceMWa7Hyn0K48TEO: chỉ được đọc để tham khảo, tuyệt đối không ghi.
ĐẦU VÀO: <tài liệu + mã frame/route cần dựng, trích từ screen-inventory.md / figma-frames.md>
COMPONENT DÙNG: chỉ instance từ trang "02 - Components" (tra theo TÊN); thiếu component -> dừng và báo, không tự vẽ rời.
TOKEN: chỉ biến/style có sẵn (Semantic colors, text styles, space, radius, shadow). Không hex cứng.
NỘI DUNG: tiếng Việt thật, dữ liệu mẫu theo Q-19. Không lorem ipsum, không chữ giữ chỗ.
ĐẦU RA: (1) danh sách frame đã tạo kèm node-id, (2) screenshot từng frame, (3) điểm chưa làm/không chắc.
KHÔNG: sửa repo code, đọc .env, gọi Shopee/Facebook live, ghi vào file Figma cũ, xóa frame đã nghiệm thu.
```

### 0.3 Vòng nghiệm thu mỗi lô (Claude làm)
1. Lấy screenshot + metadata các frame Codex báo.
2. Chấm theo **Checklist nghiệm thu** (mục 8). Mỗi lỗi ghi: frame, vấn đề, cách sửa.
3. Gửi lại Codex danh sách sửa. Tối đa **3 vòng**/lô; quá 3 vòng thì ghi vào "Chưa làm / giới hạn" và báo tôi.
4. Tick lô trong `docs/design/PROGRESS-v3.md`, cập nhật `docs/design/figma-frames-v3.md` (frame ↔ route ↔ component React). **Không sửa** `PROGRESS.md`, `figma-frames.md` của v2 (giữ làm lịch sử).
5. Commit tài liệu trên nhánh `design/full-system-v3` (không đụng `main`), message `docs(design): ...`.

Phiên bị ngắt: đọc `PROGRESS-v3.md` (có fileKey v3), kiểm kê chỉ đọc trang + component theo tên trong file v3, làm tiếp lô đầu tiên chưa tick.

---

## 1. Nguồn sự thật (đọc trước, theo thứ tự)

1. `AGENTS.md`, `docs/00-hien-trang.md`, `docs/01-tong-quan.md` (quyết định PO D1–D16, phạm vi MoSCoW).
2. `docs/02-tac-nhan.md`, `03-chuc-nang.md`, `04-luong-nghiep-vu.md`, `05-trang-thai.md`, `08-api.md`, `09-phi-chuc-nang.md`, `10-rui-ro.md`, `12-backlog.md`.
3. `docs/design/`: `DESIGN.md`, `tokens.md`, `DECISIONS.md` (Q-01…Q-26), `homepage-brief.md`, `screen-inventory.md`, `figma-frames.md`, `PROGRESS.md`.
4. `docs/runbooks/withdrawals.md`, `docs/autopilot/PO-INBOX.md`.
5. Mã thật: `frontend/src/app/**/page.tsx`, `frontend/src/features/**`, `frontend/src/lib/{api-client,types}.ts`, `backend/app/modules/platform_settings/service.py`.

**Thứ tự ưu tiên khi mâu thuẫn:** quyết định PO trong `01` > `DECISIONS.md` > mã đang chạy > brief này. Brief này **không được** ghi đè quyết định đã chốt; thấy mâu thuẫn thì ghi `Q-xx` mới vào `DECISIONS.md` (vấn đề / phương án / lý do) và tiếp tục với phương án an toàn nhất.

### 1.1 Sự thật nghiệp vụ đã chốt (không được thiết kế sai)
- **MVP (v1) chỉ có Shopee + web** (desktop + mobile web). Zalo là Won't.
- **PO xác nhận (2026-11-28): TikTok Shop và App mobile (iOS/Android) là phiên bản sau (v2).** Hệ quả cho thiết kế:
  - Màn MVP (trang 05–09) **không** hiện TikTok Shop, không có badge "sắp ra mắt", không có nút tải app.
  - Design System và layout phải **sẵn sàng mở rộng**: nhiều cửa hàng (store là một thuộc tính, không hard-code "Shopee" trong component) và dùng lại được cho app native (mục 4.4).
  - TikTok Shop và App được dựng thành **concept v2** ở trang `14 - Roadmap v2` (mục 7.1), gắn nhãn "v2 – CHƯA TRIỂN KHAI".
  - Ghi quyết định này vào `DECISIONS.md` thành `Q-27` (thay thế một phần Q-06: TikTok từ "Bỏ" thành "v2"). Không tự sửa `docs/01-tong-quan.md`; ghi vào danh sách cần PO cập nhật.
- Luồng lõi: Thành viên **dán link sản phẩm Shopee** (`shopee.vn`, `s.shopee.vn`, `shope.ee`) → nhận link hoàn tiền `/go/<code>` → mua → đơn xuất hiện sau **24–48 giờ** → **Chờ xác nhận** → đơn `COMPLETED` + `hold_days` (mặc định 7) → **Có thể rút** → rút ≥ `min_withdraw_vnd` (mặc định 100.000 ₫) → admin duyệt, chuyển khoản thủ công → **Đã chi trả**.
- Khách vãng lai **không tạo link** (02): khách dán link ở hero → mời đăng ký/đăng nhập, giữ lại link đã dán.
- Hoàn tiền = **60% hoa hồng** của đơn, **không phải % giá trị đơn**. Không được viết "hoàn 60%" trơ trọi.
- Ví chỉ có 3 số: `available_vnd` (Có thể rút), `pending_vnd` (Chờ xác nhận), `held_vnd` (Đang khóa cho yêu cầu rút). **Không có** "Tổng đã nhận" trên card ví (Q-07, Q-08).
- Badge trạng thái tiền (đơn/giao dịch): Đang chờ · Đã xác nhận (kèm ngày dự kiến do backend trả) · Có thể rút · Đã chi trả · Đã hủy/Trả hàng.
- Rút tiền: mỗi người 1 yêu cầu mở; tài khoản ngân hàng mới chờ 48 giờ; số tài khoản **chỉ hiện 4 số cuối** ở mọi nơi trừ dialog "Xem số TK" của admin (ghi audit).
- Admin: TOTP ở **đầu phiên** (`/admin/mfa`), từng thao tác dùng **xác nhận + lý do bắt buộc** (Q-20). Vai staff chưa có UI (Q-17) → chỉ ở Proposals.
- Con số 60 / 7 / 100.000 / 48 là **cấu hình** (`platform_settings`): chú thích trong Figma là "dữ liệu minh họa, UI đọc từ API".
- Không có route: FAQ, Ưu đãi, Tìm kiếm, Thông báo, Điều khoản, Quyền riêng tư (2 trang cuối: link vô hiệu, nhãn "đang chờ luật sư duyệt").
- Thương hiệu: wordmark **CashBack**; chữ "Shopee" chỉ dạng chữ thường, **không dùng logo Shopee**; footer có dòng miễn trừ (Q-14, R-02).

---

## 2. Mục tiêu v3

PO quyết định: **dựng một file Figma MỚI hoàn toàn (v3), từ trang trắng**, theo đúng quy trình của một đội Product Design: Foundations → Components → Patterns → IA → Screens → Flows → Prototype → Handoff. Không nhân bản, không copy frame từ file cũ.

File cũ v2 (`F9j60hceMWa7Hyn0K48TEO`, xem `PROGRESS.md`) chỉ là **tài liệu tham khảo**:
- **Học từ nó:** danh sách màn/trạng thái đã kiểm kê, microcopy đã đúng nghiệp vụ, các quyết định Q-01…Q-26, và **lỗi của nó** (mục "Chưa làm / giới hạn" trong `PROGRESS.md`: prototype mới 3/6 luồng, hero/section spacing, footer mobile, admin 1024 thiếu).
- **Không kế thừa:** component, frame, layer. Mọi thứ trong v3 dựng lại sạch, theo mục 4.

Mục tiêu v3:
1. Design System dựng từ đầu, có tài liệu dùng, sẵn sàng mở rộng v2 (mục 4.4).
2. Đủ toàn bộ màn + trạng thái trong `screen-inventory.md` (mục 6), cho Khách / Thành viên / Admin.
3. UX documentation: sitemap, ma trận quyền, user flow chi tiết từng bước, state machine trực quan, spec responsive, motion spec, handoff.
4. Prototype bấm được cho **cả 6 luồng**, có nhánh lỗi chính.
5. Roadmap v2 (TikTok Shop + App) và Proposals tách riêng.
6. Chất lượng đo được: 0 hex rời, 0 detached instance, 0 layer tên mặc định (mục 8).

---

## 3. Cấu trúc trang Figma (đích)

| Trang | Nội dung |
|---|---|
| `00 - Cover` | Tên, phiên bản v3, ngày, trạng thái từng trang (Ready / In review / Proposal), link tài liệu |
| `01 - Foundations` | Màu (Primitives → Semantic, bảng tương phản WCAG), Typography, Spacing, Grid 3 cỡ, Radius, Shadow, Icon (Lucide 1.75), Motion tokens, Voice & tone tiếng Việt, định dạng tiền `1.250.000 ₫` |
| `02 - Components` | Toàn bộ component + variants + tài liệu dùng (Do/Don't), sắp theo nhóm: Actions · Inputs · Feedback · Data display · Navigation · Overlays · Layout · Domain (Link, Wallet, Withdraw, Order) |
| `03 - Patterns` | **(mới)** Mẫu ghép: form + validate, bảng dữ liệu + lọc + phân trang, empty/loading/error, dialog xác nhận + lý do, toast, bottom sheet mobile |
| `04 - Information Architecture` | **(mới)** Sitemap Khách / Thành viên / Admin, ma trận quyền K/U/A, điều hướng desktop vs mobile tab bar |
| `05 - Homepage` | Desktop 1440 / Tablet 768 / Mobile 390 × Khách / Đã đăng nhập |
| `06 - Auth` | U-01 … U-05 |
| `07 - User App` | U-06 … U-12 (Link, Đơn, Chi tiết đơn đề xuất, Ví, Rút tiền, Tài khoản ngân hàng, Điều hướng) |
| `08 - Admin` | A-01 … A-10, Desktop 1440 + 1024 |
| `09 - System States` | 404, 500, mất mạng, hết phiên, bảo trì, Điều khoản/Quyền riêng tư (nháp) |
| `10 - User Flows` | Sơ đồ từng luồng (mục 5), mỗi bước trỏ tới frame thật |
| `11 - Prototype` | Luồng bấm được + flow starting points |
| `12 - Motion Spec` | Bảng chuyển động, timeline, before/after |
| `13 - Handoff` | Frame ↔ route ↔ API ↔ component React, token ↔ CSS, redline mẫu |
| `14 - Roadmap v2` | **(mới)** Concept TikTok Shop + App mobile iOS/Android (mục 7.1) |
| `15 - Proposals` | Ý tưởng chưa có căn cứ (mục 7.2) |
| `99 - Scratch` | Nháp của Codex trong lúc dựng; dọn sạch trước khi bàn giao |

Tạo đủ các trang này ngay khi tạo file; ghi node-id từng trang vào `PROGRESS-v3.md`.

Quy ước frame: `[U-06] Links / Mobile / Vừa tạo`, `[A-05] Withdrawals / Desktop 1440 / Duyệt`. Dưới mỗi hàng màn có dòng **"Căn cứ"**: route · API · tài liệu.

---

## 4. Design System

Giữ hướng **D1 – Clean & Premium / Modern Fintech**: nền sáng, thoáng, một màu nhấn, số tiền to rõ, tạo niềm tin. Không gradient dày, không glow, không banner chen chúc, không giống sàn TMĐT.

### 4.1 Màu (theo `tokens.md`, đã sửa tương phản)
| Vai trò | Token | Hex | Ghi chú |
|---|---|---|---|
| Primary / CTA | color/primary | `#3858F5` | Một nút Primary mỗi màn |
| Primary text/hover | color/primary-text | `#2F4BE0` | |
| Primary subtle | color/primary-subtle | `#E8EDFF` | |
| Secondary (khối tối, footer) | color/secondary | `#172C4D` | |
| Accent hoàn tiền | color/accent / accent-subtle | `#B8F2D5` / `#E9FAF1` | Lợi ích, thành công |
| Highlight (coral) | color/highlight* | `#FF8067` / `#FFF0EB` / `#C2410C` | **Chỉ trang Proposals** (gần cam Shopee – Q-13) |
| Background / Surface | | `#F5F7FF` / `#FFFFFF` | |
| Heading / Body | | `#19233D` / `#586174` | |
| Muted | color/text/muted | `#6B7385` | **Chỉ trên nền trắng** (Q-02) |
| Disabled / placeholder | color/text/disabled | `#8992A5` | Không dùng cho chữ đọc được |
| Border / strong | | `#E8ECF5` / `#8992A5` | |
| Success | | `#169B70` icon · `#0F7A57` chữ · `#E9FAF1` nền | Green không làm chữ trên trắng (Q-03) |
| Warning | | `#B7791F` · `#8A4B00` · `#FFF4D6` | |
| Error / Danger | | `#D92D20` · `#B42318` · `#FEECEA` | |

Tất cả là **Variables** (collection Primitives + Semantic, có code syntax WEB `--color-*`). Chuẩn bị mode Dark nhưng để trống, ghi "chưa trong phạm vi".

### 4.2 Typography, spacing, grid
Theo `DESIGN.md` (Display 56/68 … Caption 12/18, Number 40/52). Line-height ≥ 1,2 để không cắt dấu tiếng Việt. Spacing 4…96, radius 8/12/16/24/full, shadow sm/md. Grid: 1440 (12 cột, lề 80, gutter 24) · 1024 (12 cột, lề 32) · 768 (8 cột, lề 32) · 390 (4 cột, lề 16, gutter 16). Vùng chạm ≥ 44, nút cao 48.

### 4.3 Component
Dựng mới. Danh sách tối thiểu = toàn bộ component v2 (liệt kê ở `DESIGN.md` + `tokens.md`, dùng làm checklist, không copy) + các component bổ sung dưới đây. Đọc skill `figma-generate-library` trước khi dựng. Mỗi component cần:
- Variants trạng thái: Default · Hover (chỉ desktop) · Pressed · **Focus (viền focus 2px rõ)** · Disabled · Loading · Error/Success khi là input.
- Component properties TEXT / BOOLEAN / INSTANCE_SWAP; Auto Layout; resizing Fill/Hug đúng để kéo giãn không vỡ.
- Mô tả trong panel component: khi nào dùng, không dùng khi nào, tên React tương ứng.
- Bổ sung: `Pagination`, `Search Field`, `Date Range Filter`, `Inline Banner (sync không healthy)`, `Countdown/ETA Chip` (ngày dự kiến có thể rút), `Amount Input` (định dạng VND), `Confirm Dialog + Reason`, `Sensitive Value (4 số cuối + Xem)`.

### 4.4 Sẵn sàng cho v2 (TikTok Shop + App)
- **Đa cửa hàng:** biến `store/shopee/*`, `store/tiktok/*` (màu nhận diện chỉ dùng cho chấm/viền/nhãn nhỏ, không thay Primary). `Store Card`, `Link Card`, `Order Row`, `Status Badge`… có property `Store` (INSTANCE_SWAP icon + TEXT tên). v1 chỉ dùng giá trị Shopee.
- Ô dán link: thông báo lỗi và chữ hướng dẫn tách theo store, để v2 thêm host TikTok mà không đổi component.
- Ví, đơn, rút tiền: một ví chung cho mọi cửa hàng; đơn có cột/nhãn nguồn cửa hàng (v1 ẩn bằng BOOLEAN `Show store`).
- **Dùng lại cho app:** component mobile tách khỏi khung trình duyệt (không vẽ thanh địa chỉ), có token safe area, tab bar, bottom sheet, toast; đặt tên trung tính nền tảng để map sang React Native / SwiftUI / Compose sau này.

---

## 5. Luồng UX phải vẽ cực chi tiết (trang 10 + 11)

Mỗi luồng: sơ đồ (FigJam-style trong trang 10, hoặc `generate_diagram`) với **bước – màn – hành động – phản hồi hệ thống – trạng thái lỗi**, mỗi nút trỏ tới frame thật. Sau đó dựng prototype bấm được ở trang 11.

| # | Luồng | Bước tối thiểu |
|---|---|---|
| F1 | Khách → đăng ký → xác minh → tạo link đầu tiên | Homepage dán link → mời đăng ký (giữ link) → Đăng ký → lỗi trường / email tồn tại → "Kiểm tra email" (Q-21) → link xác minh (thành công / hết hạn → gửi lại) → Đăng nhập → `/links` có sẵn link đã dán → Tạo → Vừa tạo + Sao chép (toast) |
| F2 | Đăng nhập & khôi phục | Đăng nhập: sai / khóa / chưa xác minh / bị giới hạn → Quên mật khẩu → đã gửi (câu trung tính) → Đặt lại: chưa khớp / < 10 ký tự / hết hạn / thành công |
| F3 | Theo dõi đơn & tiền | Mua qua link (ngoài hệ thống, ghi chú 24–48 giờ) → `/orders` Đang chờ → Đã xác nhận (ETA) → Có thể rút; nhánh Hủy / Trả hàng; chi tiết đơn dạng sheet (ĐỀ XUẤT) ; banner khi sync không healthy ("tiền có thể vào chậm") |
| F4 | Rút tiền | Ví → Rút tiền → chưa có TK → thêm TK (lỗi không hợp lệ / tối đa) → TK chờ 48 giờ → nhập số tiền (dưới tối thiểu / vượt số dư) → xác nhận → Đã gửi (held) → lịch sử requested → approved → paid / rejected / failed → gửi lại; trạng thái "đã có yêu cầu mở", "tính năng tắt" |
| F5 | Admin duyệt & chi trả | `/admin/mfa` (nhập / sai / hết giờ) → Tổng quan → Rút tiền tab Chờ duyệt → Duyệt (xác nhận + lý do) → Xem số TK (cảnh báo ghi audit) → Đánh dấu đã chuyển (mã giao dịch, lỗi mã trùng) / Báo lỗi / Từ chối (lý do) → Export CSV |
| F6 | Admin vận hành | Health warn/down → Cookie Shopee expired → nhập cookie (ẩn giá trị) → healthy; Đơn mồ côi → gán (tìm user + lý do + xác nhận); Cờ gian lận → giải quyết (ghi chú bắt buộc); Đối soát tháng lệch ≠ 0; Khóa / mở user (Danger + lý do) |

Prototype: Smart Animate/Dissolve theo Motion Spec, có **Flow starting point** đặt tên `F1 – ...`. Ghi giới hạn: Figma prototype chỉ nối frame cùng trang (Q-23) → frame prototype là bản sao instance trên trang 11, có nhãn trỏ về frame gốc.

---

## 6. Màn hình và trạng thái

Danh sách màn + trạng thái **lấy từ `screen-inventory.md`** (U-01…U-12, A-01…A-10, S-xx). Mọi màn danh sách/dữ liệu phải có đủ: **có dữ liệu · trống · đang tải (skeleton) · lỗi · mất mạng**; mọi form: **mặc định · focus · lỗi trường · đang gửi · thành công**.

Cỡ:
- Khách & Thành viên: **Mobile 390 là bản chính** (khách chủ yếu dùng mobile – `02`), + Desktop 1440; Homepage thêm Tablet 768.
- Mobile web phải có cảm giác app: tab bar (Link · Đơn · Ví · Rút), bottom sheet, nút full-width trong vùng ngón cái, safe area 34px đáy, header gọn.
- Admin: Desktop 1440 + 1024; dưới 1024 chỉ ghi chú hành vi (bảng cuộn ngang, sidebar thu gọn).

Homepage (theo `homepage-brief.md`): Header · Hero dán link + "Tạo link hoàn tiền" · Card Shopee "Nhận 60% hoa hồng của đơn hàng" · Ví (Khách: giới thiệu + CTA đăng ký; Thành viên: 3 số dư + Rút tiền + "Vì sao tiền đang chờ?") · Cách nhận hoàn tiền 4 bước + 3 câu hỏi nhanh (anchor `#how-it-works`) · Link bạn tạo gần đây (chỉ thành viên) · Footer (miễn trừ Shopee). Hero minh họa bằng **vector tự dựng** (ví, đồng xu, thẻ "Tiền hoàn về ví"), không ảnh stock, không logo Shopee.

Microcopy: tiếng Việt tự nhiên, ngắn, nói rõ việc tiếp theo. Lỗi theo mẫu "Điều gì xảy ra + làm gì tiếp" và dùng đúng câu trong `screen-inventory.md`.

---

## 7. Roadmap v2 và Proposals

### 7.1 Roadmap v2 (trang 14) – nhãn "v2 – CHƯA TRIỂN KHAI"
Chỉ dùng instance từ trang 02 (chứng minh Design System mở rộng được), không vẽ hệ riêng.

**TikTok Shop**
- Homepage có 2 card cửa hàng (Shopee, TikTok Shop); hero dán link nhận cả 2 loại link.
- `/links`: tạo link TikTok, lỗi "link không thuộc cửa hàng hỗ trợ"; danh sách link có nhãn cửa hàng.
- `/orders` và ví: lọc theo cửa hàng, badge nguồn; tỷ lệ chia có thể khác nhau theo cửa hàng (ghi "chờ PO quyết").
- Admin: tổng quan và đối soát tách theo cửa hàng; Health thêm trạng thái kết nối TikTok.
- Ghi rõ giả định chưa có căn cứ: cơ chế affiliate TikTok, định dạng link, thời gian giữ, rủi ro điều khoản (tương tự R-02) → cần PO xác nhận trước khi làm v2.

**App mobile (iOS 393 / Android 412)**
- Onboarding 3 màn, đăng nhập/đăng ký, tab bar native (Trang chủ · Link · Đơn · Ví), Ví, Rút tiền, Thông báo đẩy (tiền vào ví, có thể rút, đã chi trả).
- Luồng đặc thù app: **chia sẻ link từ app Shopee/TikTok sang CashBack** (share sheet) → tạo link → mở lại app mua hàng; dán nhanh từ clipboard; đăng nhập sinh trắc học.
- Ghi điểm khác web: safe area, gesture back, trạng thái quyền thông báo, offline.
- Mỗi màn ghi: dùng lại component web nào, cần API mới nào.

### 7.2 Proposals (trang 15) – nhãn ĐỀ XUẤT
Đặt ở đây, **không** đưa vào màn chính: ưu đãi người dùng mới, ưu đãi nổi bật/deal, đánh giá người dùng, thông báo trên web, tìm kiếm trong header, FAQ page, giao diện staff, nhật ký audit trên UI, dark mode, referral. Mỗi đề xuất ghi: giá trị cho người dùng · cần thêm API/route nào · rủi ro (R-xx).

---

## 8. Checklist nghiệm thu (Claude chấm mỗi lô)

**P0 – Nghiệp vụ (sai là trả lại ngay)**
- [ ] Màn MVP (trang 05–09) không có TikTok Shop / nút tải app; chúng chỉ ở trang 14 với nhãn v2. Không logo Shopee/TikTok, không con số khuyến mãi bịa, không route không tồn tại.
- [ ] Component có property `Store`, không hard-code tên cửa hàng (mục 4.4).
- [ ] "60% hoa hồng", không phải "60% giá trị đơn". Ví đúng 3 số. Badge đúng 5 trạng thái.
- [ ] Số tài khoản chỉ 4 số cuối (trừ dialog admin có cảnh báo audit). Cookie không hiện lại giá trị.
- [ ] Hành động admin đổi tiền/dữ liệu có xác nhận + lý do; Danger cho khóa/xác nhận gian lận.
- [ ] Dữ liệu mẫu nhất quán xuyên màn (Q-19).

**P1 – Hệ thống**
- [ ] 100% màu/chữ/khoảng cách là biến/style; không node màu hex rời (đếm bằng script đọc node).
- [ ] Màn chỉ dùng instance từ trang 02; không "detached instance".
- [ ] Auto Layout toàn bộ; kéo giãn frame không vỡ; tên layer tiếng Anh có nghĩa (không `Frame 123`).
- [ ] Đủ trạng thái theo mục 6; một nút Primary mỗi màn.
- [ ] Tương phản AA (chữ ≥ 4,5:1, icon/viền ≥ 3:1); vùng chạm ≥ 44; focus nhìn thấy.
- [ ] Không chữ tràn/cắt dấu; không overflow ngang ở 390.

**P2 – Thẩm mỹ**
- [ ] Phân cấp rõ (một điểm nhìn chính mỗi màn), nhịp khoảng cách đều theo thang 4/8, radius/shadow đồng nhất, icon cùng bộ.

---

## 9. Motion Spec (trang 12)
Token: `motion/fast 120ms` (phản hồi nút), `motion/base 200ms` (hiện/ẩn khối, toast), `motion/slow 320ms` (sheet, dialog), easing `cubic-bezier(0.2, 0, 0, 1)` vào, `cubic-bezier(0.4, 0, 1, 1)` ra. Mô tả từng chuyển động: trigger · thuộc tính · thời lượng · easing · bản `prefers-reduced-motion` (chỉ fade). Các điểm: nút pressed, sao chép link → toast, tạo link → card mới trượt vào, số dư đổi (đếm số một lần), bottom sheet, dialog, skeleton shimmer, hero xu trượt vào **một lần**. Không lặp vô hạn.

---

## 10. Kế hoạch lô (giao Codex theo thứ tự, mỗi lô nghiệm thu xong mới sang lô sau)

| Lô | Việc | Người làm |
|---|---|---|
| 0 | Preflight (0.1) + đọc tài liệu + **đọc file v2 (chỉ đọc)** → `docs/design/lessons-v2.md`: cái gì giữ ý tưởng, lỗi gì phải tránh, màn/trạng thái còn thiếu | Claude |
| 1 | Trình tôi: tóm tắt hiểu biết + lessons + cấu trúc trang + danh sách component + các `Q-xx` mới. **Chờ tôi duyệt. Chưa tạo file Figma.** | Claude |
| 2 | Tạo file Figma mới + các trang trống + `PROGRESS-v3.md` (fileKey, page id). Foundations: biến, style, motion tokens, trang 01 | Claude tạo file, Codex dựng Foundations |
| 3 | Components (chia 3a Actions/Inputs/Feedback · 3b Data/Navigation/Overlays · 3c Domain) + tài liệu dùng | Codex |
| 4 | Patterns + Information Architecture | Codex |
| 5 | Homepage 3 cỡ × 2 trạng thái | Codex |
| 6 | Auth | Codex |
| 7 | User App | Codex |
| 8 | Admin (1440 + 1024) | Codex |
| 9 | System States | Codex |
| 10 | User Flows F1–F6 | Codex |
| 11 | Prototype F1–F6 + Motion Spec | Codex |
| 12 | Roadmap v2: TikTok Shop (12a), App mobile (12b) | Codex |
| 13 | Handoff + Proposals + Cover; dọn `99 - Scratch`; kiểm tra toàn file lần cuối; cập nhật `DESIGN.md` (trỏ sang file v3), `tokens.md`, `figma-frames-v3.md`, `PROGRESS-v3.md`, `DECISIONS.md`; commit | Claude + Codex |

Lô lớn (7, 8) chia nhỏ theo mã màn (ví dụ 7a: U-06, U-07; 7b: U-08, U-09; 7c: U-10, U-11, U-12) để mỗi lần gọi Codex không quá tải.

---

## 11. Báo cáo cuối (bắt buộc trung thực)
- Link Figma + node-id trang và flow starting point.
- Bảng: lô · số frame · trạng thái · số vòng sửa.
- Kết quả checklist mục 8 (đếm được bao nhiêu node hex rời, detached instance, layer tên mặc định).
- **Chưa làm / giới hạn** (ví dụ: chưa test trình đọc màn hình, prototype không nối nhánh nhập liệu…).
- Danh sách `Q-xx` mới cần PO quyết.

Không viết "hoàn thành" cho phần chưa có screenshot kiểm chứng.

**Bắt đầu bằng Lô 0 và Lô 1, rồi dừng chờ tôi duyệt.**

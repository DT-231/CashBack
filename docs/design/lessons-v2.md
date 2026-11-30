# Bài học từ Figma v2 (chỉ đọc) → áp dụng cho v3

Nguồn: file `F9j60hceMWa7Hyn0K48TEO` (đọc qua Figma MCP, **không ghi**), `PROGRESS.md`, `DECISIONS.md` (Q-01…Q-26), `figma-frames.md`, `screen-inventory.md`, `tokens.md`, `DESIGN.md`. Ngày: 2026-11-28.

## 1. Kết quả preflight (Lô 0)
| Mục | Kết quả |
|---|---|
| `codex --version` | `codex-cli 0.172.0` |
| Cách giao việc | `codex exec [OPTIONS] [PROMPT]`; cờ cần: `-s/--sandbox`, `-m`, `-c`, `--skip-git-repo-check`; prompt qua đối số hoặc stdin |
| Codex ↔ Figma MCP | Có (`figma` OAuth, `https://mcp.figma.com/mcp`). `whoami` OK. **Phải gọi `create_session` trước `get_metadata`**: Codex sẽ từ chối nếu brief cấm mọi thao tác ghi, nên brief phải nói rõ cho phép `create_session` |
| Codex đọc file v2 | Có: liệt kê được 21 trang (Codex, 16.871 token) |
| Claude đọc file v2 | Có: `get_metadata` trang 02 OK |
| Quyền ghi | **Chưa kiểm** (Lô 0 cấm tạo file). Sẽ chứng minh bằng `create_new_file` ở Lô 2 |
| Plan | `DT` `team::1510926121295308364`, seat **Full**, tier `student`, admin. Plan kia chỉ seat View. Tier student: chưa biết giới hạn rate/quota MCP, theo dõi ở Lô 2–3 |
| Font Be Vietnam Pro | **Chưa xác nhận trực tiếp** (cần `loadFontAsync` trong file v3). Bằng chứng gián tiếp: v2 đã dùng (DESIGN.md). Máy local không cài font (`fc-list` = 0) nhưng Figma dùng Google Fonts nên không ảnh hưởng. Xác nhận ở Lô 2; không có thì Inter (Q-15) |
| Cảnh báo Codex | MCP `moc-duc-elementor` (localhost WordPress) lỗi kết nối mỗi lần chạy: ồn log, không ảnh hưởng. Hai MCP cục bộ khác (figwright, playwright) không dùng |

## 2. Hiện trạng file v2 (đã đếm)
- **21 trang**, trong đó 8 trang **không có trong PROGRESS/tài liệu**: `20 - v3 Home`, `21 - v3 App`, `22 - v3 Admin`, `29 - v3 Assets`, `24 - CashBack Dashboard / System`, `25 - User Dashboard / ACRU`, `26 - Admin Dashboard / ACRU`, `27 - Website`. Là các lần thử khác, không được tài liệu hóa. **Không dùng, không sửa, không xóa.**
- Trang 02 có ~40 component set, tài liệu đặt thành frame `Doc/<Tên>` xếp dọc rất dài (trục y tới ~20.000), tọa độ tuyệt đối.
- Button: 5 Type (Primary, Secondary, Ghost, **Danger**, **Accent**) × 6 trạng thái = 30 variant. Accent (nút "Lấy mã" voucher) không có căn cứ nghiệp vụ.
- Có component lọt từ ý tưởng không có căn cứ: `Voucher Card`, `Product Card` (chip "Hoàn ~… ₫" coral), `Promotion Banner`. Đây là lý do coral/“Ưu đãi” từng rò vào trang chính.
- `Store Card` chỉ có Shopee và đặt cứng; `Status Badge` đúng 5 trạng thái tiền nhưng **không có** badge cho rút tiền, tài khoản, health, cờ gian lận.
- `Table Row` chỉ chứa chữ nên bảng dữ liệu phải dựng bằng layer rời (Q-24) → khó bảo trì, dễ "detached".
- Sidebar admin: 9 variant nguyên chiều cao (260×720) chỉ để đổi mục active.

## 3. Giữ ý tưởng (đúng, dùng lại về nội dung, **dựng lại sạch**)
1. Danh sách màn + trạng thái trong `screen-inventory.md` (U-01…U-12, A-01…A-10, S-xx): đây là nguồn kiểm kê chuẩn.
2. Microcopy lỗi đã khớp mã (login/register/verify/reset/withdraw…), câu trung tính ở quên mật khẩu, "24–48 giờ" khi chưa thấy đơn.
3. Q-02/03/04 (tương phản), Q-07 (ví 3 số, "Đã xác nhận" thuộc đơn), Q-08, Q-09 (nút Rút tiền bật, có disabled), Q-10, Q-11, Q-12, Q-14, Q-17…Q-22, Q-26.
4. Quy ước tên frame `[U-06] Links / Mobile / Vừa tạo`, dòng "Căn cứ" dưới mỗi hàng, cặp token màu đã kiểm.
5. Mobile 390 là bản chính; tab bar Link·Đơn·Ví·Rút; bottom sheet thay dialog trên mobile; admin dùng "xác nhận + lý do" (Q-20).
6. Bộ icon Lucide 1.75 (≈58 icon): dùng làm checklist icon cần có, vẽ lại SVG.

## 4. Lỗi phải tránh (rút từ "Chưa làm / giới hạn" và từ quan sát file)
| # | Lỗi v2 | Cách v3 phòng |
|---|---|---|
| L1 | Prototype chỉ 3/6 luồng, luồng 2, 4, 6 chỉ có sơ đồ | Lô 11 làm đủ 6 luồng, mỗi luồng có Flow starting point + nhánh lỗi chính; sơ đồ nào cũng trỏ frame thật |
| L2 | Hero/khoảng cách section/footer mobile chỉ chỉnh nhẹ | Lô 5 có checklist nhịp 4/8 và kiểm 3 cỡ bằng screenshot thật, không nghiệm thu khi chưa nhìn ảnh |
| L3 | Admin chỉ 2 màn có bản 1024 | Mọi màn admin chính có 1024 (xem Q-33); dialog/drawer chỉ cần 1440 |
| L4 | Không kiểm trình đọc màn hình, không kiểm tương phản tự động toàn frame | Script đo tương phản theo cặp token; ghi rõ "chưa test screen reader" ở báo cáo cuối nếu vẫn chưa |
| L5 | Bảng dựng từ layer rời (Q-24) | Làm `Data Table` thật: Row có slot cho badge/nút (INSTANCE_SWAP + BOOLEAN), Header, Sort, Footer phân trang |
| L6 | Component ý tưởng (Voucher/Product/Promo) nằm ở trang 02 lẫn component thật | Trang 02 **chỉ** component có căn cứ; ý tưởng sang trang 15 Proposals, dựng từ instance |
| L7 | Store hard-code | Mọi component có `Store` (INSTANCE_SWAP + TEXT) và BOOLEAN `Show store` (Q-27) |
| L8 | Tài liệu component ở frame `Doc/…` rải dọc 20.000px | Mỗi nhóm một section ngang có lưới, mô tả trong panel component, mục lục ở đầu trang 02 |
| L9 | Khi tạo instance, thuộc tính chữ lấy mặc định của variant đầu (DESIGN.md) | Quy tắc cứng trong brief: luôn set lại mọi TEXT property; kiểm bằng script quét chữ trùng mẫu |
| L10 | Không có số liệu chất lượng | Mỗi lô chạy script đếm: hex rời, instance bị detach, layer tên mặc định; ghi vào PROGRESS-v3 |
| L11 | Trang không tài liệu hóa (20–29) gây rối | v3 cấm trang không có trong bảng mục 3 của prompt; `99 - Scratch` dọn ở Lô 13 |
| L12 | Dữ liệu mẫu lệch giữa màn (từng 70.000 vs 250.000) | Một bảng dữ liệu mẫu duy nhất (Q-19) lưu trong PROGRESS-v3, Codex phải trích từ đó |
| L13 | Mã hiện chỉ có `/me/orders` với `product_name = null`, `order_ref` 4 ký tự cuối | Hàng đơn không bịa tên sản phẩm; xem Q-30 |
| L14 | Badge chỉ 5 trạng thái tiền, còn trạng thái khác dùng màu tạm | Thêm `Withdrawal Status`, `Account Status`, `Health Status`, `Flag Status` (cùng khung với `Status Badge`) |

## 5. Trạng thái / màn còn thiếu so với tài liệu
- **Có trong `08-api.md` nhưng không có trong inventory v2 và chưa có mã** (grep backend/frontend không thấy): `GET/PUT /admin/settings` (tỷ lệ, ngưỡng, hold_days), `POST/DELETE /admin/agent-keys` (key Muse AI), `GET /admin/audit-logs`, `POST /me/claims` (khiếu nại "mua rồi chưa thấy đơn", `04` luồng 7), `POST /admin/imports/orders-csv`. → Q-28.
- Trạng thái rút tiền `processing` (05) không có trong luồng admin v2.
- Trạng thái `degraded` của cookie (05) và `partial` sync (09) chưa có hiển thị riêng.
- Banner "sync không healthy → tiền có thể vào chậm" cho người dùng (09): v2 chỉ có ở Alert chung, thiếu component `Inline Banner` chuyên dụng (yêu cầu 4.3).
- Màn hình `reset/verify` đủ; chưa có màn "đang bị giới hạn tốc độ" dạng toàn trang (chỉ có lỗi trường).
- Trạng thái "Tính năng rút tiền tắt" (`withdrawals_disabled`) có trong inventory, cần frame riêng ở Rút tiền.
- Phân trang / tìm kiếm / lọc ngày chưa có component (`Pagination`, `Search Field`, `Date Range Filter`).
- Mobile admin dưới 1024: chỉ ghi chú hành vi (giữ như v2, đã chốt trong brief).

## 6. Bài học khi dựng v3 (2026-11-29)
- **Avatar header bị ẩn tái phát (nguyên nhân gốc):** trong `Header` (trang 02), `Avatar` và `Avatar Menu Indicator` cùng gắn vào MỘT thuộc tính boolean `Show avatar`. Khi đặt `visible=false` trực tiếp lên một trong hai (cả trên variant lẫn instance), Figma chuyển nó thành giá trị thuộc tính, nên ẩn mũi tên cũng tắt luôn avatar, và đặt lại variant có thể trả lại trạng thái cũ. Cách sửa: không ẩn lá bằng `visible`; ở variant Mobile Member Default đã gỡ liên kết `visible` của mũi tên (chỉ giữ `mainComponent`) rồi ẩn; mọi instance đặt `Show avatar=true` (66 instance). Nếu cần tách hẳn, thêm boolean riêng `Show menu arrow`.
- **Override instance lồng bị mất:** đổi `mainComponent` của instance lồng (vd `Available balance` trong `Wallet Summary`) không bền khi component cha đổi. Cách đúng: mở thành thuộc tính INSTANCE_SWAP ở component cha (`Balance hero`) rồi đặt giá trị trên instance cha. Sự cố làm 3 frame Homepage khách quay lại khối xanh đặc.
- **Node ẩn không xuất hiện** trong `findOne` của instance; kiểm tra bằng thuộc tính thay vì tìm layer.
- Đặt độ mờ cho paint sau khi gán biến; nạp đủ font trước khi sửa chữ; `layoutGrow` chỉ số nguyên; `get_screenshot` gọi riêng, không gộp với Bash.
- Cột 2 thẻ cân đáy: thẻ cao hơn HUG, thẻ còn lại FILL (cả hai FILL thì cột co lại).

## 7. Chuyển sang Figwright (lượt vá AUDIT FINAL v3, 2026-11-29)
- **Lý do:** Figma MCP chính thức (gói Education) chạm giới hạn lượt gọi giữa lô pa2/pa3: Codex không chụp được ảnh kiểm, `use_figma` báo hết lượt. Figwright (`@figwright/mcp`, qua plugin cục bộ) không giới hạn lượt. Chỉ có MỘT kết nối plugin, nên chỉ MỘT agent ghi Figma tại một thời điểm (Claude tự làm, không giao Codex song song).
- **Kiểm tra đúng file trước MỌI lệnh ghi:** gọi `ping`, đọc tên file + tên trang trả về; phải là `CashBack – Product Design v3` (`8Dgxz00WOPIaFrkZGTKLEU`). Nếu ping báo file khác → DỪNG, báo PO, không sửa. Không mở file Figma khác (kể cả file v2 `F9j60hceMWa7Hyn0K48TEO`) trong lúc đang chạy: plugin sẽ trỏ sang file đó.
- **Vẫn theo `figma-use`:** nạp font trước khi ghi chữ, Auto Layout, resize trước FILL/HUG, không xóa node bên trong instance.
- **Bài học dữ liệu:** (a) Codex báo "đạt" tương phản bằng cách đặt token muted = trắng → luôn đọc lại GIÁ TRỊ biến, không tin con số trong báo cáo; (b) khi Codex "sửa bố cục" bảng, dữ liệu mẫu bị đồng nhất sai (5 dòng đều user01) → nghiệm thu phải đối chiếu nội dung, không chỉ bố cục.
- **Tình trạng khi viết:** server `figwright` CHƯA có trong `claude mcp list` của Claude Code (chỉ có trong `~/.codex/config.toml`); đăng ký bằng `claude mcp add figwright -- npx -y @figwright/mcp@latest` cần PO cho phép.


## Bài học v4 (2026-11-30): Figwright, hạn mức, chia vai Claude/Codex
1. **Script `use_figma` lỗi hoàn tác TOÀN BỘ thay đổi của lần chạy đó.** Đây là nguyên nhân các báo cáo "thay đổi tự mất" của Codex. Viết script idempotent, kiểm kê trước, đọc `name` TRƯỚC khi `remove()`, và kiểm lại bằng một lần đọc sau khi chạy.
2. **Ảnh Figwright có thể cũ** sau khi sửa bằng công cụ khác (ảnh `146:8658` giống hệt ảnh trước khi sửa). Nghiệm thu bằng `get_screenshot` chính thức; ảnh Figwright chỉ dùng cho frame chưa sửa.
3. **Codex dừng sớm với brief lớn** (4 lượt cho pb2c, 4 lượt không để lại gì cho pb2e1). Chia lô nhỏ, liệt kê ID frame chính xác (kiểm kê trước khi viết brief), cho phép sửa đúng component cần. Khi Codex thất bại 3 vòng cho cùng một lỗi, Claude tự sửa bằng Plugin API.
4. **Brief giả định sai cấu trúc** (Rút tiền là frame dựng tay, không phải component; `Size=Sm` có sẵn) khiến Codex dừng đúng luật. Đọc cấu trúc thật trước khi giao.
5. Dùng Monitor chỉ khớp dòng `mcp:` của harness và lỗi hệ thống (không quét chữ trong prompt Codex in lại); thông điệp resume truyền qua file.
6. Hạn mức Figma MCP chính thức (Education) hạn chế xuất hàng loạt ảnh; chia theo trang, ưu tiên ảnh ghép thu nhỏ.

## Quy tắc test UI (Q-78, Tailwind)
- Test kiểm theo hành vi và a11y: `getByRole('button', { name })`, `aria-invalid`, `aria-busy`, `aria-disabled`, `aria-current`, nội dung. KHÔNG assert tên class Tailwind (đổi style không được làm vỡ test).
- Reviewer từ chối nhánh `task/UI-*` có test assert class. File `components/ui/**`, `tokens.css`, `globals.css`, `lib/**`, `next.config.ts` do Claude giữ; `scripts/codex-task.sh` chặn commit nếu Codex đụng vào.
- Gate backend phải **0 skip**: cần Postgres (`make db-up`, `DATABASE_URL=postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/cashback`). Có skip là gate đỏ, không commit.
- **Ảnh nghiệm thu không được chứa bí mật (Q-80):** không commit ảnh có QR/secret TOTP, mã khôi phục, email thật, số tài khoản đầy đủ, cookie. Chụp bằng dữ liệu `backend/scripts/seed_ui_review.py` (email `review-*@example.test`, TOTP giả `JBSWY3DPEHPK3PXP`, số TK giả) rồi chạy `clean`. Màn thiết lập MFA chỉ chụp với secret giả. Không sửa tay DB dev.
- **Git (Q-83):** KHÔNG dùng `git add -A` hay `git add .`; chỉ add đúng đường dẫn đã sửa (`git add frontend/src docs/design …`) rồi `git status` kiểm tra trước khi commit. Thư mục/ file của công cụ ngoài (`.agents/`, `codex-design-toolkit/`, `CODEX_FIGMA_TOOLKIT_REPORT.md`) đã nằm trong `.gitignore`. `.env.example` chỉ commit khi toàn biến mẫu không bí mật (giá trị thật như `SHOPEE_AFF_ID`, `CORS_ORIGINS=*` thì không).
- **Dữ liệu nghiệm thu dùng sổ cái thật:** số dư review sinh từ `ledger.post` (không đặt thẳng vào `wallets`); `clean` tắt trigger sổ cái trong một transaction, chỉ với DB cục bộ.

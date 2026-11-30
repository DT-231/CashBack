# LÔ pa4 — Canvas, tài liệu trong Figma, biến, prototype (mục 12, 13 + cập nhật F1/F2/F7)
TRANG ĐƯỢC SỬA: 01, 02, 03, 04, 05 (chỉ biến Hero title), 10, 11, 13, 15 và biến toàn file. Làm SAU khi pa1, pa2, pa3 đã xong (frame gốc đã đổi).

## Mục 12
- **Trang 13 Handoff:** sửa số liệu (80 component set — đếm lại thật; màn U-06…U-12; luồng F1…F8); bỏ thẻ "Chi tiết link (đề xuất)" khỏi Consistency board; sửa thumbnail mobile Homepage bị cắt; gắn biến cho `Hero title` trắng (6 fill rời trang 05).
- **Trang 04 IA:** xóa 3 Tab Bar cũ và spinner đè; mục C theo Q-43 (5 tab: Trang chủ, Link, Đơn, Ví, Tài khoản); thêm `/account` vào sitemap và ma trận quyền; menu mobile thành viên theo quy tắc H-02.
- **Trang 15, 01, 02:** dời các frame/khung đè nhau (A-13/U-12b, A-14/U-16, U-14 Desktop/Mobile, Grid/Icons…, List Row/Action Item); thêm thẻ `shadow/raised` vào Foundations; sửa 10 chữ tràn và 4 fill rời ở trang 02; gắn text style cho nhãn F7, F8 trang 11.
- **Biến:** bỏ 23 biến FLOAT trùng giữa Primitives và Semantic (giữ một nơi, CẬP NHẬT binding trước khi xóa, kiểm không còn binding hỏng); xóa mode Dark của Semantic (Q-58).
## Mục 13 + luồng
- Dựng lại trang 11 Prototype từ frame mới (Header Tablet, A-05 mới, U-08, U-17, H-06b, H-07…); F2 và F7 đi qua U-08 MVP (Q-55), KHÔNG đi qua U-14 (ĐỀ XUẤT); thêm F1 nhánh "link được giữ lại sau đăng ký" (H-01 dán link → đăng ký → H-06b) ở trang 10 và 11; nối "Vì sao tiền đang chờ?" → U-17 (sheet/dialog).
- 4 frame mồ côi (U-03 thành công, U-05 thành công, S-04, S-02): thêm lối vào hợp lý (đường dẫn ở luồng F nào) hoặc bỏ khỏi trang prototype; sửa ghi chú F8.

## PHẦN DƯ pa2b (làm TRƯỚC mục 12, 13; Claude đã xác nhận A-05 dữ liệu mẫu và U-17 stepper đã đạt, không làm lại)
1. **Token (quan trọng):** xem `pa2b-fix.md` mục D — `color/text/on-primary-muted` (`VariableID:201:20570`) hiện alias `color/ffffff`; tạo Primitives `color/eaeeff` = `#EAEEFF` và alias mode Light (4,68:1 trên #3858F5). Đọc lại `get_variable_defs` xác nhận. Dòng "Tối thiểu…" nằm ở frame U-10/Wallet Summary (Balance Hero Compact trong form rút) — tìm theo chữ "Tối thiểu" bằng `scan_text_nodes`, kiểm cỡ chữ ≥12px và fill bind `on-primary-muted`.
2. `List Row` có cửa hàng: icon cửa hàng + chữ "Shopee" ở U-07 bị vỡ (icon chồng/tỉ lệ sai). Sửa ở component gốc, icon 16px căn giữa dọc với chữ, cách 4px.
3. U-12 mobile (168:36743, 168:36867, 168:36994, 168:37130, 168:37259) và desktop: tiêu đề thẻ "Thông tin đăng nhập"/"Tài khoản ngân hàng" cỡ ~24px gần bằng tiêu đề trang → đưa về Section Heading (≈18–20px) như các màn khác; kiểm cả U-10 mobile "Lịch sử rút tiền".
4. Chụp và xem thật U-08 desktop 143:8082, U-12 các node trên, U-17 desktop 203:33036.
5. H-07 nút đóng `227:14308`: đặt `aria-label="Đóng"` vào DESCRIPTION của component (nếu là instance → sửa ở component gốc).
Báo cáo phần dư riêng (bảng 1–5), rồi mới sang mục 12, 13.

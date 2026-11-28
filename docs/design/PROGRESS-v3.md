# PROGRESS v3 – CashBack – Product Design v3

**Figma:** https://www.figma.com/design/8Dgxz00WOPIaFrkZGTKLEU · fileKey `8Dgxz00WOPIaFrkZGTKLEU` · plan DT (`team::1510926121295308364`, seat Full)
File cũ `F9j60hceMWa7Hyn0K48TEO`: **chỉ đọc**. Font Be Vietnam Pro: xác nhận có (Thin…Black, 2026-11-28).

Phiên bị ngắt: đọc file này, kiểm kê chỉ đọc theo TÊN trong file v3, làm tiếp lô đầu tiên chưa tick.

## Lô
- [x] Lô 0: preflight + `lessons-v2.md`
- [x] Lô 1: báo cáo, PO duyệt (2026-11-28)
- [x] Lô 2: file + 17 trang + Foundations (11 section, 107 variables, 16 text style, 2 effect, 4 grid; 1 vòng; audit: 365 node, 0 fill rời, 0 layer mặc định, 172/172 chữ có style)
- [x] Lô 3a Components (Icons 61 · Actions · Inputs · Feedback): 23 component set; audit 0 fill rời, 0 layer mặc định, 0 chữ không style, 227 instance liên kết; 4 lượt Codex (3 lượt đầu dừng sớm vì brief quá lớn/thứ tự phụ thuộc sai, lượt resume hoàn tất)
- [x] Lô 3b-1 Data display · 3b-2 Navigation/Overlays · 3c Layout/Domain: trang 02 có 77 component set, 0 mô tả thiếu, 3613 instance, 0 detached; vòng sửa 1 (gán style cho 205 chữ, bind 60 fill trắng vào color/surface)
- [x] Lô 4 Patterns (trang 03, 9 frame) + IA (trang 04, 3 frame): 0 hex rời, 0 layer mặc định, 163 instance liên kết
- [~] Lô 5 Homepage: dựng lại lần 2 bằng Claude (không dùng Codex) theo phản hồi PO 2026-11-29: 5 frame `[H-01…H-05]` (Desktop Khách, Desktop Đã đăng nhập, Mobile Khách, Mobile Đã đăng nhập, Mobile mời đăng ký). Tablet 768 và 8 trạng thái form/dữ liệu chưa dựng lại (đã xóa bản cũ). CHỜ PO DUYỆT THẨM MỸ
- [ ] Lô 6 Auth · 7a/b/c User App: DỪNG theo lệnh PO; trang 06 (5 frame) và 07 (47 frame) là bản dở của lượt bị ngắt, chưa nghiệm thu
- [ ] 4 Patterns + IA · [ ] 5 Homepage · [ ] 6 Auth · [ ] 7a/b/c User App
- [ ] 8 Admin · [ ] 9 System States · [ ] 10 User Flows · [ ] 11 Prototype + Motion · [ ] 12a/b Roadmap v2 · [ ] 13 Handoff/Proposals/Cover

## Trang (node id)
00 `0:1` · 01 `1:2` · 02 `1:3` · 03 `1:4` · 04 `1:5` · 05 `1:6` · 06 `1:7` · 07 `1:8` · 08 `1:9` · 09 `1:10` · 10 `1:11` · 11 `1:12` · 12 `1:13` · 13 `1:14` · 14 `1:15` · 15 `1:16` · 99 `1:17`

## Dữ liệu mẫu duy nhất (Q-19) – mọi màn phải dùng đúng bảng này
| Mục | Giá trị |
|---|---|
| Người dùng | `user01@example.com` |
| Ví | Có thể rút **250.000 ₫** · Chờ xác nhận **24.225 ₫** · Đang khóa **100.000 ₫** (khớp yêu cầu rút #18) |
| Mã link | `k7m2p9` → `cashback.vn/go/k7m2p9` (domain là mẫu) |
| Đơn | `order_ref` chỉ 4 ký tự cuối, ví dụ `···4821`; không có tên sản phẩm (Q-30) |
| Tài khoản NH | `•••• 6789`, tên TK in hoa không dấu |
| Số cấu hình | 60% · 7 ngày · 100.000 ₫ · 48 giờ: ghi chú "dữ liệu minh họa, UI đọc từ API" |

## Chất lượng đo được (cập nhật mỗi lô)
| Lô | Frame | Hex rời | Detached | Layer tên mặc định | Vòng sửa |
|---|---|---|---|---|---|
| 2 | 11 section | 0 | 0 | 0 | 1 |
| 3a | 5 section, 23 set | 0 | 0 | 0 | 4 lượt |
| 4 | 12 frame | 0 | 0 | 0 | 0 |
| 5 | 15 frame | 0 | 0 | 0 | 0 |
| 3b/3c | 10 section, 77 set | 0 | 0 | 0 | 1 |

## Chấm thẩm mỹ tổng thể (bắt buộc từ 2026-11-29)
Mỗi lô màn hình: đặt ảnh full-page cạnh mốc v2 (`F9j60hceMWa7Hyn0K48TEO`) và chấm từng section: phân tầng nền, lưới 1440/768/390, phân cấp chữ, minh họa, footer. v3 phải tốt hơn v2 ở mọi section; không chỉ đếm lỗi kỹ thuật. Lỗi bố cục (cắt section, trống mảng lớn, tràn chữ, nút sai loại) là P0.

## Chưa làm / giới hạn
- Homepage: chưa dựng Tablet 768 và các trạng thái form/dữ liệu (focus, lỗi, đang gửi, thành công, trống, đang tải, lỗi, mất mạng) sau lần dựng lại.
- Trang 06 (5 frame) và 07 (47 frame) là bản dở của lượt Codex bị ngắt, chưa nghiệm thu, sẽ dựng lại theo chuẩn mới.
- Mode Dark của collection Semantic chỉ là bản sao Light (Figma tự sao khi tạo mode); tài liệu đã cảnh báo, chưa trong phạm vi.
- Một số khoảng cách trong layer tài liệu trang 01 là số trực tiếp, chưa bind variable (chỉ ảnh hưởng frame tài liệu).

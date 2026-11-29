# LÔ pb2c1 — Hero Home: hoàn thiện khách + sửa hero sai ở màn thành viên (Claude đã quyết; chế độ tự chủ `autonomous-finish.md`)

Thay thế phần "Việc 1" của `pb2c-home-structure.md` (brief đó quá lớn và liệt kê nhầm frame; Claude đã kiểm kê lại). CHỈ làm hai nhóm dưới đây. KHÔNG đụng section khác, KHÔNG tách/đổi thứ tự section (lô sau), KHÔNG sửa trang 11/16/02.

## Nhóm A — Hero khách (8 frame, trang 05)
H-01 `132:1113` (desktop 1440), H-03 `132:1849` (tablet 768), H-05 `132:2548`, H-07 `132:3199` (mobile; H-07 chỉ có hero + lớp phủ + bottom sheet), H-08 `135:12176`, H-09 `135:12317`, H-10 `135:12458`, H-11 `135:12602`.
Làm một frame mẫu (H-01, rồi H-05) cho đúng, sau đó nhân sang các frame còn lại bằng script lặp theo tên layer. H-09–H-11 đã có hàng tin cậy mới; chỉ kiểm lại.
1. **Hàng tin cậy** (`Trust points`): đúng BA mục, mỗi mục một icon `icon/check` 16 + chữ: `Hiện sau 24 đến 48 giờ` · `Rút từ 100.000 ₫` · `Số dư không bao giờ âm`. Style `Body Small` (14), màu `color/text/on-dark-muted`; xếp ngang cách đều `space/24` (desktop, tablet), dọc `space/8` (mobile). Không mục "Hiện chỉ hỗ trợ Shopee" (đã có chip). Không dấu chấm giữa chữ, không khoảng cách lệch.
2. **Nút "Cách hoạt động"**: thay bằng instance `Text Link` Theme=On Dark (icon mũi tên, nhãn `Cách hoạt động`). Mép trái chữ/icon thẳng hàng với mép trái chip và tiêu đề hero (không lệch ~16 px như hiện nay). Giữ liên kết trỏ đến `#how-it-works` như hiện có.
3. **Hero Cards** (desktop và tablet nếu hai cột): căn giữa theo chiều dọc so với cột chữ. Mobile: để dưới phần chữ như hiện tại.
4. Chiều cao hero tự co theo nội dung, không để khoảng trống lớn dưới hàng tin cậy.

## Nhóm B — Màn THÀNH VIÊN mang nhầm hero của khách (lỗi tồn tại từ v3)
H-12 `137:2661`, H-13 `137:2874`, H-14 `137:3077`, H-15 `137:3299` (mobile 390, "Dữ liệu / Trống, Đang tải, Lỗi, Mất mạng") có Tab Bar và Wallet/Recent links nhưng `Section / Hero` là hero khách ("Nhận lại 60% hoa hồng", ~1005 px). Màn thành viên chuẩn là H-06 `133:4608` với `Section / Hero` cao ~268 "Chào mừng quay lại".
Mỗi frame trong bốn frame: (1) nhân bản `Section / Hero` từ H-06 `133:4608` vào đúng vị trí hero cũ (sau Header, và sau Alert Banner ở H-15), giữ chữ, ô dán link, mọi instance; (2) XÓA `Section / Hero` khách cũ của CHÍNH frame đó (kể cả các hàng ẩn Codex đã tạo nhầm bên trong nó, cho phép xóa vì nằm trong hero cũ); liệt kê id trước khi xóa. KHÔNG xóa Wallet/Recent links/How it works short/Footer/Tab Bar. Giữ nội dung trạng thái (trống/đang tải/lỗi/mất mạng) của các section. Kiểm bằng ảnh: bốn frame phải trông liền mạch với H-06 và có chiều cao giảm khoảng 740 px.
H-06b `227:14316` (Link được giữ lại) đã đúng hero thành viên: chỉ chụp kiểm, không sửa.

## KHÔNG
Không tạo H-19/H-20, không tách section, không sửa component gốc, không thêm hex rời (bind biến/text style), không dùng Figma MCP chính thức. Chỉ xóa node trong Nhóm B như nêu.

## NGHIỆM THU (Claude xem ảnh)
- [ ] Hero khách: hàng tin cậy 3 mục sạch; "Cách hoạt động" thẳng mép trái; Hero Cards căn giữa dọc (desktop).
- [ ] H-12–H-15 dùng hero thành viên; không còn "Nhận lại 60%" trong các frame này; chiều cao giảm; không chồng/cắt.
- [ ] 0 hex rời, 0 layer tên mặc định ở phần đã sửa; mọi instance còn liên kết.
Báo cáo: bảng nhóm A (từng frame) + nhóm B (từng frame, id đã xóa), id frame, ảnh sau sửa, chiều cao trước/sau. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật và đã chụp ảnh.

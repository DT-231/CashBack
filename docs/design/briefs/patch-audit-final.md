# Brief: vá theo AUDIT FINAL v3 (nguyên văn yêu cầu của PO)

Lưu nguyên văn yêu cầu này vào `docs/design/briefs/patch-audit-final.md` TRƯỚC khi làm, rồi làm theo file. Đây là lượt vá theo `AUDIT FINAL v3`. Làm liên tục, không dừng hỏi; điểm mơ hồ chọn phương án an toàn, ghi Q-xx, làm tiếp. Cập nhật PROGRESS-v3.md và commit sau mỗi nhóm. Mọi mục sửa xong phải được chụp lại ảnh SAU KHI SỬA để xác nhận (không dùng ảnh chụp trước khi sửa).

# Quyết định đã chốt (ghi Q-xx tương ứng)

- **Q-tablet:** ở 768, thành viên dùng `Header Device=Desktop` rút gọn (logo, 4 mục menu, số dư, avatar), KHÔNG dùng Tab Bar. Khách ở 768 dùng Header Desktop của khách. Tạo variant `Device=Tablet` nếu cần.
- **Q-U08:** kiểm tra `/me/orders` (types.ts, orders/schemas.py). Nếu có trạng thái + mốc thời gian (tạo, xác nhận, giữ đến) → U-08 Chi tiết đơn là MVP, mở từ dòng ở U-07 (sheet trên mobile, panel/trang trên desktop), dữ liệu lấy từ danh sách, không cần API mới. Nếu thiếu mốc thời gian → U-08 MVP chỉ hiện trạng thái hiện tại + ngày hold dự kiến nếu có; dòng thời gian đầy đủ đưa vào Proposals. F2, F7 sửa theo quyết định này; F7 không được đi qua màn ĐỀ XUẤT (U-14).
- **Q-tổng quan:** "Tổng quan của bạn" chỉ hiển thị số đúng tuyệt đối. Nếu `/me/links` không trả tổng toàn bộ: đổi nhãn thành "Trong N link gần nhất" (N = số link đã tải) hoặc chỉ giữ "Link nhiều lượt bấm nhất" trong N link gần nhất; thêm task backend T-077 "API tổng số link và tổng lượt bấm" vào backlog.
- **Q-kênh hỗ trợ:** dùng chữ giữ chỗ `[Kênh hỗ trợ – PO điền]` ở mọi câu "liên hệ hỗ trợ", footer có mục "Hỗ trợ" trỏ tới placeholder này; ghi vào HANDOFF "PO cần quyết kênh hỗ trợ (email / fanpage / Zalo)".

# Nhóm 1 – P0

1. **Tablet thành viên (H-04, H-17 và mọi frame 768 thành viên):** áp Q-tablet; kiểm tra menu active đúng trang.
2. **A-05 Rút tiền admin (1440 và 1024):**
   - Đối chiếu `types.ts`, `api-client.ts`, `payout/schemas.py`, `payout/service.py`: liệt kê đủ trạng thái (`pending`, `approved`, `processing`, `paid`, `rejected`, `failed`…) và hành động hợp lệ theo từng trạng thái; ghi bảng vào DECISIONS.
   - Hành động theo hàng: Chờ duyệt → `Duyệt` + `Từ chối`; Đã duyệt/Đang xử lý → `Đánh dấu đã chuyển` + `Xem số TK` + `Báo lỗi` (adminFail); Thất bại → hiện lý do và hành động backend cho phép. Mọi nút trong bảng là nút Text (A9); nút Từ chối/Báo lỗi trong dialog là Danger.
   - Thêm badge `Thất bại` (và `Đang xử lý` nếu có) vào Status Badge; tên theo bộ Q-47 mở rộng.
   - Thêm dialog Báo lỗi (lý do bắt buộc theo giới hạn backend).
   - Bảng có thêm cột `Ngày gửi` và `Ngân hàng`; cột Số tiền căn phải; tiêu đề cột thẳng hàng ô dữ liệu (dùng cùng một độ rộng cột cho header và row); thêm nút `Xuất CSV` (adminExportCsv), ô tìm kiếm, phân trang "Xem thêm" nếu API hỗ trợ (nếu không, ghi Proposals).
   - Dialog Xem số tài khoản: thêm trạng thái SAU khi xác nhận: hiện số đầy đủ, nút sao chép, ghi chú "Tự ẩn sau 30 giây" và "Đã ghi vào nhật ký"; thêm trạng thái đã ẩn lại.
   - Dialog Duyệt: bỏ dòng "Số dư có thể rút còn lại" (gây hiểu nhầm), thay bằng "Hạn xử lý: trong 48 giờ kể từ <ngày gửi>".
   - Mã giao dịch dùng Input một dòng, không dùng Textarea.

# Nhóm 2 – P1

3. **Dữ liệu mẫu A-02 khớp A-05** (số yêu cầu chờ duyệt và tổng tiền đúng với các hàng trong bảng).
4. **U-09 cột số tiền thẳng hàng:** List Row desktop có cột badge độ rộng cố định (để trống khi không có badge) sao cho số tiền mọi dòng cùng mép phải.
5. **Chữ xuống dòng sai:** "Vietcombank · •••• 6789" không được ngắt giữa chuỗi che số (nowrap cho cụm `•••• 1234`); "Yêu cầu rút #18" không xuống 2 dòng ở U-10/U-11 mobile (cho cột chữ FILL, số tiền/badge HUG); U-06 mobile hiển thị mã link (`k7m2p9`) làm dòng chính, URL đầy đủ ở dòng phụ cắt bằng dấu "…" ở cuối, không ngắt ở "/".
6. **Tương phản Balance Hero:** tạo token `color/text/on-primary-muted` đạt ≥ 4,5:1 trên `#3858F5` (kiểm tra bằng công thức WCAG, ghi tỉ lệ vào tokens.md) và dùng cho nhãn "Có thể rút" và dòng "Tối thiểu…" ở mọi biến thể Balance Hero. Kiểm tra lại mọi cặp chữ/nền dùng `on-dark-muted`.
7. **Phân biệt số dư:** khối "Đang chờ chi trả" thêm dòng phụ "Đã trừ khỏi số dư có thể rút". Áp ở Ví, Homepage thành viên, Admin nếu có.
8. **Màu số tiền U-07:** chỉ đơn `Có thể rút` (và `Đã chi trả` nếu là tiền đã về) dùng màu success; đơn `Đang chờ`/`Đã xác nhận` dùng màu chữ thường; `Đã hủy` dùng màu chữ phụ. Thêm chevron cuối dòng cho dòng bấm được (nếu Q-U08 là MVP).
9. **Link khách được giữ lại sau đăng ký:** thêm frame H-06 biến thể "Vừa đăng nhập từ link đã dán": ô dán link đã điền sẵn link cũ + toast/banner "Đã giữ link bạn dán, bấm Tạo link để tiếp tục"; cập nhật F1 trên trang 10 và 11.
10. **"Vì sao tiền đang chờ?" có đích:** thiết kế bottom sheet (mobile) / dialog (desktop) giải thích 3 giai đoạn (chờ Shopee xác nhận 24–48 giờ → giữ thêm N ngày → có thể rút), dùng số cấu hình từ API; nối prototype.
11. **System States (trang 09):** header khách không tô "Trang chủ"; thêm bản header thành viên cho 404, lỗi chung, mất mạng (ít nhất desktop + mobile).
12. **Tài liệu và canvas:**
    - Trang 13 Handoff: sửa số liệu (80 component set, U-06…U-12, F1…F8); bỏ thẻ "Chi tiết link (đề xuất)" khỏi Consistency board; sửa thumbnail mobile Homepage bị cắt; gắn biến cho `Hero title` trắng (6 fill rời trang 05).
    - Trang 04 IA: xóa 3 Tab Bar cũ và spinner đè; cập nhật mục C theo Q-43 (5 tab); thêm `/account` vào sitemap và ma trận quyền; menu mobile thành viên theo quy tắc H-02.
    - Trang 15, 01, 02: dời các frame/khung đè nhau (A-13/U-12b, A-14/U-16, U-14 Desktop/Mobile, Grid/Icons…, List Row/Action Item); thêm thẻ `shadow/raised` vào Foundations; sửa 10 chữ tràn và 4 fill rời ở trang 02; gắn text style cho nhãn F7, F8 trang 11.
    - Biến: bỏ 23 biến FLOAT trùng giữa Primitives và Semantic (giữ một nơi, cập nhật binding); xóa mode Dark của Semantic (chỉ là bản sao) và ghi Q-xx "Dark mode ngoài phạm vi MVP".
13. **Prototype trang 11:** thêm lối vào cho 4 frame mồ côi (U-03 thành công, U-05 thành công, S-04, S-02) hoặc bỏ chúng khỏi trang prototype; sửa ghi chú F8.

# Nhóm 3 – P2 (làm nhanh, không mở rộng phạm vi)

14. Biến thể nút `Text Link` không padding ngang; dùng cho "Thêm tài khoản ngân hàng", "Đăng xuất" và các link nằm trong dòng chữ.
15. Chip "Chờ 48 giờ" dùng Status Badge (cùng cỡ chữ).
16. U-12 desktop: thẻ "Thông tin đăng nhập" co theo nội dung (không kéo bằng thẻ phải). U-10 desktop: cột phải không để khoảng trống lớn (lịch sử co theo nội dung, căn đầu).
17. Banner "Đủ mức rút tối thiểu" (Q-51): bỏ lặp số tiền, thêm nút Text "Rút tiền".
18. H-07 bottom sheet thêm nút đóng (icon X, aria-label).
19. Sidebar admin: thêm khối cuối có tên/email admin, trạng thái phiên TOTP (còn hiệu lực/hết hạn), nút Đăng xuất.
20. H-01: thẻ Shopee bớt chiều cao trống; "Câu hỏi nhanh" cùng độ rộng và căn với Stepper.
21. Ghi chú dev trong HANDOFF: nút chỉ có icon cần `aria-label` và vùng bấm 44 px; placeholder `#8992A5` không đạt 4,5:1 nhưng là placeholder (chấp nhận, ghi rõ) hoặc làm đậm lên `#6B7385`.

# Kết thúc

- Chạy lại toàn bộ script Tầng 1 trên MỌI trang (00–15), báo bảng số liệu sau vá (fill rời, chữ không style, tràn, chữ hẹp > 2 dòng, khung đè nhau, frame prototype mồ côi).
- Chụp ảnh độ phân giải đầy đủ SAU KHI SỬA cho mọi frame đã đụng tới, và cho các frame audit ghi "chưa xem ảnh": H-08…H-18, U-08, U-11, NAV, A-01, A-03, A-04, A-06…A-10, trang 02 và 03. Sửa lỗi thấy trên ảnh.
- Cập nhật HANDOFF.md (checklist sẵn sàng code: mọi mục "Sẵn sàng"), DECISIONS.md, tokens.md, PROGRESS-v3.md, backlog (T-077).
- Báo cáo theo số mục 1–21, ghi mục nào chưa làm và lý do; rồi dừng chờ tôi duyệt.

# Brief: đồng bộ giữa các trang và cá nhân hóa phần thành viên (PO, 2026-11-29)

Nguồn chuẩn cho đợt này (phiên có thể bị nén ngữ cảnh). Làm theo thứ tự Phần A → B → C. Phần đã làm ở đợt trước thì chỉ kiểm tra lại. Không dừng hỏi giữa chừng; điểm mơ hồ chọn phương án an toàn nhất, ghi Q-xx vào DECISIONS.md rồi làm tiếp. Cập nhật PROGRESS-v3.md và commit sau mỗi phần.

## PHẦN A. 10 điểm đồng bộ giữa các trang

1. **Page template** trên trang 03 - Patterns, mỗi mẫu quy định layout, độ rộng nội dung, khoảng cách, vị trí header trang:
   - Marketing (Homepage khách): dải nền xen kẽ, hero tối, tiêu đề lớn.
   - App-Tổng quan (Ví, Homepage đã đăng nhập): dải chào gọn, Balance Hero ở đầu, sau đó nội dung và danh sách.
   - App-Danh sách (Link của tôi, Đơn hàng): header trang, bộ lọc, List Row, Xem thêm.
   - App-Chi tiết (Chi tiết đơn, Chi tiết link): header có nút quay lại, khối tóm tắt, dòng thời gian hoặc danh sách liên quan.
   - App-Form (Rút tiền, Thêm tài khoản, Tài khoản): một cột tối đa khoảng 560px hoặc 2 cột cân chiều cao.
   - Auth (Đăng nhập, Đăng ký, quên/đặt lại mật khẩu, xác minh): chia đôi form và khối navy (đã có, chuẩn hóa thành template).
   - Admin: sidebar, header trang, thẻ "Việc cần xử lý" nổi bật, rồi thẻ số liệu và bảng.
   Chỉnh mọi màn hiện có theo đúng template của nó.
2. **Balance Hero dùng chung:** một component duy nhất cho số dư Có thể rút, biến thể: Đầy đủ (có nút Rút tiền: Ví, Homepage đã đăng nhập), Gọn (không nút: đầu form Rút tiền, hiện là bản riêng), Minh họa (nền trắng, nhãn "Ví dụ minh họa": Homepage khách), Admin (nhỏ, cùng ngôn ngữ).
3. **List Row dùng chung** cho Link của tôi, Đơn hàng, lịch sử Ví, lịch sử Rút tiền và các danh sách mobile. Chữ chính và dòng phụ bên trái (FILL); số tiền và badge bên phải trên CÙNG một hàng (HUG); hành động phụ là icon button; cả dòng bấm được (có trạng thái hover). Link của tôi bỏ lưới 3 thẻ, chuyển sang List Row (chỉ Homepage dùng thẻ cho Link gần đây). Lịch sử Ví đưa badge lên cùng hàng với số tiền.
4. **Header thành viên thống nhất** (avatar desktop đã khôi phục, kiểm tra lại): mọi trang thành viên desktop dùng đúng một biến thể (logo, menu, chuông thông báo nếu có ở Phần B, số dư, avatar và mũi tên); mobile dùng biến thể có tab bar, không có nút ba gạch. Soát Link, Đơn hàng, Chi tiết đơn, Ví, Rút tiền, Thêm tài khoản.
5. **Một quy tắc thẻ** cho User và Admin: thẻ thường nền trắng, viền 1px border, không bóng, bo 16px; phần tử con bo 8px; `shadow/raised` chỉ cho thẻ nổi (Hero Cards, Balance Hero, dialog, bottom sheet). Thẻ Admin đang phẳng không viền: thêm viền. Không còn thẻ lồng thẻ.
6. **Badge** (đã làm, chỉ kiểm tra): nền nhạt và chấm 6px. Soát Đơn hàng, Chi tiết đơn, Rút tiền, Admin Rút tiền, Admin Cờ gian lận, Admin Đơn hàng.
7. **Rút tiền cùng ngôn ngữ với Ví:** desktop 2 cột cân chiều cao (form trái, lịch sử phải, đáy thẳng hàng), Balance Hero dạng Gọn ở đầu form; mobile một cột.
8. **Admin Tổng quan:** áp quy tắc thẻ ở điểm 5; từng mục trong thẻ "Việc cần xử lý" bấm được để vào trang tương ứng (có hover).
9. **Chỉ 3 kiểu nút:** Primary (đặc, một nút mỗi vùng); Secondary (viền, chỉ khi thật cần, ví dụ Hủy trong dialog); Text (chữ primary kèm icon) cho mọi hành động phụ: Xem thêm, Xem tất cả, Cách hoạt động trên nền sáng, Thêm tài khoản ngân hàng, Sao chép (icon), nút trong bảng admin (Duyệt, Từ chối, Xem). Trên nền tối dùng biến thể viền trắng.
10. **Mang dấu hiệu Homepage vào App:** tiêu đề trang App dùng H1 khoảng 32px; icon tròn primary-subtle 32px cạnh tiêu đề section; mọi chỗ hiển thị tiền dùng cùng kiểu số của Balance Hero (₫ nhỏ và nhạt, chữ số tabular); khoảng trắng dọc giống Homepage.

## PHẦN B. Cá nhân hóa phần thành viên

Trước khi vẽ, đối chiếu backend (`backend/app/modules/*`, `frontend/src/lib/api-client.ts`): màn nào dữ liệu đã có API thì vào MVP (trang 07 - User App), màn nào cần API mới thì đặt ở trang 15 - Proposals kèm ghi chú "Cần backend: ...". Không vẽ số liệu hệ thống không tính được.

1. **U-12 Tài khoản** (tab Tài khoản mobile và mục Tài khoản trong menu avatar mở trang này): thông tin cá nhân và trạng thái xác minh email; danh sách tài khoản ngân hàng (che số, mặc định, xóa, đang chờ 48 giờ); đổi mật khẩu; đăng xuất mọi thiết bị. Desktop và mobile, đủ trạng thái (mặc định, đang lưu, lỗi, thành công, chưa xác minh email). Cập nhật Q-43.
2. **U-13 Tổng quan cá nhân** (Homepage đã đăng nhập, dưới Balance Hero): tổng đã nhận từ trước tới nay, tiền hoàn tháng này, số đơn đang chờ, link hiệu quả nhất. Biểu đồ tiền hoàn theo tháng: có API thì vào MVP, không thì Proposals. Có trạng thái người dùng mới.
3. **U-14 Chi tiết link:** lượt bấm, số đơn, tiền hoàn của link; danh sách đơn từ link đó; sao chép, mở Shopee. Mở từ một dòng ở U-06 và từ "Link hiệu quả nhất" ở U-13.
4. **Lời nhắc theo ngữ cảnh** trên Ví và Homepage đã đăng nhập (Inline Banner hoặc Hint): "Còn N ngày nữa X ₫ sẽ có thể rút", "Bạn đã đủ mức rút tối thiểu", "Thêm tài khoản ngân hàng để rút tiền", "Xác minh email để bảo vệ tài khoản". Mỗi lúc tối đa một lời nhắc, thứ tự ưu tiên ghi trong DECISIONS.
5. **Thông báo trong ứng dụng** (chuông ở header và danh sách thông báo): đơn được xác nhận, tiền chuyển sang có thể rút, yêu cầu rút đã chi trả hoặc bị từ chối. Backend chưa có thì đặt toàn bộ ở Proposals, không đặt chuông ở header MVP.

Dùng đúng component và page template ở Phần A; dữ liệu mẫu theo bảng Q-19 (thêm số liệu mới và ghi vào bảng).

## PHẦN C. Hoàn tất và nghiệm thu

- Cập nhật `screen-inventory.md`, `figma-frames-v3.md`, User Flows (trang 10), thêm luồng: Homepage đã đăng nhập → Chi tiết link → Chi tiết đơn → Ví → Rút tiền; tab Tài khoản → U-12.
- Nhân bản lại prototype trang 11 theo frame mới, thêm các luồng mới.
- Chạy lại script soát chữ xuống quá 2 dòng trong vùng hẹp và nội dung tràn trên toàn file.
- Tạo frame "Consistency board" trên trang 13 - Handoff: hàng trên thu nhỏ bản desktop của Homepage khách, Homepage đã đăng nhập, Link của tôi, Chi tiết link, Đơn hàng, Ví, Rút tiền, Tài khoản, Đăng nhập, Admin Tổng quan, Admin Rút tiền; hàng dưới là bản mobile tương ứng.
- Tự xem ảnh độ phân giải đầy đủ của frame mới và các frame trước ghi "chưa xem" (Homepage đã đăng nhập tablet/mobile, Hero Cards tablet/mobile, A-02 1024, Rút tiền, Đăng nhập, Admin Tổng quan).
- Cập nhật DECISIONS.md, tokens.md, PROGRESS-v3.md; commit theo từng phần.
- Báo cáo theo số mục A1–A10, B1–B5, C; ghi rõ mục nào chưa làm hoặc đưa vào Proposals vì thiếu backend; đính kèm ảnh trước và sau cho các màn trong Consistency board; rồi dừng chờ PO duyệt.

Lưu nguyên văn yêu cầu này vào `docs/design/briefs/autonomous-finish.md` TRƯỚC khi làm, commit, rồi làm theo file (phiên có thể bị nén ngữ cảnh; file là nguồn chuẩn). Commit ngay các thay đổi docs đang chưa commit (DECISIONS Q-64, Q-65, brief, PROGRESS).

# CHẾ ĐỘ TỰ CHỦ ĐẾN KHI HOÀN TẤT

Từ bây giờ bạn tự quyết định mọi việc thiết kế và chạy liên tục cho đến khi hoàn tất toàn bộ thiết kế MVP. KHÔNG dừng để hỏi tôi, KHÔNG dừng chờ duyệt giữa các lô. Tôi chỉ xem kết quả cuối.

## Vai trò

- **Claude Code (bạn): Design Lead, người quyết định và người review.** Bạn quyết định hướng thiết kế, chia lô, viết brief cho Codex, nghiệm thu bằng ảnh sau khi sửa, chấm điểm, yêu cầu sửa, ghi quyết định, cập nhật tài liệu, commit. Bạn không tin báo cáo của Codex khi chưa xem ảnh.
- **Codex: người dựng trên Figma.** Codex thực hiện các thay đổi trên canvas qua Figwright (MCP qua plugin cục bộ) theo brief của bạn. Codex không tự đổi phạm vi, không tự quyết định nghiệp vụ.
- Bạn chỉ tự sửa trực tiếp trên Figma khi: sửa nhỏ dưới vài thao tác, hoặc Codex thất bại 3 vòng cho cùng một lỗi (ghi lại lý do).

## Quy tắc vận hành

1. **Một người ghi Figma tại một thời điểm.** Figwright chỉ có một kết nối plugin: không chạy hai phiên Codex cùng lúc, không để bạn ghi trong lúc Codex đang chạy. Bạn chỉ đọc (chụp ảnh, kiểm kê) khi Codex đang chạy nếu chắc chắn không xung đột.
2. **Đúng file.** Trước mỗi lô, ping Figwright và xác nhận đang trỏ file `8Dgxz00WOPIaFrkZGTKLEU` ("CashBack – Product Design v3"). Sai file thì dừng lô đó, ghi vào PROGRESS và báo trong báo cáo cuối.
3. **Theo dõi Codex bằng Monitor**, không chạy `nohup ... &` tách rời. Mỗi lô có tiêu chí xong rõ ràng; thiếu dữ liệu mẫu hoặc không chụp được một ảnh không phải lý do "chưa xong": tự tạo dữ liệu giả hợp lý, ghi chú, đóng lô.
4. **Tối đa 3 vòng sửa mỗi lô.** Quá 3 vòng: ghi vào mục "Chưa làm / giới hạn", đi tiếp lô khác.
5. **Hạn mức.** Figma MCP chính thức (gói Education: 200 lượt đọc/ngày, 10/phút) chỉ dùng khi Figwright không làm được. Nghiệm thu ưu tiên ảnh ghép nhiều frame thu nhỏ; chỉ chụp riêng frame có lỗi. Gặp giới hạn của bất kỳ dịch vụ nào (Figma, Codex): ghi tiến độ, chờ hạn mức hồi rồi chạy tiếp, không resume liên tục vô ích.
6. **Điểm mơ hồ:** chọn phương án an toàn nhất theo thứ tự ưu tiên: quyết định PO trong `docs/01` > DECISIONS.md > code đang chạy (backend/API) > nguyên tắc D1. Ghi thành Q-xx kèm lý do, rồi làm tiếp.
7. **Không bao giờ:** sửa `main`; sửa mã backend hoặc frontend; xóa component gốc hoặc trang mà không có bản thay thế; vẽ tính năng chưa có API vào màn MVP (chỉ vào Proposals); bịa số liệu nghiệp vụ; dùng logo hay màu của Shopee.
8. **Lưu tiến độ liên tục:** sau mỗi lô cập nhật `PROGRESS-v3.md`, `figma-frames-v3.md`, DECISIONS.md và commit trên nhánh thiết kế hiện tại.

## Việc phải hoàn tất (thứ tự gợi ý, bạn được sắp lại nếu có lý do, ghi Q-xx)

### 1. Hoàn thiện Home v4 (duyệt rồi, sửa thêm)
- 4 lỗi Q-65 (hàng tin cậy lặp, nút "Cách hoạt động" lệch 16px, Money Track mobile xuống dòng, dựng lại frame prototype trang 11).
- Mọi Button Primary là pill trên toàn hệ thống (cập nhật Q-64).
- Cụm dán link ở hero: ô và nút cao bằng nhau, cả cụm là một khối bo tròn (ngoại lệ có chủ đích cho ô hành động chính, ghi Q-xx); input thường giữ quy tắc chung.
- Hero desktop: Hero Cards căn giữa dọc; hàng tin cậy 2–3 ý, chữ ≥ 13px, không lặp chip.
- Thứ tự section Homepage khách: Hero → 4 bước → Vì sao bạn yên tâm → Theo dõi hoàn tiền (rút gọn) → Câu hỏi nhanh → Footer.
- Theo dõi hoàn tiền: ví minh họa có Money Track là nội dung chính; danh sách 5 trạng thái chuyển vào nội dung "Vì sao tiền đang chờ?"; mobile khoảng ≤ 4.000px.
- Nhãn Money Track thẳng hàng, cùng kiểu chữ, trạng thái hiện tại chỉ đổi màu; mobile dùng Compact.
- Áp cho tablet, mobile và mọi trạng thái H-xx.

### 2. Áp ngôn ngữ v4 cho toàn bộ phần còn lại
- Ví và Rút tiền: bỏ banner trùng nút Rút tiền; "Vì sao tiền đang chờ?" gắn vào thẻ Chờ xác nhận; Money Track nếu hợp lý.
- Link vừa tạo: URL lớn, Sao chép là nút chính.
- Đơn hàng, Chi tiết đơn, Link của tôi, Tài khoản, Thêm tài khoản ngân hàng, Auth: cùng hệ nút pill, cùng quy tắc thẻ, cùng kiểu số tiền.
- Admin: Rút tiền (một nút chính, nút nguy hiểm kiểu danger, đủ hành động theo trạng thái gồm Thất bại), Tổng quan bố cục lại bớt trống; các màn admin còn lại đồng bộ.
- System States và Proposals: đồng bộ hình thức.

### 3. Hoàn tất các mục còn dở của lượt vá audit (patch-audit-final.md)
Rà danh sách mục 1–21; mục nào chưa xong thì làm; mục nào đã xong thì xác nhận bằng ảnh.

### 4. Kiểm tra cuối toàn file
- Script kiểm kê mọi trang 00–15: 0 fill rời, 0 chữ không style, 0 layer tên mặc định, 0 tràn khung, 0 chữ hẹp > 2 dòng, 0 khung đè nhau, 0 frame prototype mồ côi, 0 detached instance; tương phản mọi cặp chữ/nền đạt AA (trừ placeholder đã ghi chú).
- Review thẩm mỹ của bạn: chấm điểm từng trang theo 4 tiêu chí (nghiệp vụ đúng, nhất quán, phân cấp/điểm nhấn, hoàn thiện chi tiết). Trang nào dưới 8/10 thì sửa tới khi đạt hoặc ghi lý do.
- Consistency board cập nhật; prototype F1…F8 bấm được trên frame mới.

### 5. Bàn giao
- Xuất PNG mọi frame MVP (trang 05–09) vào `docs/design/reference/<mã frame>.png` (qua Figwright; rải theo hạn mức nếu dùng Figma MCP).
- Cập nhật `HANDOFF.md` (checklist mọi mục "Sẵn sàng"), `tokens.md`, `screen-inventory.md`, DECISIONS.md, PROGRESS-v3.md, `lessons-v2.md` (bài học về Figwright, hạn mức, chia vai Claude/Codex).
- Ghi trong HANDOFF mục "PO cần làm": đặt tên phiên bản Figma "v3.1 – chốt thiết kế MVP" (MCP không đặt được), chọn kênh hỗ trợ (đang là placeholder), duyệt các Q-xx mới.
- Commit, push nhánh thiết kế. KHÔNG merge vào main.

## Điều kiện dừng duy nhất

- Đã hoàn tất mục 1–5; hoặc
- Lỗi kỹ thuật cứng không tự khắc phục được (Figwright và Figma MCP đều không kết nối được, Codex không chạy được, sai file Figma lặp lại). Khi đó ghi rõ tiến độ và cách chạy tiếp vào PROGRESS-v3.md.

## Báo cáo cuối

Một báo cáo duy nhất gồm: bảng điểm từng trang trước/sau; số liệu kiểm kê cuối; danh sách Q-xx mới cần tôi xem; mục "Chưa làm / giới hạn" kèm lý do; số lô, số vòng sửa, phần Codex làm và phần bạn tự sửa; link Figma và node-id các trang; các việc PO cần làm.

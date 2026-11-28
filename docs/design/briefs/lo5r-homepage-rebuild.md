# Lô 5R – SỬA LẠI Homepage + Hero Illustration (PO đã chê UI sơ khai)

File v3 `8Dgxz00WOPIaFrkZGTKLEU`, session đã có. Chỉ làm trên trang `02 - Components` (Hero Illustration, và component bị cố định chiều rộng) và trang `05 - Homepage`. KHÔNG đụng trang khác. Dữ liệu mẫu theo `PROGRESS-v3.md` (ví 250.000 / 24.225 / 100.000 ₫; "60% hoa hồng của đơn hàng"; chỉ Shopee).

## Lỗi PO đã thấy (đều là P0, không được bỏ sót)
1. Frame trang bị khóa chiều cao (844) nên cắt mất section dưới. 
2. Desktop 1440 dồn nửa trái, nửa phải trống; không có container 1280.
3. Nền trắng bệch, không phân tầng.
4. Hero heading nhỏ, không có dáng Display; mobile tràn chữ.
5. Nút "Tạo link hoàn tiền" ở trạng thái Đã đăng nhập thành trắng/xám thay vì Primary.
6. Hero Illustration quá thô.

## A. Hero Illustration (trang 02) – vẽ lại
Giữ tên component set và property. Bản Default phải có: tấm thẻ ví bo góc lớn có chiều sâu nhẹ (gradient primary nhạt→đậm bằng variable, shadow/md), 1 thẻ "Tiền hoàn về ví +24.225 ₫" nổi chồng lệch phải-dưới (card surface, shadow/md), đồng xu/badge tròn tinh tế (viền + dấu ₫) phía trên, 2–3 chấm/vòng trang trí mờ. Nền khối minh họa là `color/bg/soft` (Soft Cloud #F5F7FF) bo 32. Chỉ dùng variable, vector đơn giản, đối xứng cột phải. Kích thước Default 520×440, các variant giữ tỉ lệ. Không chữ ngoài số "+24.225 ₫" và nhãn.

## B. Component responsive (trang 02)
Với Header, Footer, Link Paste Field, Store Card, Wallet Summary, Stepper, FAQ Item: trong instance, chiều ngang phải co giãn được. Cách làm: bản gốc variant giữ rộng mẫu, nhưng mọi layer con bên trong phải `layoutSizingHorizontal = FILL` (không rộng cố định) và nội dung dài tự xuống dòng (`textAutoResize = HEIGHT`). Kiểm: đặt instance vào khung rộng 390, 768, 1280 – không tràn, không cắt dấu.

## C. Trang 05 – dựng lại 100% (xóa frame cũ do Lô 5 tạo, dựng lại; không để frame rỗng)
Màn, mỗi màn là frame tên `[U-01] Home / <Device> / <Trạng thái>`:
- Desktop 1440: Khách, Đã đăng nhập
- Tablet 768: Khách, Đã đăng nhập
- Mobile 390: Khách, Đã đăng nhập, Khách đã dán link → mời đăng ký, cùng các trạng thái form/dữ liệu đã có ở Lô 5 (focus, lỗi, đang gửi, thành công, trống, đang tải, lỗi, mất mạng) – các trạng thái này chỉ cần dựng phần Hero + vùng bị ảnh hưởng nhưng vẫn là trang đầy đủ (giữ nguyên quy tắc: instance, không vẽ lại).

QUY TẮC KHUNG (bắt buộc):
- Frame trang: Auto Layout DỌC, **width cố định theo thiết bị (1440/768/390), height = HUG** (`layoutSizingVertical = 'HUG'`, `primaryAxisSizingMode='AUTO'`), `clipsContent=false`. Không có chiều cao cố định 844/900.
- Fill frame trang = `color/bg/soft` (#F5F7FF). Mỗi section là một băng full-width; card bên trong là `color/surface` trắng + viền `color/border` + `shadow/sm`.
- Mỗi section: băng full-width (FILL) chứa **container**: desktop rộng 1280 căn giữa (padding ngang 80 ở 1440), tablet padding 32, mobile padding 16–20. Container Auto Layout dọc, `FILL` width. Nhịp khoảng cách section 80 (desktop) / 64 (tablet) / 48 (mobile), gap trong section theo bội 8, tất cả bind variable spacing.
- Hero desktop: 2 cột trong container 1280 (12 cột, gap 24): cột trái 6–7 cột (nhãn nhỏ, H1 dáng **Display 56/68**, đoạn mô tả Body Large, Link Paste Field rộng FILL tối đa 560 + nút Primary, dòng host hỗ trợ, nút phụ "Cách hoạt động"), cột phải 5–6 cột chứa Hero Illustration căn giữa dọc. Tablet: H1 `H1 40/52`, 2 cột hoặc xếp dọc nếu hẹp. Mobile: `Display Mobile 34/44`, 1 cột, illustration thu nhỏ dưới form, **không tràn chữ**.
- Nút "Tạo link hoàn tiền" luôn Primary (xanh #3858F5 qua variable) ở MỌI trạng thái trừ Loading (Primary-Loading) và field rỗng (vẫn Primary, không disabled).
- Header: dùng instance Header đúng Device/Auth, FILL width; nội dung header canh trong container 1280; logo trái, nav giữa, 2 nút phải; chữ nav 16.
- Các section theo thứ tự: Header → Hero → Cửa hàng được hỗ trợ (Store Card Shopee, mô tả 60% hoa hồng của đơn hàng) → Ví hoàn tiền (Wallet Summary 3 số, chỉ khi Đã đăng nhập; khách thấy khối "Đăng ký để xem ví") → Cách nhận hoàn tiền (Stepper 4 bước) + 3 FAQ (chỉ câu đầu mở) → Link gần đây (chỉ Đã đăng nhập; khách: ẩn) → Footer (miễn trừ: không liên kết chính thức với Shopee).
- Typography: dùng text style (Display/H1/H2/H3/Body…), không size rời. Tiêu đề section H2 32/42 (mobile H2 Mobile).
- Không có chữ bị cắt/tràn, không cắt dấu tiếng Việt (kiểm bằng ảnh crop).
- Mỗi màn đúng 1 CTA Primary nổi bật; "Cách hoạt động" là Secondary, reaction cuộn tới section "Cách nhận hoàn tiền".

## D. Tự kiểm (bắt buộc, kèm ảnh)
1. Với mỗi frame chính (Desktop Khách, Desktop Đã đăng nhập, Tablet Khách, Mobile Khách, Mobile mời đăng ký): chụp ảnh **full-height** (height HUG nên chụp cả frame) VÀ ảnh crop từng section; mở xem.
2. Script: không frame trang nào có `layoutSizingVertical='FIXED'`; chiều cao frame > 1400 (desktop) / > 2000 (mobile) chứng tỏ đủ section; không TEXT nào có `textAutoResize='NONE'` mà tràn; không solid fill rời; không layer tên mặc định; mọi instance còn liên kết.
3. Đo: bên phải hero desktop không có vùng trống > 160px chiều ngang liên tục (illustration phải nằm trong container, bên phải).
4. Báo cáo: danh sách node id từng frame + tóm tắt từng ảnh đã xem. Chỉ in `LÔ_XONG_100%` nếu mọi mục trên đạt.

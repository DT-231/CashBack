# LÔ pb2b — Component nền tảng v4 (Claude đã quyết; Codex dựng; thuộc chế độ tự chủ `autonomous-finish.md`)

Chỉ sửa COMPONENT ở trang `02 - Components` (và chụp kiểm các màn dùng chúng). KHÔNG sửa frame màn hình ở lô này (lô sau). KHÔNG xóa component hay property nào. Mọi quyết định đã chốt (Q-66…Q-68 do Claude ghi sau lô).

## Việc 1 — `Button`: mọi kiểu là pill
Component set `Button`: MỌI variant (Type Primary, Secondary, Ghost, Danger/khác, mọi Size, mọi State, cả Icon Position) bo góc `radius/full` (bind biến, cả bốn góc). Chiều cao, padding, chữ, màu GIỮ NGUYÊN. Kiểm bằng ảnh component set. `Icon Button` giữ hình tròn/vuông hiện có, không đổi.
Ghi `description` của `Button`: "Mọi nút là pill. Một nút Primary mỗi vùng. Danger cho hành động nguy hiểm; Secondary/Ghost cho hành động phụ."
Sau khi sửa, chụp để chắc không vỡ: dialog (`Dialog`), `Bottom Sheet`, `Alert Banner`, `Empty State`, `Toast`, `Page Header`, `Table Cell / Button`.

## Việc 2 — `Link Paste Field`: cả cụm là một khối bo tròn
Set `Link Paste Field` (mọi variant: Device Desktop/Mobile, mọi State gồm Default, Focus, Error, Disabled, Loading, Success nếu có):
- **Desktop:** cụm gồm một khung pill (fill `color/surface`, viền theo state như hiện có, cao 56, `radius/full`) chứa ô nhập (placeholder `Dán link sản phẩm Shopee vào đây`) và nút Primary (instance `Button` Primary Md, cao 48) nằm sát phải, cách mép trong 4 px. Nhãn "Link sản phẩm" và dòng gợi ý/lỗi giữ như hiện có.
- **Mobile:** xếp dọc: ô nhập pill cao 48 và nút Primary pill cao 48, cùng độ rộng Fill, cách nhau `space/12`.
- Các state lỗi/tải/thành công giữ nội dung hiện có, chỉ đổi hình thức theo trên.
- KHÔNG đổi tên property hay variant. Mọi instance hiện có phải tự cập nhật.
Sau khi sửa, chụp: H-01 `132:1113` (chỉ vùng hero), H-05 `132:2548` (vùng hero), U-06 desktop `142:3555` và mobile `142:3674`, H-02 `132:1484` (dải chào), một frame lỗi (`135:12317`) và một frame đang gửi (`135:12458`). Sửa nếu chữ tràn, nút lệch, viền sai.

## Việc 3 — `Money Track` (trang 02, bản sao của tài sản ở trang 16): đưa vào thư viện chính thức
Trang 02 chưa có `Money Track`. Dựng component set `Money Track` ở trang 02 theo ĐÚNG bản ở trang 16 (`252:82`, CHỈ ĐỌC, KHÔNG sửa), vị trí trong nhóm "Group / Domain" hoặc "Data display" (theo cách file đang sắp). Sau đó SỬA bản trang 02 (và để bản trang 16 giữ nguyên):
- Nhãn bốn bước cùng một text style (`Caption`), cùng căn trái theo đầu mỗi thanh, độ rộng bằng nhau; bước hiện tại chỉ đổi MÀU chữ (`color/text/heading`), các bước khác `color/text/muted` (KHÔNG đổi độ đậm).
- Thêm property BOOLEAN `Show all labels` (mặc định bật). Tắt: chỉ hiện nhãn của bước hiện tại (nhãn khác `visible=false`, bind property).
- Giữ variant State Pending/Confirmed/Withdrawable/Paid, màu thanh theo token trạng thái.
- `description`: "Thanh trạng thái tiền 4 bước... Mobile/thẻ hẹp: tắt Show all labels."
Thay các instance `Money Track` đã dùng ở trang 05 (thẻ Wallet intro `168:10077`/`271:85059`) bằng instance của bản trang 02, giữ nguyên kết quả hiển thị; trên frame mobile bật Show all labels = false.

## Việc 4 — `Text Link` có nền tối
Set `Text Link`: thêm variant property `Theme` Light/On Dark (mặc định Light, giữ nguyên instance hiện có). On Dark: chữ và icon `color/text/on-dark`. Bỏ padding ngang để mép trái chữ/icon thẳng hàng với phần tử đứng trên (đáng lẽ chỉ icon/chữ, không khoảng đệm). Chưa thay nút trong hero ở lô này.

## KHÔNG
Không sửa frame màn hình, trang 16, không xóa gì, không thêm hex rời (bind biến và text style), không dùng Figma MCP chính thức.

## NGHIỆM THU (Claude xem ảnh)
- [ ] `Button` set mọi variant là pill; ảnh dialog/sheet/banner/empty không vỡ.
- [ ] `Link Paste Field` desktop là khối pill, mobile xếp dọc hai pill cao bằng nhau; U-06 và H-02 không vỡ.
- [ ] `Money Track` có trên trang 02; nhãn thẳng hàng, cùng kiểu; Show all labels hoạt động.
- [ ] `Text Link` On Dark có mặt.
- [ ] 0 hex rời, 0 layer tên mặc định ở phần đã sửa; mọi instance còn liên kết.
Báo cáo: bảng việc 1–4, node-id, id ảnh đã chụp SAU SỬA, điểm chưa chắc. Câu cuối `LÔ_XONG_100%` chỉ khi xong thật.

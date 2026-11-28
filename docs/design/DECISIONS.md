# Quyết định tự đưa ra (thiết kế homepage D1)

Bản thiết kế tối giản cũ (màu `#0F766E`, cấm bóng đổ) được cất ở `archive-v1-minimal/`. Brief mới thay thế nó.

| # | Vấn đề | Phương án chọn | Lý do |
|---|---|---|---|
| Q-01 | Plan Figma | **DT** (`team::1510926121295308364`, seat Full). Plan kia chỉ seat View | Cần quyền sửa |
| Q-02 | Chữ Muted `#6B7385` trên Soft Cloud `#F5F7FF` chỉ **4,45:1**, trên Pale Blue **4,07:1** (brief nói đạt 4,5) | Muted chỉ dùng trên White (4,76:1) và Pale Mint; trên nền Cloud / Pale Blue dùng Body `#586174` (5,81:1) | WCAG AA |
| Q-03 | Pale Mint `#E9FAF1` + Green Deep `#0F7A57` = 4,92:1 (đạt) nhưng Green `#169B70` trên trắng chỉ 3,53:1 | Green chỉ cho icon/chấm/viền (≥3:1) | Theo brief |
| Q-04 | Warning, Error (brief để tự chọn) | Warning chữ `#8A4B00` / nền `#FFF4D6` (6,21:1), icon `#B7791F`. Error chữ `#B42318` / nền `#FEECEA` (5,76:1), icon `#D92D20` | Đạt AA, không trùng cam Shopee |
| Q-05 | Tên thương hiệu | Wordmark chữ **CashBack** (đúng `frontend/src/app/page.tsx`); domain chưa có (PO-INBOX #3) | Giữ nhất quán với mã |
| Q-06 | TikTok Shop | **Bỏ**; `01` ghi TikTok/Zalo là Won't | Không có kế hoạch |
| Q-07 | "Đã xác nhận, đang giữ hold_days" không phải trạng thái ví riêng: ví chỉ có `pending/available/held`; phân biệt nằm ở **đơn** (`status=COMPLETED`, `refund_state=pending`, `expected_release_at`) | Ví: Rút được / Chờ xác nhận / Đang khóa. Badge 5 trạng thái đúng brief dùng ở danh sách đơn/giao dịch; "Đã xác nhận" = COMPLETED còn trong thời gian giữ, kèm ngày dự kiến do **backend** trả | Không đổi nghĩa trạng thái; UI không tự tính (T-013) |
| Q-08 | "Tổng đã nhận/đã chi trả" | Không đưa vào card ví (`/me/wallet` không có trường này). Chỉ có ở badge "Đã chi trả" trong lịch sử | Không bịa dữ liệu |
| Q-09 | Nút "Rút tiền" trong mã đang vô hiệu "Sắp có" (`WalletPage`); `/withdraw` đã có | Thiết kế nút bật (hiện `/withdraw` đã tồn tại); có trạng thái disabled khi dưới ngưỡng / có yêu cầu mở / `withdrawals_disabled` | Khớp `08-api.md` |
| Q-10 | Footer: không có trang Điều khoản/Quyền riêng tư | Giữ đúng tên 2 trang, gắn nhãn "đang chờ luật sư duyệt", link vô hiệu | PO-INBOX #5, T-064 |
| Q-11 | FAQ route | Không có; dùng 3 câu hỏi nhanh trong section "Cách nhận hoàn tiền", không có mục menu FAQ | Không bịa route |
| Q-12 | Menu "Rút tiền" | Không thêm vào menu chính (vào qua Ví); `/withdraw` có trên thanh tab mobile của thành viên | Giữ menu gọn như brief |
| Q-13 | Cam đỏ gần Shopee | Coral chỉ làm chấm/nền nhỏ trên trang Proposals, không có trên homepage chính | R-02, brief |
| Q-14 | Rủi ro thương hiệu | Chữ "Shopee" chỉ ở dạng chữ thường; footer có dòng miễn trừ "CashBack không phải là Shopee hay đối tác chính thức của Shopee". **R-02** (điều khoản Shopee về chia hoa hồng) chưa được xác nhận bằng văn bản: nếu Shopee cấm, cả sản phẩm phải đổi, không chỉ thiết kế | `10-rui-ro.md` R-02 |
| Q-15 | Font | **Be Vietnam Pro** nếu có trong Figma; không thì Inter | Brief |
| Q-16 | Tên nhánh | Brief ghi `design/homepage`; làm từ `design/figma` đang có, tạo nhánh `design/homepage` khi commit | Không động `main` |

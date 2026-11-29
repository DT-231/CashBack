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
| Q-11 | FAQ route | Không có route riêng; 3 câu hỏi nhanh nằm trong section "Cách nhận hoàn tiền" (anchor `#faq`). **Cập nhật 2026-11-29 (PO):** header khách có mục "Câu hỏi thường gặp" cuộn tới `#faq`; menu thành viên không có mục này | Không bịa route; PO yêu cầu ở lượt duyệt Homepage |
| Q-12 | Menu "Rút tiền" | Không thêm vào menu chính (vào qua Ví); `/withdraw` có trên thanh tab mobile của thành viên | Giữ menu gọn như brief |
| Q-13 | Cam đỏ gần Shopee | Coral chỉ làm chấm/nền nhỏ trên trang Proposals, không có trên homepage chính | R-02, brief |
| Q-14 | Rủi ro thương hiệu | Chữ "Shopee" chỉ ở dạng chữ thường; footer có dòng miễn trừ "CashBack không phải là Shopee hay đối tác chính thức của Shopee". **R-02** (điều khoản Shopee về chia hoa hồng) chưa được xác nhận bằng văn bản: nếu Shopee cấm, cả sản phẩm phải đổi, không chỉ thiết kế | `10-rui-ro.md` R-02 |
| Q-15 | Font | **Be Vietnam Pro** nếu có trong Figma; không thì Inter | Brief |
| Q-16 | Tên nhánh | Brief ghi `design/homepage`; làm từ `design/figma` đang có, tạo nhánh `design/homepage` khi commit | Không động `main` |

## Lô full-system (v2.0)
| # | Vấn đề | Phương án chọn | Lý do |
|---|---|---|---|
| Q-17 | Vai staff | Không thiết kế; khu quản trị chỉ cho admin | `AdminLayout` chỉ cho `role === "admin"`; docs/02 nói staff cần UI riêng nhưng chưa có |
| Q-18 | Chi tiết đơn (người dùng và admin) | Vẽ nhưng gắn nhãn ĐỀ XUẤT (bottom sheet / drawer), chỉ dùng trường của dòng danh sách | Chưa có route/API chi tiết đơn |
| Q-19 | Dữ liệu mẫu | Người dùng `user01@example.com`; ví 250.000 ₫ có thể rút, 24.225 ₫ chờ, 100.000 ₫ đang khóa (khớp yêu cầu rút #18); mã link `k7m2p9`; domain `cashback.vn` là mẫu | Nhất quán xuyên màn; domain chưa chốt (PO-INBOX #3). Homepage member cũng đổi từ 70.000 ₫ sang 250.000 ₫ |
| Q-20 | TOTP ở từng thao tác admin | TOTP chỉ ở đầu phiên (`/admin/mfa`); hộp thoại hành động dùng xác nhận + lý do bắt buộc | Mã hiện có `mfa_required` mức phiên, không hỏi lại. Nếu PO muốn TOTP từng thao tác: đổi backend rồi thêm `OTP Input` vào `Dialog` (component đã có) |
| Q-21 | Đăng ký thành công | Màn "Kiểm tra email của bạn" (xác minh trong 24 giờ) | docs/04 luồng 1 yêu cầu xác minh; mã hiện hiển thị "Tài khoản đã được tạo, vui lòng đăng nhập" |
| Q-22 | Không vẽ do chưa có API | Nhật ký thao tác admin, trạng thái email/Telegram trong Health, lịch sử cập nhật cookie | Không có endpoint tương ứng |
| Q-23 | Prototype | Khung là bản sao trên trang 12, hotspot trong suốt trên nút, Dissolve 200 ms ease-out, 3 luồng có điểm bắt đầu | Prototype Figma chỉ nối khung cùng trang; không nối nhánh lỗi/nhập liệu |
| Q-24 | Bảng dữ liệu | Dựng từ layer theo mẫu "Table (composed)" thay vì instance `Table Row` | Cần badge và nút trong ô; `Table Row` chỉ chứa chữ (vẫn có trong trang 02) |
| Q-25 | `PROMPT_figma_fix.md` | Không có trong repo; làm các điểm chính được nêu: nút Rút tiền Primary, bỏ chữ giữ chỗ lộ ra, Success cho Link Paste Field + Toast, FAQ chỉ mở câu đầu. **Cập nhật 2026-11-29:** `links/service.py` chỉ nhận host `shopee.vn` và `www.shopee.vn` (từ chối `s.shopee.vn`, không nhắc `shope.ee`), nên UI chỉ ghi `shopee.vn`, không ghi `s.shopee.vn` / `shope.ee` | Khớp mã `backend/app/modules/links/service.py` dòng 63-66 |
| Q-26 | Nút Danger | Thêm `Type=Danger` vào Button (đỏ `#B42318`, chữ trắng 6,5:1) cho khóa tài khoản, xác nhận gian lận | Cần hành động hủy hoại có dấu hiệu riêng; vẫn chỉ một nút Primary mỗi màn |

## Lô v3 (file `8Dgxz00WOPIaFrkZGTKLEU`)
| # | Vấn đề | Phương án chọn | Lý do |
|---|---|---|---|
| Q-27 | TikTok Shop và App mobile | **v2**, chỉ ở trang 14 "Roadmap v2" nhãn "v2 – CHƯA TRIỂN KHAI". Thay một phần Q-06. **PO cần cập nhật `docs/01-tong-quan.md`** (mục Won't) | PO xác nhận 2026-11-28 |
| Q-28 | `/admin/settings`, `/admin/agent-keys`, `/admin/audit-logs`, `/me/claims`, `imports/orders-csv` có trong `08-api.md` nhưng chưa có mã | Trang 15 Proposals, nhãn ĐỀ XUẤT; nâng lên MVP nếu PO yêu cầu | Không bịa route |
| Q-29 | Font | Be Vietnam Pro có trong Figma (đã kiểm) | Q-15 |
| Q-30 | `/me/orders` trả `product_name=null`, `order_ref` 4 ký tự cuối | Hàng đơn: "Đơn ···4821 · ngày · số tiền · badge", không bịa tên SP | Khớp API |
| Q-31 | 8 trang thử cũ (20–29) trong file v2 | Không đụng; PO tự dọn | File cũ chỉ đọc |
| Q-32 | Prototype chỉ nối frame cùng trang | Bản sao instance ở trang 11, có nhãn trỏ về frame gốc (giữ Q-23) | Giới hạn Figma |
| Q-33 | Admin 1024 | Mọi màn admin chính ở trạng thái chính; dialog/drawer chỉ 1440 | Phủ rộng hơn v2 (2 màn) |
| Q-34 | Tên nhánh | `design/full-system-v3` tạo từ `design/full-system` khi commit; không commit file chưa theo dõi không liên quan | Brief |
| Q-35 | `processing`, cookie `degraded`, sync `partial` | Thêm badge riêng + Inline Banner | docs/05, 09 |
| Q-36 | Cách duyệt | Q-28…Q-35 lấy theo đề xuất ở báo cáo Lô 1 vì PO yêu cầu dựng lại từ đầu; PO có thể đảo ngược ở lô sau | Tiến độ |
| Q-37 | `Button` có `Icon Position` (VARIANT Left/Right) thay vì BOOLEAN `Icon Right` | Figma không cho BOOLEAN đổi thứ tự layer an toàn; 96 variant | Tránh kẹt khi dựng |
| Q-38 | Câu lỗi mặc định của `Link Paste Field` ngắn ("Link này không thuộc cửa hàng được hỗ trợ."), câu chi tiết nêu host đặt bằng override TEXT ở từng màn | Component trung lập store (Q-27) | v2 thêm TikTok không đổi component |
| Q-39 | Link sản phẩm đầu vào mẫu | Dùng `https://shopee.vn/product/123/456` làm giá trị đã dán ở các màn Link Paste Field (Filled/Success, mời đăng ký). Chỉ là chuỗi minh họa đúng host được nhận | Bảng dữ liệu mẫu không có link đầu vào; tránh chữ giữ chỗ |
| Q-40 | Mã frame Homepage | Frame trang 05 đặt `[H-xx]` (H-01…H-05), vì `U-01` thuộc `/login` trong inventory | PO duyệt 2026-11-29 |
| Q-41 | Ghi chú dev | Không đặt ghi chú dev ("Minh họa, đọc từ API"…) trong giao diện; chuyển thành annotation ngoài frame | PO duyệt 2026-11-29 |
| Q-42 | Màu badge tiền | `Đã xác nhận` = xanh dương nhạt (`primary-subtle` + `primary-text`: đang giữ, chưa rút được); chỉ `Có thể rút` dùng xanh lá; `Đã chi trả` = xám nhạt (nền `color/border`, chữ `color/body`; PO đổi 2026-11-29, bản cũ xám đậm). Mọi badge dùng nền nhạt và chấm tròn 6 px thay icon; `Đang chờ` vàng, `Đã hủy` đỏ | PO duyệt Homepage 2026-11-29; tránh hai trạng thái cùng màu xanh lá |
| Q-43 | Tab bar mobile thành viên | 5 tab: Trang chủ · Link · Đơn · Ví · Tài khoản (bỏ tab Rút, vì Rút vào từ Ví). Tab Tài khoản mở bottom sheet/menu tài khoản, không có route `/account` | PO duyệt 2026-11-29; không bịa route. Q-12 vẫn đúng (không có Rút ở menu chính). `docs/01-tong-quan.md` có nhắc tab Rút: PO cần cập nhật |
| Q-44 | Nhãn số "đang khóa" | Hiển thị là "Đang chờ chi trả" kèm "Yêu cầu rút #18"; dùng nhất quán ở Ví, Rút tiền, Admin | PO duyệt 2026-11-29 |
| Q-45 | Banner lỗi trong khối dữ liệu | `Inline Banner` chỉ có SyncDelayed/SyncPartial/Maintenance; lỗi tải dữ liệu dùng `Alert Banner` Type=Error (có nút Thử lại) | Không thêm variant ngoài phạm vi; Codex dừng vì brief cấm sửa trang 02 |
| Q-46 | OTP trong dialog admin rút tiền | Backend (`auth/api.py::require_admin` → `MfaService.require_fresh`) chỉ đòi phiên admin đã nhập TOTP gần đây, KHÔNG đòi mã cho từng thao tác duyệt/từ chối/đánh dấu chuyển. Dialog không có ô OTP; thao tác cần: từ chối/lỗi = lý do (3–300 ký tự), đánh dấu đã chuyển = mã giao dịch (4–100 ký tự `A-Za-z0-9._-/`). Hết phiên TOTP thì backend trả `MfaRequired` → UI đưa về màn nhập TOTP (A-01). Nếu PO muốn OTP từng lần thì phải đổi backend | Đối chiếu mã 2026-11-29 |
| Q-47 | Tên trạng thái rút tiền | Người dùng: `Đang chờ chi trả` (requested/approved/processing) · `Đã chi trả` · `Bị từ chối`. Admin: `Chờ duyệt` · `Đã duyệt` · `Đã chuyển` · `Từ chối`. Cùng component `Withdrawal Status`, nhãn mặc định là bản người dùng, admin ghi đè chữ. Tên yêu cầu luôn `Yêu cầu rút #NN` | Chờ PO duyệt |
| Q-48 | Dòng ví / tài khoản nhận | Tiền ra (rút) dùng màu chữ thường, chỉ tiền vào màu xanh lá; dòng rút có badge trạng thái (`Wallet Entry Row` có `Show status`). Tài khoản nhận hiển thị `Ngân hàng · •••• 4 số cuối` + tên chủ TK in hoa. Mẫu thêm: yêu cầu #17 của `an.nguyen@example.com`, Techcombank •••• 4417. Header mobile thành viên bỏ nút ba gạch và mũi tên avatar khi đã có tab bar | Chờ PO duyệt |
| Q-49 | Điểm nhấn và chiều sâu | Mỗi trang một điểm nhấn mạnh: Homepage = hero navy `#172C4D` + `Hero Cards`; Ví/Rút tiền = Balance Hero (Cashback Card Tone=Available, primary đặc, chữ trắng, số 40 px, ₫ 24 px); Auth desktop = nửa phải navy có thẻ ví mẫu; Admin Tổng quan = thẻ `Việc cần xử lý` viền primary 2 px + chấm 8 px. Effect `shadow/raised` chỉ cho hero và thẻ chồng lớp. Mint (`color/accent`) chỉ cho tiền vào/thành công và chi tiết trên nền navy; icon lợi ích Homepage đổi mint → primary-subtle; coral đúng 1 điểm (chấm Cờ gian lận). PO duyệt 2026-11-29: giữ footer navy `#172C4D` (2 vùng tối); Homepage đã đăng nhập thu hero thành dải navy ~250 px chỉ có lời chào + ô dán link, bỏ Hero Cards, Balance Hero là điểm nhấn duy nhất. Bỏ thẻ trắng bao Balance Hero (Wallet Summary không còn nền/viền/padding) để `shadow/raised` không bị clip. Bản xem trước ví của khách dùng nền trắng, số màu primary, nhãn "Ví dụ minh họa". Ô dán link ẩn nhãn cửa hàng bằng `Show store = false` (giữ thuộc tính để v2 bật lại khi có TikTok Shop). Header desktop thành viên có avatar + mũi tên; header trang Auth không tô "Trang chủ" | PO duyệt 2026-11-29 |
| Q-50 | Đối chiếu backend cho Phần B (brief `briefs/round-consistency-personalization.md`) | **Có API → MVP:** `GET /me` (id, email, role, status; chưa có cờ xác minh email), `/me/wallet` (pending/available/held), `/me/wallet/entries`, `/me/orders`, `/me/links` (có `clicks`), `/me/bank-accounts` (xem, thêm), `/me/withdrawals`, `/auth/verify/resend`. **Chưa có API → Proposals (trang 15, "Cần backend: …"):** đổi mật khẩu, đăng xuất mọi thiết bị, xóa/đặt mặc định tài khoản ngân hàng, cờ `email_verified` trong `/me`, chi tiết một link (đơn theo link, tiền hoàn theo link), tổng đã nhận/tiền hoàn theo tháng/biểu đồ (UI không tự tính tiền), thông báo trong ứng dụng (→ không đặt chuông ở header MVP). U-12 MVP chỉ gồm thông tin tài khoản, danh sách tài khoản ngân hàng (xem, thêm), đăng xuất; phần còn lại đánh dấu ĐỀ XUẤT. U-13 MVP chỉ dùng số có sẵn từ wallet (có thể rút, chờ xác nhận, đang chờ chi trả) và số link; các số còn lại ở Proposals | Chờ PO duyệt |

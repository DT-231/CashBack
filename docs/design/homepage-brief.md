# Homepage brief (Phase 1)

Nguồn: `docs/01, 03, 04, 05, 08, 10, 12`, `docs/autopilot/PO-INBOX.md`, `docs/runbooks/withdrawals.md`, `backend/app/modules/platform_settings/service.py`, `frontend/src/app`, `frontend/src/features/wallet`.

## 1. Nghiệp vụ tóm tắt
1. Thành viên dán link sản phẩm Shopee (`/links`, `POST /links`; host chỉ `shopee.vn`, `s.shopee.vn`, `shope.ee`) → hệ thống trả link `go_url` có `sub_id` v1 (có chữ ký).
2. Mua qua link. Đơn xuất hiện sau **24–48 giờ** (tài liệu `04` luồng 7).
3. Đồng bộ tạo bút toán **pending** = `floor(60% × hoa hồng)`. Tỷ lệ là cấu hình (`user_share_bp = 6000`), snapshot theo đơn.
4. Đơn `COMPLETED` + `hold_days` (mặc định **7**, cấu hình) và đồng bộ đang healthy → **available** (rút được).
5. Đơn `CANCELLED` / `RETURNED` → pending thành **cancelled**; nếu đã available mà chưa rút thì **reversed**. Ví không bao giờ âm.
6. Rút: tối thiểu `min_withdraw_vnd` (mặc định **100.000 ₫**), mỗi người một yêu cầu mở, tài khoản ngân hàng mới chờ **48 giờ**; khóa `available → held`; admin duyệt, chuyển khoản thủ công, ghi mã giao dịch → **paid_out**. Từ chối/lỗi → hoàn về available.
Các con số 60 / 7 / 100.000 / 48 là **mặc định có thể đổi** (`platform_settings`): UI đọc từ API, thiết kế dùng làm dữ liệu minh họa.

## 2. Sitemap thật (`frontend/src/app`)
`/` · `/login` · `/register` · `/verify-email` · `/forgot-password` · `/reset-password` · thành viên: `/links`, `/orders`, `/wallet`, `/withdraw` · admin `/admin/*` (ngoài phạm vi homepage).
Không có route: FAQ, Điều khoản, Quyền riêng tư, Cách hoạt động (làm anchor `#how-it-works` trên homepage), ưu đãi, tìm kiếm, thông báo.

## 3. Section ↔ căn cứ
| Section | Nội dung | Căn cứ |
|---|---|---|
| A Header | Logo chữ "CashBack"; Trang chủ, Cách nhận hoàn tiền (anchor), Link của tôi, Đơn hàng, Ví; khách: Đăng nhập, Đăng ký; đã đăng nhập: số dư rút được + menu tài khoản | route `app/`; `/me/wallet` |
| B Hero | Ô dán link Shopee + "Tạo link hoàn tiền"; phụ "Cách hoạt động" | `04` luồng 2; `POST /links` |
| C Cửa hàng | 1 card Shopee: "Nhận 60% hoa hồng của đơn hàng" | `01` D1; TikTok là **Won't** → bỏ |
| D Ví | Khách: giới thiệu + CTA đăng ký. Đã đăng nhập: Rút được (lớn), Chờ xác nhận, Đang khóa (yêu cầu rút), nút Rút tiền, "Vì sao tiền đang chờ?" | `/me/wallet {pending_vnd, available_vnd, held_vnd, share_pct}` |
| F Cách nhận | 4 bước + 3 câu hỏi nhanh | `04`, `05`, `08`, runbook rút |
| G Thay thế | Đã đăng nhập: "Link bạn tạo gần đây" (3 dòng, từ `/me/links`); khách: ẩn | `GET /me/links` |
| I Footer | Mô tả, liên kết route thật, Điều khoản + Quyền riêng tư (nhãn "đang chờ luật sư duyệt"), miễn trừ Shopee | PO-INBOX #5, `12` T-064, `10` R-02 |

## 4. Không có căn cứ (đưa sang trang 06 - Proposals)
E Ưu đãi người dùng mới (chữ giữ chỗ), G Ưu đãi nổi bật/danh mục deal, H Đánh giá (component rỗng, không tên/ảnh thật), banner khuyến mãi, thông báo/tìm kiếm trong header, TikTok Shop "sắp ra mắt".

## 5. Còn thiếu / mâu thuẫn
Xem `DECISIONS.md` (Q-01…Q-10).

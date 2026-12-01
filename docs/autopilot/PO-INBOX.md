# Việc cần PO (autopilot không làm được hoặc không được quyết)

| # | Việc | Vì sao cần | Ảnh hưởng nếu chưa có |
|---|---|---|---|
| 1 | Ngày Shopee trả hoa hồng gần nhất và các đơn đi kèm | Chốt `hold_days` (mặc định 7 có thể không an toàn) | Tiền có thể mở khóa cho user trước khi Shopee trả cho bạn |
| 2 | Mua thử một đơn thật theo `docs/runbooks/live-attribution-test.md` và gửi kết quả (HAR đã che bằng `backend/scripts/redact_har.py`) | Xác nhận `utm_content` còn nguyên chữ ký; chốt tên trạng thái/trường thời gian đơn | `normalize.py` đang đoán tên trường; đơn không đọc được trạng thái sẽ ở PENDING mãi |
| 3 | Domain riêng trên Cloudflare DNS (không chứa thương hiệu Shopee), đăng ký làm kênh quảng bá trong hồ sơ Affiliate | Tunnel hostname cố định, cookie `__Host-`, `WEB_ORIGIN` | Không mở được web cho người ngoài (T-061) |
| 4 | Xác nhận bằng văn bản với Shopee về mô hình cashback (R-02) | Điều khoản có thể cấm chia lại hoa hồng | Rủi ro mất hoa hồng chưa trả |
| 5 | Trang Điều khoản và Chính sách quyền riêng tư: luật sư xem bản nháp (T-064) | R-06, R-17 | Không mở cho người ngoài |
| 6 | Tạo role `cashback_app` (`infra/db/app-role.sql`) và đổi `DATABASE_URL` của API khi muốn thử rút tiền | Khởi động từ chối rút tiền nếu user DB là superuser/chủ bảng | Không bật được rút tiền (đúng ý) |
| 7 | Sao lưu `BANK_ENC_KEY` ngoài `.env` (hai nơi); bật TOTP cho tài khoản admin thật | Mất khóa = không trả được cho ai | Không được bật rút tiền thật |
| 8 | Duyệt và merge `autopilot/main` vào `main` | Autopilot không sửa `main` | Mọi thay đổi chỉ nằm ở `autopilot/main` |
| 9 | **Gỡ `.claude/settings.json` khỏi `autopilot/main` trước khi merge vào `main`** (`git rm --cached .claude/settings.json`) | Commit `Merge task/T-018` vô tình kéo theo file cấu hình plugin cục bộ (do `git add -A` khi plugin vừa cài). Autopilot không được sửa `.claude/` nên không tự gỡ; nội dung chưa kiểm có secret hay không | Cấu hình cục bộ lọt vào repo public |
| 10 | Đặt lịch sao lưu hằng ngày (cron) theo `docs/runbooks/backup.md`, tạo `BACKUP_ENC_KEY` riêng và cất ngoài máy; chọn nơi lưu bản sao thứ hai | Script đã có và đã thử trên DB dev; cron/khóa là việc ở máy của bạn | Chưa có sao lưu tự động: mất đĩa là mất sổ cái |
| 11 | Khi Shopee đã trả hoa hồng một kỳ: đối chiếu số tiền thực nhận với `GET /api/v1/admin/reconciliation?month=` (cột `completed.shopee_commission_vnd`) và ghi lại chênh lệch | Đối soát ở backend chỉ so dữ liệu trong hệ thống; số thực nhận chỉ bạn biết | Không phát hiện được Shopee trả thiếu hoặc đơn bị điều chỉnh |
| 12 | Quyết định ngày gỡ `legacy_api.py` (`/api/search`, `/api/link` cũ): Muse AI còn gọi các đường này không? Nếu đã chuyển sang `/api/v1/agent/*` thì nói để gỡ (autopilot không gỡ vì không biết AI còn dùng) | Tránh làm gãy tích hợp đang chạy | Còn một lớp tương thích cũ phải bảo trì và bảo mật |
| 5 | Chạy `scripts/init-env.sh`, sao lưu 5 khóa (SUBID_SECRET, JWT_SECRET, IP_SALT, BANK_ENC_KEY, BACKUP_ENC_KEY) ra hai nơi ngoài máy | T-079: API/worker từ chối khởi động nếu thiếu khóa | Không chạy được API/worker nữa nếu chưa có `.env` |
| 6 | Kênh hỗ trợ thật (`NEXT_PUBLIC_SUPPORT_EMAIL`), nội dung pháp lý, tên miền | Chỉ PO quyết (Q-76) | Trang Hỗ trợ hiện câu trung tính, pháp lý là bản nháp |
| 7 | Gửi lại email xác minh từ trang Tài khoản (nút "Gửi lại") | Cần endpoint cho người đã đăng nhập; hiện chỉ nhắc xác minh (Q-51) | Thành viên chưa xác minh phải vào trang Quên mật khẩu để chứng minh email |
| 8 | Duyệt hướng làm Chi tiết link (U-14): lưu `link_id` trên đơn (migration + backfill từ `utm_content`) | Hiện đơn từ link trực tiếp không nối được tới link; hiển thị theo link sẽ thiếu đơn/tiền (Q-89) | U-14 chưa có trong sản phẩm |
| 9 | Sau khi merge PR feature/u14-resend: chạy backfill `link_id` cho đơn cũ của DB đang dùng (trước tiên chạy khô) | `ALLOW_ORDER_BACKFILL=1 DATABASE_URL=... python backend/scripts/backfill_order_links.py` rồi thêm `--apply`; đơn không xác minh được để NULL (Q-101) | Đơn cũ không hiện link/sản phẩm trên trang Đơn hàng |
| 10 | Cấu hình gửi thư thật (SMTP + `WEB_ORIGIN`) trước khi bật nút "Gửi lại email xác minh" cho người dùng thật | Dev dùng mailer mock nên không có thư nào được gửi; giới hạn vẫn đếm | Người dùng bấm nút mà không nhận được thư |
| 11 | Kết nối lại phiên Shopee trước khi tắt MOCK | Dòng `shopee_sessions` trong DB dev từng bị test ghi đè (docs/qa/BUGS.md) | Đồng bộ đơn thật dùng cookie test |


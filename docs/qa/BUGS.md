# BUGS (QA toàn diện)

Mức: P0 sai tiền/bảo mật/chặn luồng · P1 sai chức năng hoặc thông báo · P2 giao diện/UX · P3 tinh chỉnh. Nhóm: A thông báo, B form, C luồng, D trạng thái, E giao diện, F truy cập, G kỹ thuật.

| Mã | Màn / route | Kích thước | Nhóm | Mức | Tái hiện | Mong đợi | Ảnh | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| QA-001 | `/`, `/links` (ô dán link) | mọi | B | P1 | Để trống, bấm "Tạo link hoàn tiền" → bong bóng "Please fill out this field" | Lỗi tiếng Việt dưới ô, viền lỗi, aria-invalid, focus vào ô | `shots/QA-001-after-1440.png` | ĐÃ SỬA (39c6c60, 232f608): `PasteLinkForm` + `noValidate` mọi form + `qa-rules.test.ts` |
| QA-002 | `/` hero | mọi | E | P1 | Focus ô dán link → hai lớp viền | Một vòng focus cho cả cụm | `shots/QA-001-after-1440.png` | ĐÃ SỬA (39c6c60): vòng focus ở cụm, ô con `outline-none` |
| QA-003 | Header khách `/` | 1440, 1024, 768 | E | P1 | "Đăng nhập" cùng kiểu chữ, liền sau menu | Menu sau logo; Đăng nhập pill phụ + Đăng ký chính ở sát phải | `shots/QA-003-after-1440.png` | ĐÃ SỬA (39c6c60); header thành viên cũng tách menu |
| QA-004 | Mọi trang gọi API | mọi | A | P1 | Gây lỗi 422 (vd email sai ở form đăng ký phía server) → hiện nguyên văn `"email: value is not a valid email address"` của pydantic | Câu tiếng Việt, không lộ tên trường/tiếng Anh | — | ĐÃ SỬA: `lib/error-messages.ts` + `error-messages.md` (test `error-messages.test.ts`) |
| QA-005 | `/` (đã đăng nhập) | mọi | C/E | P1 | Đăng nhập, mở `/` → header khách (Cách nhận hoàn tiền, Câu hỏi…), không có Đơn hàng/Ví/số dư/avatar, không có tab bar mobile | Header thành viên + tab bar như các trang thành viên | `shots/QA-005-after-1440.png`, `…-390.png` | ĐÃ SỬA: `MemberHeader`, `MemberTabBar` dùng chung |
| QA-006 | `/` (đã đăng nhập) | 1440 | E | P2 | Thẻ ví/tổng quan thụt 20px so với hero; 3 thẻ tổng quan xếp 2 cột lẻ một thẻ | Thẳng lề với hero; 3 thẻ một hàng | `shots/QA-005-after-1440.png` | ĐÃ SỬA |
| QA-007 | Mọi trang trừ vài trang tĩnh | mọi | G | P2 | `<title>` chỉ là "CashBack" ở `/`, đăng nhập, đăng ký, quên/đặt lại mật khẩu, xác minh, offline, link, đơn, ví, rút tiền, tài khoản, toàn bộ admin | Mỗi màn một tiêu đề riêng "… · CashBack" | — | ĐÃ SỬA (metadata/layout) |
| QA-008 | Header, link dưới form, FAQ, footer | mọi | E | P2 | Vùng chạm cao 18–32px (<44px): menu, "Quên mật khẩu?", "Đăng ký", "Hỗ trợ", FAQ summary, số dư và avatar mobile, link footer | ≥ 44px | — | ĐÃ SỬA (cần quét lại, xem BUGS cập nhật) |
| QA-009 | `/withdraw` | mọi | B | P0 | Gõ `100.5` hoặc `abc` vào số tiền → `Number()` cho số thập phân/NaN đi tiếp tới API | Chỉ nhận số nguyên VND (cho phép `1.250.000`), lỗi tiếng Việt, không gửi | — | ĐÃ SỬA: `parseVnd` + test |
| QA-010 | Mọi trang cho khách | mọi | G | P3 | Console ghi "401 Unauthorized" từ `/bff/api/auth/me` khi chưa đăng nhập | Không có lỗi đỏ | — | PARKED (kỳ vọng: kiểm tra phiên cần gọi `/me`; e2e cho phép riêng 401 này) |

# BUGS (QA toàn diện)

Mức: P0 sai tiền/bảo mật/chặn luồng · P1 sai chức năng hoặc thông báo · P2 giao diện/UX · P3 tinh chỉnh. Nhóm: A thông báo, B form, C luồng, D trạng thái, E giao diện, F truy cập, G kỹ thuật.

| Mã | Màn / route | Kích thước | Nhóm | Mức | Tái hiện | Mong đợi | Ảnh | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| QA-001 | `/`, `/links` (ô dán link) | mọi | B | P1 | Để trống, bấm "Tạo link hoàn tiền" → bong bóng "Please fill out this field" | Lỗi tiếng Việt dưới ô, viền lỗi, aria-invalid, focus vào ô | `shots/QA-001-after-1440.png` | ĐÃ SỬA (39c6c60, 232f608): `PasteLinkForm` + `noValidate` mọi form + `qa-rules.test.ts` |
| QA-002 | `/` hero | mọi | E | P1 | Focus ô dán link → hai lớp viền | Một vòng focus cho cả cụm | `shots/QA-001-after-1440.png` | ĐÃ SỬA (39c6c60): vòng focus ở cụm, ô con `outline-none` |
| QA-003 | Header khách `/` | 1440, 1024, 768 | E | P1 | "Đăng nhập" cùng kiểu chữ, liền sau menu | Menu sau logo; Đăng nhập pill phụ + Đăng ký chính ở sát phải | `shots/QA-003-after-1440.png` | ĐÃ SỬA (39c6c60); header thành viên cũng tách menu |

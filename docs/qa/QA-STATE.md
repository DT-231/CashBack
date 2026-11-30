# QA-STATE
- Nhánh: `qa/full` tạo từ `build/next` (PR #2, #3 chưa merge lúc bắt đầu, 2026-11-30).
- Khóa bí mật: `.env` sửa 15:59 ngày 30/11 sau khi BUILD kết thúc, khóa dài đúng chuẩn ngẫu nhiên → coi đã xoay (không đọc giá trị); seed review đã `clean` + `seed` lại.
- Bước 1 (test-plan) xong. Bước 2: quét bằng Playwright MCP (khách, thành viên × 4 cỡ) + bộ e2e tự động (43+5 test) gồm axe, console, tràn ngang, `<title>`, trạng thái lỗi, IDOR. Bước 3 BUGS.md: 17 lỗi, 15 đã sửa, 2 PARKED (P3). Bước 4 xong cho P0/P1/P2. Bước 5: `make e2e`, luật tĩnh `qa-rules.test.ts`.
- **Chưa làm / hạn chế (trung thực):** (1) không so ảnh Figma từng màn (chỉ ảnh sau-sửa QA-001..005; ảnh "trước" không lưu); (2) điều hướng toàn bộ bằng bàn phím và `prefers-reduced-motion` chưa kiểm có hệ thống; (3) màn admin chỉ quét chung (axe, console, tràn ngang), chưa chạy từng thao tác duyệt/từ chối rút tiền; (4) chưa thử đột biến riêng cho e2e (luật tĩnh có tự kiểm); (5) Figma chưa cập nhật (Q-93, Q-95).
- **Gate (2 lần liên tiếp, xanh):** vitest 414/414 · tsc · eslint · `next build` · `make e2e` 48/48 · ruff · pytest backend 773 test, 0 lỗi, 0 skip (chạy trên DB tạm `cashback_gate` migrate từ đầu + `seed.py`, vì dev DB còn dữ liệu cũ `itest-*` làm hỏng fixture; đã xóa DB tạm).
- Dọn dẹp: dòng rác `itest-*` trong dev DB (459 user, từ trước phiên này) đã xóa có mục tiêu; dữ liệu review đã `clean` (e2e tự dọn); role `cashback_e2e` đã xóa.
- PR mở xong → dừng.

# QA-STATE
- Nhánh: `qa/full` tạo từ `build/next` (PR #2, #3 chưa merge lúc bắt đầu, 2026-11-30). PR #4.
- **Khóa bí mật: PO xác nhận đã xoay khoá = CHƯA XONG (việc của PO).** QA-RULES đặt điều kiện này; QA không đọc `.env` và không suy luận từ giờ sửa file. Không có xác nhận nào trong phiên.
- Bước 1–5 xong, rà PR #4 xong: BUGS.md 19 lỗi (17 đã sửa, 2 PARKED P3); e2e DB riêng `cashback_e2e` (guard `ALLOW_E2E=1`, cleanup xác nhận); e2e rút tiền đầy đủ, bàn phím, reduced-motion; 4 đột biến hợp lệ đều đỏ; báo cáo dọn DB dev `docs/qa/db-cleanup-report.md`.
- Tiến trình: đã dừng web 3000 (do QA chạy), 3100, 18080, trình duyệt Playwright MCP; DB/role e2e đã xóa. **Còn API cổng 8080 (pid 8762) do phiên trước chạy từ 15:59, không phải của QA: để nguyên, PO tự dừng nếu không dùng.**
- **Chưa làm / hạn chế:** so ảnh Figma từng màn (không có ảnh trước-sửa); admin ngoài luồng rút tiền mới quét chung; `processing` không tồn tại trong hệ thống; Figma chưa cập nhật (Q-93, Q-95).
- **Gate (2 vòng liên tiếp, xanh):** ruff · pytest backend 773 test, 0 lỗi, 0 skip (DB tạm `cashback_gate` migrate từ đầu + `seed.py`, đã xóa) · vitest 415/415 · tsc · eslint · `next build` · `make e2e` 56/56 (DB riêng, cleanup không cảnh báo).
- Sau gate: dev DB đã `seed_ui_review.py clean` (còn sót 4 user `review-*` từ bản e2e cũ, giờ 0); trigger `wallet_entries_*`/`audit_logs_*` đều BẬT (`tgenabled=O`); không còn DB/role `cashback_e2e|gate`.

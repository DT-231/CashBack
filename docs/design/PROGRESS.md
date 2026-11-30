# PROGRESS – full system (Figma fileKey F9j60hceMWa7Hyn0K48TEO)

Phiên bị ngắt: đọc file này, chạy kiểm kê chỉ đọc (trang, component set theo tên) rồi làm tiếp lô đầu tiên chưa tick. Tra component theo **tên** trên trang `02 - Components`; ID thật ghi ở bảng cuối.

- [x] Lô 0: kiểm kê, `screen-inventory.md`
- [x] Lô 1: sửa Homepage (Rút tiền = Primary, bỏ chữ giữ chỗ, Success cho Link Paste Field + Toast, FAQ chỉ mở câu đầu)
- [x] Lô 2: component mới (trang 02)
- [x] Lô 3: 08 - Auth
- [x] Lô 4: 09 - User App
- [x] Lô 5: 10 - Admin
- [x] Lô 6: 11 - System States
- [x] Lô 7: 07 - User Flows, 12 - Prototype & Motion, Cover v2
- [x] Lô 8: kiểm tra toàn file, docs, commit `design/full-system`

## ID quan trọng
Trang: 00 `0:1`, 01 `2:2`, 02 `2:3`, 03 `2:4`, 04 `2:5`, 05 `2:6`, 07 `23:1230`, 08 `23:1231`, 09 `23:1232`, 10 `23:1233`, 11 `23:1234`, 12 `23:1235`, 13 (cũ 06) `2:7`.
Component set cũ: Button `3:209`, Navigation Item `4:23`, Status Badge `4:58`, Section Heading `4:69`, Input Field `4:92`, Link Paste Field `4:216`, Cashback Card `5:100`, Store Card `5:152`, Step Item `5:167`, Stepper `5:220`, FAQ Item `5:237`, Header `6:254`, Mobile Menu `6:299`, Wallet Summary `6:407`, Footer `6:464`, Hero Illustration `9:279`.

## Kết quả (v2.0)
Trang Figma: 00 Cover, 01 Design System, 02 Components, 03-05 Homepage, 07 User Flows, 08 Auth (32 khung), 09 User App (52), 10 Admin (58), 11 System States (15), 12 Prototype & Motion, 13 Proposals. Frame ↔ route: `figma-frames.md`.
Bộ dựng dùng chung (kit) lưu tạm trong file Figma đã được xóa khi bàn giao; muốn thêm màn mới thì dựng từ instance component trên trang 02 theo cùng quy ước tên frame.
## Chưa làm / giới hạn
- Hero spacing, khoảng cách section và footer mobile chỉ chỉnh nhẹ (không có `PROMPT_figma_fix.md` trong repo).
- Mobile thật cho admin: chỉ ghi hành vi khi hẹp (A-02, A-05 có bản 1024).
- Prototype bấm được: luồng 1, 3, 5 (khung là bản sao trên trang 12); luồng 2, 4, 6 chỉ có sơ đồ.
- Chưa kiểm tra bằng trình đọc màn hình; chưa chạy kiểm tra tương phản tự động cho mọi frame (dùng cặp màu đã kiểm ở trang 01).

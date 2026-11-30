# Bài học đợt QA toàn diện
1. **Bong bóng trình duyệt là lỗi hệ thống, không phải lỗi một ô.** `required`/`type=email` không kèm `noValidate` ở bất kỳ form nào cũng hiện chữ Anh. Sửa ở gốc: luật tĩnh `tests/qa-rules.test.ts` bắt `<form>` thiếu `noValidate`, `alert/confirm/prompt`, `setCustomValidity`, chữ Anh cứng.
2. **Thông báo lỗi phải đi qua một cổng.** Backend trả `"loc: <pydantic English>"` cho 422 và `"lỗi không xác định"` cho 500; trang nào cũng hiện `error.message`. Một bảng mã → câu ở `api-client` sửa cho mọi trang.
3. **`Number()` trên ô tiền là bẫy**: `100.5`, `abc` → số thập phân/NaN đi tiếp. Dùng bộ phân tích nghiêm (`parseVnd`) ngay ở ranh giới nhập.
4. **Một header không thể nhân đôi.** Trang chủ tự vẽ header riêng nên lệch layout thành viên (thiếu Ví/avatar/tab bar). Tách `MemberHeader`/`MemberTabBar`.
5. **axe bắt được cái mắt không thấy:** link chỉ khác màu (cần gạch chân), `<dl>` có con không phải dt/dd, `--color-muted` thiếu 0,05 độ tương phản.
6. **Dev server và `next build` dùng chung `.next`** sẽ làm hỏng nhau: e2e dùng `NEXT_DIST_DIR=.next-e2e`.
7. **Script e2e phải dọn theo cổng** (kill subshell không giết tiến trình con) và xóa `rate_limits` (giới hạn tốc độ nằm trong DB) trước khi chạy.
8. **TOTP dùng một lần:** test nhập mã thật phải chờ sang cửa sổ 30 giây mới; các test khác dùng lại phiên đã xác minh để khỏi chạm giới hạn đăng nhập.

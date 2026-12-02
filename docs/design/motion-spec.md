> **Cập nhật 2026-12-01 (Q-106):** thời lượng mới 150/250/400 ms và toàn bộ token chuyển động nằm ở `tokens.css`; bảng dưới là bản Q-81 cũ (120/200/320 ms), giữ để đối chiếu Figma. Hiệu ứng trang chủ, đếm số, neo, accordion: xem Q-106…Q-108.

# Motion Spec (Q-81, khớp Figma trang `12 - Motion Spec`, đọc 2026-11-30)

Token: `motion/fast` 120 ms (hover, nhấn nút, đổi viền, toast hiện) · `motion/base` 200 ms (dialog, tab, FAQ, chuyển màn Dissolve) · `motion/slow` 320 ms (bottom sheet, drawer, scrim).
Easing: vào = ease-out `cubic-bezier(0.2,0,0,1)`; ra = ease-in, nhanh hơn lúc vào.

| Thành phần | Chuyển động (Figma) | Hiện thực |
|---|---|---|
| Button | đổi nền khi hover, co nhẹ khi nhấn, fast | `--default-transition-duration` 120 ms + `active:scale-[.98]` |
| Toast | trượt xuống và mờ dần (fast); tự ẩn sau 4 s; **lỗi đóng bằng tay** | `Toast` (`animate-drop`) dùng trong `CopyButton`; `tone="error"` không tự ẩn, có nút Đóng |
| Dialog | mờ dần vào, scrim mờ dần, base | `animate-fade` 200 ms |
| Bottom Sheet | trượt từ đáy lên, scrim mờ dần, slow | `animate-slide-up` 320 ms; scrim `animate-fade` |
| Drawer (desktop) | trượt từ phải vào | chưa có drawer trong MVP |
| Skeleton | nhấp nháy sáng lặp 1200 ms | `animate-shimmer` 1,2 s |
| Spinner | quay 800 ms | chưa dùng spinner; nút loading chỉ đổi nhãn và `aria-busy` |
| FAQ Item | mở rộng chiều cao, xoay mũi tên 180° | `<details>` có mũi tên xoay (`group-open:rotate-180`); chiều cao mở/đóng mượt qua `::details-content` (Q-106) |
| Sao chép link | (không có trong Figma) nhãn "Đã sao chép" mờ vào | `CopyButton` (`animate-fade`) |

**Giảm chuyển động** (`prefers-reduced-motion: reduce`): bỏ trượt và nhấp nháy, giữ mờ dần tối đa 100 ms (`globals.css`: drop và slide-up chuyển thành fade 100 ms, shimmer tắt). Spinner đổi thành chữ "Đang tải" (hiện chưa có spinner).

# Motion Spec (Q-81)

Nguồn: `DESIGN.md` mục chuyển động (Figma trang 12 không đọc được trong phiên này; nếu khác thì Figma thắng và sửa file này).

| Thành phần | Thời lượng | Easing | Hiện thực |
|---|---|---|---|
| Nút (hover, active scale .98, đổi màu) | 120 ms | ease-out `cubic-bezier(0.2,0,0,1)` | `--default-transition-duration` trong `tokens.css` |
| Toast | vào 200 ms trượt 12px + mờ dần; tự ẩn 4 s | ease-out | `Toast` (`animate-rise`) |
| Dialog | 200 ms (scrim mờ dần, hộp trượt 12px) | ease-out | `animate-fade`, `animate-rise` |
| Bottom Sheet | như Dialog | ease-out | như trên |
| Sao chép link | nhãn đổi "Đã sao chép" mờ vào 200 ms | ease-out | `CopyButton` (`animate-fade`) |
| Skeleton | lặp 1,4 s tuyến tính | linear | `animate-shimmer` |

`prefers-reduced-motion: reduce`: mọi animation/transition rút còn 0,01 ms, không lặp (`globals.css`). Chuyển động không mang thông tin riêng (mọi trạng thái đều có chữ).

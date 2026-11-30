# FRONTEND-PROGRESS — dựng UI v3 (nhánh `ui/v3`)

Nhánh `ui/v3` tạo từ `design/full-system-v3` vì `main` chưa có `HANDOFF.md` và `frontend/public/brand/` (theo brief mục Bổ sung). Gate nền trước khi làm: vitest 323/323, tsc sạch, build xanh.

## Bước 0 — Khảo sát (2026-11-30)
- **Style:** một file `globals.css` (CSS thuần, không CSS Modules/Tailwind). Giữ hệ này; token tách ra `src/app/tokens.css`.
- **Route có:** `/` (chỉ tiêu đề + 2 nút), `/login /register /verify-email /forgot-password /reset-password`, `/links /orders /wallet /withdraw` (nhóm member), `/admin` + `mfa users orders orphans withdrawals fraud-flags reconciliation health session`.
- **Route thiếu so với Figma:** `/account`, `/support`, màn thêm tài khoản ngân hàng riêng (nằm trong `/withdraw`?), 404/lỗi/bảo trì/điều khoản/quyền riêng tư, Home thành viên.
- **Component có:** `components/ui/index.tsx` chỉ có `Button`, `TextField`, `Alert`, `CopyButton`.
- **Test có:** 323 (24 file) gồm `tests/ui-rules.test.ts` (UI không tự tính tiền, không `fetch`, **cấm mọi `process.env.NEXT_PUBLIC_`** — xem Q-76).

| Route | Frame Figma | Component hiện có | Trạng thái cần | API |
|---|---|---|---|---|
| `/` khách | H-01/03/05, H-07…H-11, H-19/20 | không | mặc định, dán link → sheet mời đăng ký, tải | không (tĩnh) + `POST /links` sau đăng nhập |
| `/` thành viên | H-02/04/06, H-12…H-18 | không | tải, trống, lỗi, mới | `GET /me/wallet`, `/me/links` |
| `/login` … `/reset-password` | U-01…U-05 | `AuthForms`, 3 trang | lỗi, khóa, chưa xác minh | `/auth/*` |
| `/links` | U-06 | `LinksPage` (trong `app/(member)/links/page.tsx`) | trống, lỗi, vừa tạo | `POST /links`, `GET /me/links` |
| `/orders` | U-07, U-08 | `OrdersPage` | lọc, xem thêm, chi tiết | `GET /me/orders` |
| `/wallet` | U-09, U-17 | `WalletPage` | tải, trống, lỗi | `GET /me/wallet`, entries |
| `/withdraw` | U-10, U-11 | `WithdrawPage` | lỗi nghiệp vụ, tắt tính năng | `/me/withdrawals`, `/me/bank-accounts` |
| `/account` | U-12 | không | chỉ phần có API (email) | `GET /me` |
| `/admin/*` | A-01…A-10 | `features/admin/*` | theo Figma | `/admin/*` |
| hệ thống | S-01…S-09 | không | 404, lỗi, mất mạng, hết phiên, bảo trì | — |

**Chênh lệch thiết kế ↔ API:** `GET /me` không có `email_verified`; `/me/links` không có tổng (nhãn "Trong N link gần nhất", Q-56); không có "tổng đã nhận".

## Tiến độ
| Bước | Trạng thái |
|---|---|
| 0 Khảo sát | xong |
| 1 Token | xong: `tokens.css` (màu, space, radius, shadow gồm `raised`, cỡ chữ Display XL/Number XL, motion), tabular-nums, focus ring, reduced-motion, font Be Vietnam Pro qua `next/font` |
| 2 Component nền | đang làm |
| 3 Mẫu trang | chưa |
| 4 Trang | chưa |
| 5 Chuyển động | chưa |

## Không làm (ngoài MVP)
Trang 15 Proposals; đổi mật khẩu, đăng xuất mọi thiết bị, `email_verified`, đặt mặc định/xóa tài khoản ngân hàng, tổng đã nhận, biểu đồ, chi tiết link, thông báo, chuông.

## Gate backend (0 skip) — Postgres dev `127.0.0.1:5433`
| Commit | Kết quả `make test` (2 lần liên tiếp) |
|---|---|
| `3b26791` Tailwind + components/ui | 735 pass, 0 skip; 735 pass, 0 skip (kiểm sau, ghi 2026-11-30; lần đầu đã báo nhầm 470 pass/265 skip vì thiếu Postgres) |
| `5215863` task UI-* bắt buộc Tailwind | như trên (chỉ đổi tài liệu) |
Từ nay có skip là gate đỏ, không commit.

## Cập nhật 2026-11-30 (Tailwind, merge 4 nhánh, admin, system states)
- Đã merge `task/UI-AUTH|HOME|LINKS-ORDERS|WALLET` vào `ui/v3` sau review (không có file cấm, không assert class). Chốt: khối navy Auth theo Figma; giữ link sau đăng nhập (`lib/saved-link.ts`); "Đang chờ chi trả" + "Đã trừ khỏi số dư có thể rút" (Q-79).
- Layout thành viên (header + Tab Bar mobile 5 tab) và Admin (sidebar + khối phiên 2FA + Đăng xuất) bằng Tailwind. Mọi class CSS cũ trong `globals.css` đã xóa; còn style cấp phần tử trong `@layer base` và `prefers-reduced-motion`.
- System States: S-01 404, S-02 500 (`error.tsx`, `global-error.tsx`), S-03 offline (`NetworkBanner`, `/offline`), S-04 `/session-expired`, S-05 `/maintenance`, S-06/S-07 `/terms`, `/privacy` (bản nháp), S-08 `/rate-limited`. S-09 (banner đồng bộ) chưa làm.
- Gate: `make test` 735 pass 0 skip (2 lần), frontend 343 pass, `tsc` và `build` xanh, `ruff` xanh.
- Nghiệm thu Playwright 1440/768/390: ảnh trong `docs/design/compare/` (public `*`, thành viên `m-*`, admin `a-*`), không trang nào tràn ngang. Đây là ảnh sản phẩm; CHƯA ghép cạnh ảnh Figma và chưa soi từng pixel.
| Bước | Trạng thái |
|---|---|
| 5 Chuyển động | chỉ có `prefers-reduced-motion` và animation Dialog/Skeleton; chưa có Motion Spec riêng |
## Còn thiếu
Admin A-05 ở 1024 (menu `⋯`, Q-74/Q-75) và khớp Figma từng bảng admin; S-09; ghép ảnh Figma; Motion Spec; trang `/support`, `/verify-email`, `/forgot-password`... chưa soi lại sau Tailwind.

## Hoàn tất Bước 5 (2026-11-30, lượt 3)
- Gate 2 lần liên tiếp: vitest 346 pass, `tsc`, build xanh; `make test` 735 pass 0 skip; `ruff` xanh. Dữ liệu review đã `clean`, `test_seed` xanh.
- Seed nghiệm thu: `backend/scripts/seed_ui_review.py seed|clean` (Q-80). Ảnh có dữ liệu cũ đã xóa, chụp lại bằng dữ liệu giả.
- So cạnh nhau: `docs/design/compare/side-by-side/` (36 cặp, script `compare/make_side_by_side.py`).
- Làm thêm: Admin Rút tiền dạng bảng + tab trạng thái + menu `⋯` (A-05, Q-74/75), sidebar admin có biểu tượng và khối phiên 2FA, Ví nút Rút tiền hoạt động (Q-70), Auth bố cục thẻ + header khách, Links/Orders chữ theo Figma, S-09 `SyncBanner`, `Toast`, Motion Spec (Q-81).
- Lệch còn lại: Q-82.

## Lượt 4 (2026-11-30): hoàn tất frontend v3
- Gate 2 lần: vitest 357 pass, `tsc`, build xanh; `make test` 735 pass 0 skip; `ruff` xanh. Seed review dùng sổ cái (`ledger.post`), `clean` sạch, `test_seed` xanh.
- Header thành viên: số dư Có thể rút + avatar + menu tài khoản (desktop/mobile). Admin Tổng quan: thẻ "Việc cần xử lý" (3 liên kết). Rút tiền: 7 trạng thái U-10. Tài khoản: thông tin, trạng thái, ngân hàng, liên kết thêm TK. Hero Home: thẻ nghiêng -4°, thẻ "Vừa về ví", hình tròn nền. Bảng admin Người dùng/Đơn hàng/Đơn mồ côi/Cờ gian lận theo cột Figma. Lỗi tải có nút "Thử lại". Motion Spec khớp Figma trang 12.
- Ảnh: `docs/design/compare/` và `side-by-side/` (53 cặp, gồm 7 trạng thái Rút tiền và trống/lỗi/đang tải của Link, Đơn, Ví).
- Quyết định: Q-83, Q-84. Chưa làm: ô tìm email/mã đơn (cần API), tab nguồn đơn, hướng dẫn hero nhãn "Gửi yêu cầu rút" cho nút (giữ "Rút tiền" vì test và Q-70), nội dung pháp lý, gắn `SyncBanner` (cần API).

## Lượt 5 (2026-11-30): sửa theo ponytail-review (Q-85)
Menu ⋯ trong luồng + bàn phím; seed clean có chốt chặn kép (có test); số dư header tự tải lại; bảng admin role table; AccountMenu không role menu; reduced-motion một khối (có test); Toast ở mọi nút sao chép; SyncBanner ở Tổng quan; `.env.example` giá trị giữ chỗ; Thử lại không reload; bỏ "Rút tiền" khỏi menu thành viên, nút "Gửi yêu cầu rút".

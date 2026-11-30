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

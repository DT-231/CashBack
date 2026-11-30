| ID | Nhánh | Ai làm | Vòng | Gate | Đột biến | Review |
|---|---|---|---|---|---|---|
| T-079 + Makefile | build/next (trực tiếp) | Claude | 1 | make test 751 pass 0 skip, ruff xanh | 6/6 bị bắt (SUBID, JWT, AFF_ID, IP_SALT, BFF, BANK_ENC) | tự rà, xem dưới |
| T-072/073/074 (backend+BFF) | build/next (trực tiếp) | Claude | 1 | make test 769 pass 0 skip; vitest bff 137→148 | 10/10 bị bắt (bump sv, delete_all, verify mật khẩu, so sánh mới≠cũ, sv trong token, audit, email_verified_at, rate limit, mfa_at) | tự rà |
| T-075 (backend) | build/next | Claude | 1 | như trên | 8/9 bị bắt; 1 mutant tương đương (user_id trong deactivate, đã kiểm ở get_account trước đó) | tự rà |
| T-076/077 (backend) | build/next | Claude | 1 | như trên | 4/4 bị bắt | tự rà |
| Admin tìm đơn `q`, `/me/wallet/sync-status` | build/next | Claude | 1 | test tích hợp riêng pass | 3/3 bị bắt (ILIKE, escape LIKE, min_length) | tự rà |
| UI-HOME-TOTALS | task/UI-HOME-TOTALS → build/next | Codex | 1 | vitest 381 pass | n/a (UI) | tự rà diff |
| UI-ACCOUNT-SECURITY | task/UI-ACCOUNT-SECURITY | Codex | 1 | vitest 393 pass | n/a (UI; logic tiền/xác thực ở backend đã đột biến) | tự rà từng dòng |
| UI-ADMIN-SEARCH-SYNC | task/UI-ADMIN-SEARCH-SYNC | Codex | 1 | vitest 398 pass | n/a | tự rà |
| UI-ADMIN-POLISH | task/UI-ADMIN-POLISH | Codex | 1 | vitest 398 pass | n/a | cần so ảnh (xem dưới) |
| T-078 ESLint | build/next | Claude | 1 | eslint exit 0; thử file xấu → đỏ (alt-text, click-events, no-static-element) | n/a | tự rà |
| Đợt 4 rà soát | build/next | Claude | 1 | make test 773 pass 0 skip x2; vitest 400 x2; eslint/tsc sạch; build ok | refresh-song-song bị bắt khi bỏ khóa; reset kill access bị bắt | 2 lỗi thật tìm thấy và sửa (Q-91), DB không còn dòng rác |

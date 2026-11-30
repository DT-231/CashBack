| ID | Nhánh | Ai làm | Vòng | Gate | Đột biến | Review |
|---|---|---|---|---|---|---|
| T-079 + Makefile | build/next (trực tiếp) | Claude | 1 | make test 751 pass 0 skip, ruff xanh | 6/6 bị bắt (SUBID, JWT, AFF_ID, IP_SALT, BFF, BANK_ENC) | tự rà, xem dưới |
| T-072/073/074 (backend+BFF) | build/next (trực tiếp) | Claude | 1 | make test 769 pass 0 skip; vitest bff 137→148 | 10/10 bị bắt (bump sv, delete_all, verify mật khẩu, so sánh mới≠cũ, sv trong token, audit, email_verified_at, rate limit, mfa_at) | tự rà |
| T-075 (backend) | build/next | Claude | 1 | như trên | 8/9 bị bắt; 1 mutant tương đương (user_id trong deactivate, đã kiểm ở get_account trước đó) | tự rà |
| T-076/077 (backend) | build/next | Claude | 1 | như trên | 4/4 bị bắt | tự rà |
| Admin tìm đơn `q`, `/me/wallet/sync-status` | build/next | Claude | 1 | test tích hợp riêng pass | 3/3 bị bắt (ILIKE, escape LIKE, min_length) | tự rà |

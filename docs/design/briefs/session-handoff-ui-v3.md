Đây là phiên mới, tiếp nối công việc của phiên trước (phiên cũ bị nén ngữ cảnh nhiều lần). Lưu nguyên văn yêu cầu này vào `docs/design/briefs/session-handoff-ui-v3.md` và commit (chỉ add đúng đường dẫn) TRƯỚC khi làm.

# Bối cảnh (đọc trước, không làm lại)

- Repo: `/Users/hoangnguyen/workspace/shopee-link-api`. Nhánh đang làm: `ui/v3` (frontend dựng lại theo thiết kế Figma v3.1, Tailwind v4). Commit sửa review gần nhất: `28e6e4d` (có thể đã có commit sau; xem `git log --oneline -15 ui/v3`).
- KHÔNG merge vào `main`. KHÔNG sửa `backend/` ngoài phạm vi được nêu dưới đây. Chỉ `git add` đúng đường dẫn, không bao giờ `git add -A`, `git add .`, `commit -a`.
- Đọc trước khi làm, theo thứ tự: `AGENTS.md`, `CLAUDE.md`, `docs/design/briefs/frontend-v3.md` (brief gốc + mục Bổ sung), `docs/design/FRONTEND-PROGRESS.md`, `docs/design/HANDOFF.md`, `docs/design/DECISIONS.md` (đặc biệt Q-60 → Q-84), `docs/design/lessons-v2.md`.
- Vai trò: bạn (Claude Code) giữ kiến trúc, bảo mật, review; Codex làm task UI qua `scripts/codex-task.sh` trong worktree, bị chặn sửa `frontend/src/components/ui/**`, `tokens.css`, `globals.css`, `frontend/src/lib/**`, `next.config.ts`. Các việc dưới đây nhỏ, bạn tự làm.
- Gate trước MỖI commit, chạy hai lần trước khi push: `cd frontend && npm test && npx tsc --noEmit && npm run build`; `make test` ở thư mục gốc với Postgres dev đang chạy (cổng 5433) phải 0 skip (khoảng 735 pass); ruff xanh. Có skip là gate đỏ.
- Dữ liệu nghiệm thu: `backend/scripts/seed_ui_review.py seed|clean` (email `review-*@example.test`, ghi sổ cái qua `ledger.post`; clean chỉ chạy với DB cục bộ và `ALLOW_REVIEW_CLEAN=1`). Không sửa tay DB dev. Ảnh nghiệm thu không được chứa bí mật (Q-80).

# Việc 1 — Hoàn tất review vòng 2 (ponytail-review sau commit 28e6e4d)

Kiểm tra từng mục đã làm hay chưa (`git log`, đọc code); mục nào chưa làm thì làm:
1. `WithdrawalsPage.tsx` (admin): panel số tài khoản, ghi chú chuyển khoản, mã giao dịch nằm trong `role="row"` > `role="cell" aria-colspan="5"`; thêm test tìm số tài khoản trong một cell.
2. `WithdrawPage.tsx`: phát sự kiện `cashback:wallet-changed` ngay sau khi `api.requestWithdrawal` thành công, trước bước tải lại lịch sử.
3. `tests/ui/layout.test.tsx`: mock `usePathname` bằng biến; đổi đường dẫn, rerender, khẳng định `api.wallet` được gọi lại.
4. `(member)/layout.tsx`: mục "Ví" sáng khi ở `/wallet` và `/withdraw`.
5. `seed_ui_review.py`: gọi kiểm tra an toàn ở dòng đầu `clean()`, trước khi mở kết nối.
6. `.env.example`: chú thích `CORS_ORIGINS` khớp giá trị (origin web, dev `http://localhost:3000`).
7. `(member)/layout.tsx` `refreshBalance`: chỉ nhận phản hồi mới nhất (bộ đếm ref).
8. Xoá dòng `// eslint-disable-next-line` vô tác dụng trong `WithdrawPage.tsx`.
9. Kiểm tra ở 390px menu ⋯ và bảng admin có role; nếu admin không hỗ trợ mobile thì ghi rõ trong HANDOFF.

Sau khi xong: chạy `/ponytail:ponytail-review`; sửa mục "Must fix" nếu có.

# Việc 2 — Cấu hình môi trường và khoá bí mật (QUAN TRỌNG, chỉ điều tra và chuẩn bị, không đụng dữ liệu thật)

Hiện không có file `.env` nào trong repo (chỉ có `.env.example`), nhưng app và test vẫn chạy.
1. Đọc `backend/app/core/config.py`, `docker-compose*.yml`, `Makefile`, `backend/tests/conftest.py`, cấu hình frontend: xác định mỗi biến (`SUBID_SECRET`, `SUBID_SECRET_PREVIOUS`, `BANK_ENC_KEY`, `BACKUP_ENC_KEY`, secret phiên/JWT, `BFF_SHARED_SECRET`, `SHOPEE_AFF_ID`, `DATABASE_URL`, `WITHDRAWALS_ENABLED`, `NEXT_PUBLIC_SUPPORT_EMAIL`…) đang lấy giá trị từ đâu khi chạy dev, khi chạy test, và điều gì xảy ra khi thiếu (mặc định cố định, sinh ngẫu nhiên, hay từ chối khởi động).
2. Viết `docs/runbooks/env-and-secrets.md`: bảng biến → nguồn hiện tại → hậu quả nếu thiếu/đổi → cách tạo giá trị an toàn → cần sao lưu không. Nêu rõ: đổi `SUBID_SECRET` làm hỏng link cũ (trừ khi đưa vào `SUBID_SECRET_PREVIOUS`); mất `BANK_ENC_KEY` thì không giải mã được tài khoản ngân hàng; mất `BACKUP_ENC_KEY` thì không khôi phục được bản sao lưu.
3. Nếu backend dùng giá trị mặc định cố định hoặc sinh ngẫu nhiên cho bất kỳ khoá bí mật nào ở chế độ không phải test: ghi thành rủi ro P0 trong báo cáo và đề xuất (không tự sửa backend) cách bắt buộc phải có khoá khi chạy production (ví dụ từ chối khởi động). Tạo task backlog T-079 kèm tiêu chí chấp nhận.
4. Tạo script `scripts/init-env.sh` (KHÔNG chạy, KHÔNG commit giá trị): sinh file `.env` cục bộ từ `.env.example`, điền khoá ngẫu nhiên đủ mạnh cho các biến bí mật còn trống, đặt `SHOPEE_AFF_ID=17309260250`, không ghi đè nếu `.env` đã có, in ra nhắc PO sao lưu các khoá ra hai nơi ngoài máy. Kiểm tra `.env` nằm trong `.gitignore`.
5. Báo cáo cho PO: cách chạy script, cảnh báo rằng nếu DB dev đã có dữ liệu mã hoá bằng khoá cũ (kể cả dữ liệu review) thì sau khi đổi khoá phải `seed clean` rồi `seed` lại.

# Việc 3 — Pull Request

1. Gate hai lần, push `ui/v3`.
2. Mở Pull Request `ui/v3` → `main` bằng `gh pr create`, mô tả gồm: tóm tắt thay đổi (Tailwind, component, trang, admin, motion, seed); danh sách Q-xx từ Q-60 trở đi; kết quả gate; các lệch Figma có chủ đích (Q-82, Q-84); việc chưa làm (tìm email/mã đơn cần API, SyncBanner thành viên cần API, nội dung pháp lý, ESLint T-078, cấu hình khoá T-079); việc PO cần làm (chạy init-env.sh và sao lưu khoá, kênh hỗ trợ `NEXT_PUBLIC_SUPPORT_EMAIL`, nội dung pháp lý, tự dùng thử trên máy tính và điện thoại, đặt tên phiên bản Figma v3.1, mua thử đơn thật và chốt hold_days, domain).
3. KHÔNG merge. Báo cáo ngắn: link PR, những mục đã làm theo số, rủi ro P0 nếu có, rồi dừng.

Làm liên tục, không dừng hỏi; điểm mơ hồ chọn phương án an toàn, ghi Q-xx. Chỉ dừng khi xong Việc 3 hoặc gặp lỗi kỹ thuật cứng.

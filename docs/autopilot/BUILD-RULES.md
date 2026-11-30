# CHẾ ĐỘ TỰ CHỦ: CLAUDE CHỈ HUY, CODEX CODE

Thiết kế đã chốt (Figma v3.1, `docs/design/`). Nhiệm vụ: hoàn thiện sản phẩm theo thiết kế và backlog, chạy liên tục đến khi hết việc trong danh sách bên dưới. KHÔNG dừng hỏi, KHÔNG chờ duyệt giữa chừng. PO chỉ xem kết quả cuối qua Pull Request.

## Vai trò

- **Claude Code (bạn): Tech Lead.** Đọc thiết kế và backlog, chia task nhỏ, viết file task cho Codex (`backlog/tasks/<ID>.md` theo `_TEMPLATE.md`, có tiêu chí chấp nhận, file được sửa, file cấm sửa, test cần có), giao Codex qua `scripts/codex-task.sh`, review diff từng task, chạy gate, thử đột biến, merge vào nhánh tích hợp, cập nhật tài liệu.
- **Codex: lập trình viên.** Code giao diện trang và component trang, test giao diện, các endpoint backend thông thường theo đúng file task. Không tự mở rộng phạm vi.
- **Bạn tự làm, hoặc review từng dòng nếu Codex làm**, mọi thứ chạm: tiền (ví, sổ cái, rút tiền), xác thực và phiên (mật khẩu, JWT, TOTP, đăng xuất mọi thiết bị), mã hoá (BANK_ENC_KEY), cấu hình khoá bí mật, BFF (allowlist, CSRF, proxy), migration DB, `frontend/src/components/ui/**`, `tokens.css`, `globals.css`, `frontend/src/lib/**`, `next.config.ts`.

## Nhánh và merge

- Nếu PR #2 (`ui/v3`) đã merge vào `main`: tạo nhánh tích hợp `build/next` từ `main`. Nếu chưa: tạo `build/next` từ `ui/v3` và ghi rõ trong BUILD-STATE.md.
- Mỗi task một nhánh `task/<ID>` trong worktree riêng; review xong merge `--no-ff` vào `build/next`. KHÔNG đụng `main`. Kết thúc: mở MỘT Pull Request `build/next` → `main`, không merge.
- Tối đa 2 task Codex chạy song song và chỉ khi tập file không giao nhau. Theo dõi bằng Monitor, không `nohup … &` tách rời.

## Luật bất biến

1. Gate trước mỗi merge vào `build/next`, chạy hai lần trước khi push: `cd frontend && npm test && npx tsc --noEmit && npm run build` (và lint khi T-078 xong); `make test` với Postgres dev, 0 skip; ruff xanh. Có skip hoặc đỏ: không merge.
2. Task chạm tiền, xác thực, mã hoá: thử đột biến thủ công (ít nhất 5 đột biến có ý nghĩa), mọi đột biến phải bị test bắt; ghi số liệu vào BUILD-LOG.md.
3. Mỗi task xong chạy `/ponytail:ponytail-review` trên diff; sửa hết "Must fix", sửa "Should fix" trừ khi có lý do ghi rõ.
4. Migration luôn có `downgrade`, thử upgrade → downgrade → upgrade trên DB tạm.
5. Giao diện: Tailwind theo `@theme`, không hex cứng, không CSS rời, không `style={{}}`; test theo role/tên truy cập/hành vi, không theo tên class. Mỗi màn mới: ảnh Playwright 1440 và 390 đặt cạnh ảnh Figma trong `docs/design/compare/side-by-side/`, không chứa bí mật.
6. Git: chỉ `git add` đúng đường dẫn; cấm `git add -A`, `git add .`, `commit -a`; cất thay đổi tạm bằng `git stash`, cấm `git checkout -- <file>` khi có thay đổi chưa commit. Không commit `.env`, khoá, ảnh có bí mật.
7. Không sửa dữ liệu DB dev bằng tay; dùng `backend/scripts/seed_ui_review.py`. Không gọi Shopee, Facebook, Cloudflare thật. `WITHDRAWALS_ENABLED` giữ nguyên giá trị hiện tại.
8. Không thêm dependency nếu không thật cần; nếu thêm, ghi Q-xx kèm lý do.
9. Điểm mơ hồ: chọn phương án an toàn nhất theo ưu tiên `docs/01` > DECISIONS.md > code đang chạy > thiết kế; ghi Q-xx; làm tiếp. Việc chỉ PO làm được (pháp lý, domain, kênh hỗ trợ thật, dữ liệu Shopee thật) ghi vào `docs/autopilot/PO-INBOX.md` rồi bỏ qua.
10. Mỗi task tối đa 3 vòng sửa. Quá 3 vòng: ghi PARKED.md kèm lý do, sang task khác.

## Danh sách việc (theo thứ tự; bạn được sắp lại nếu có phụ thuộc, ghi lý do)

**Đợt 1 — An toàn cấu hình (bạn tự làm)**
- T-079: `validate_for_serving` từ chối khởi động (mọi chế độ trừ test) khi thiếu `SUBID_SECRET`, `JWT_SECRET`, `SHOPEE_AFF_ID`, `IP_SALT`, `BFF_SHARED_SECRET` (khi bật BFF), `BANK_ENC_KEY` (khi bật rút tiền); thông báo nêu tên biến, trỏ `docs/runbooks/env-and-secrets.md`; test cho từng biến.
- Makefile: bỏ khoá gán cứng ở `sync-once`, `settle-once`, `run-once`; đọc `.env` như API. Test: link API tạo được worker giải mã đúng với cùng cấu hình.

**Đợt 2 — Đưa các màn Đề xuất "ưu tiên cao" vào sản phẩm (backend bạn làm hoặc review từng dòng, giao diện Codex làm)**
- T-072 Đổi mật khẩu (U-12b): xác nhận mật khẩu hiện tại, chính sách độ dài như đăng ký, sau khi đổi thì đăng xuất mọi phiên khác, audit log, giới hạn tốc độ.
- T-073 Đăng xuất mọi thiết bị: thu hồi mọi refresh token/phiên, audit log.
- T-074 `email_verified` trong `/me`; giao diện hiện trạng thái và lời nhắc xác minh (Q-51).
- T-075 Đặt mặc định và xoá tài khoản ngân hàng: không xoá tài khoản đang dùng cho yêu cầu rút đang mở; quy tắc chờ 48 giờ giữ nguyên; audit log.
- T-076 Tổng đã nhận (tính từ sổ cái) cho U-13 "Tổng quan của bạn".
- T-077 Tổng số link và tổng lượt bấm (thay nhãn "Trong N link gần nhất").
Mỗi mục: cập nhật API, api-client/types, BFF allowlist (bạn làm), giao diện theo frame U-12b/U-13b trong Figma, chuyển frame từ Proposals sang MVP trong `HANDOFF.md`.

**Đợt 3 — Lấp chỗ thiếu**
- Admin: ô tìm theo email và mã đơn (cần API trả email cho admin; chỉ admin + phiên TOTP còn hiệu lực).
- SyncBanner cho thành viên nếu có cách an toàn (API trạng thái đồng bộ tối giản, không lộ chi tiết nội bộ); nếu không hợp lý, ghi Q-xx và bỏ.
- Soát nốt Admin Đối soát, Sức khỏe, Cookie so với Figma.
- T-078: ESLint thật (`next/core-web-vitals`, `jsx-a11y`), sửa cảnh báo, đưa vào gate.
- Chi tiết link U-14 nếu Đợt 2 đã có dữ liệu cần thiết; nếu cần API mới thì làm theo cùng quy trình.

**Đợt 4 — Hoàn thiện**
- Chạy `/ponytail:ponytail-review` trên toàn bộ diff `main...build/next`; sửa Must/Should fix.
- Rà bảo mật toàn bộ phần mới (auth, IDOR: người dùng chỉ thấy dữ liệu của mình, admin cần phiên TOTP, CSRF, giới hạn tốc độ, log không chứa bí mật).
- Kiểm tra hiệu năng cơ bản các API mới với dữ liệu seed lớn (như lần rà hiệu năng trước).
- Cập nhật `HANDOFF.md`, `screen-inventory.md`, `docs/08-api.md`, runbook, DECISIONS.md.

## Ghi chép (bắt buộc, cập nhật sau mỗi task)

- `docs/autopilot/BUILD-STATE.md`: task đang làm, task kế tiếp, nhánh, commit cuối.
- `docs/autopilot/BUILD-LOG.md`: mỗi task một dòng (ID, nhánh, Codex hay bạn làm, số vòng, gate, đột biến, review).
- `docs/autopilot/PO-INBOX.md`, `PARKED.md`, DECISIONS.md.

## Điều kiện dừng duy nhất

Xong Đợt 1–4; hoặc lỗi kỹ thuật cứng không tự khắc phục (Postgres không chạy được, Codex không chạy, hết hạn mức kéo dài). Khi dừng vì lỗi: ghi rõ cách chạy tiếp vào BUILD-STATE.md.

## Kết thúc

Gate hai lần, push `build/next`, mở PR `build/next` → `main` bằng `gh pr create` với mô tả: các task đã làm (bảng), kết quả gate và đột biến, Q-xx mới, lệch thiết kế có chủ đích, PARKED, PO-INBOX. KHÔNG merge. Báo link PR rồi dừng.

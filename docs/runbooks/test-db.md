# Runbook: test backend trên DB riêng (`make test`, `make test-db`, `make cov`)

Mọi lệnh test chạy trên database **`cashback_test`**, tạo mới bằng migration (+ `scripts/seed.py`) mỗi lần và **xóa sau khi xong** (`scripts/test.sh`, cùng cách với `scripts/e2e.sh`). **Không lệnh test nào được kết nối DB dev `cashback`.**

```
make test        # toàn bộ pytest backend (unit + contract + integration), phải 0 skip
make test-db     # chỉ backend/tests/integration
make cov         # coverage (cũng trên DB riêng)
./scripts/test.sh backend/tests/integration/test_wallet.py -k reversed    # một phần (cần ALLOW_TEST_DB=1)
```
Điều kiện: `make venv`, Docker (Postgres `infra-db-1`). Không cần `make db-up` (script tự bật `db` và dựng DB riêng).

## Guard
- `ALLOW_TEST_DB=1` (make đặt sẵn); host DB chỉ `127.0.0.1`/`localhost`; tên DB cố định `cashback_test` (không cấu hình được).
- `DATABASE_URL` trỏ vào DB tên `cashback` → `scripts/test.sh` thoát mã 2; `pytest` dừng ngay ở `pytest_configure` / `tests/integration/pg.py` (`pytest.exit`, mã 2). Có test chặn hồi quy: `tests/unit/test_test_db_guard.py`.
- `pg.py` không còn URL mặc định: không đặt `DATABASE_URL` thì integration tự skip (chạy `pytest` trần không chạm DB nào). `make test` coi **skip là thất bại** (`FAIL_ON_SKIP=1`, thoát mã 3).
- Trigger chỉ-thêm (`audit_logs_no_change`) chỉ được tắt trong fixture dọn audit khi DB là `cashback_test`.

## Rác `itest-%` / `review-%` trong DB dev (từ thời test chạy trên DB dev)
Không dọn bằng SQL tay. Dùng `backend/scripts/clean_test_residue.py`:
```
ALLOW_TEST_CLEAN=1 DATABASE_URL=postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/cashback .venv/bin/python backend/scripts/clean_test_residue.py          # chạy khô: đếm từng bảng, giao dịch chỉ-đọc
ALLOW_TEST_CLEAN=1 DATABASE_URL=... .venv/bin/python backend/scripts/clean_test_residue.py --apply                                                                    # xóa thật, MỘT transaction
```
Chỉ đụng dòng gắn với người dùng email `itest-%` (KHÔNG đụng `review-%`: dọn bằng `seed_ui_review.py clean`), cùng đơn `ITEST-%`, posts `itest-%`, products shop 990001–990009 do fixture test tạo. `wallet_entries`/`audit_logs` có trigger chặn DELETE: nếu có dòng cần xóa, trigger bị tắt **chỉ trong transaction đó**, bật lại trước COMMIT, rồi kết nối mới kiểm `tgenabled` và in ra (khác `O` thì mã thoát 1). Chỉ chạy `--apply` sau khi PO duyệt số liệu chạy khô và SAU KHI sao lưu DB dev (xem backup.md). Product test còn được dữ liệu không phải `itest-%` tham chiếu (vd. link của user khác) bị **bỏ qua** và được báo số. Thứ tự xóa tôn trọng khoá ngoại (đơn → clicks → links → posts → products); lỗi bất kỳ thì hoàn tác cả transaction. Không dừng pytest bằng `pkill`: dùng Ctrl-C/timeout để teardown chạy.

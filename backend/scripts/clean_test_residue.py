"""Dọn rác test trong DB dev (không xóa gì của người dùng ngoài itest-%): dòng gắn với người dùng email `itest-%`, cùng đơn `ITEST-%`, bài `itest-%` và sản phẩm shop 990001..990009 (chỉ do fixture test tạo).
KHÔNG đụng `review-%` (dọn bằng seed_ui_review.py clean).

  ALLOW_TEST_CLEAN=1 DATABASE_URL=... python backend/scripts/clean_test_residue.py            # CHẠY KHÔ: chỉ đếm, giao dịch chỉ-đọc
  ALLOW_TEST_CLEAN=1 DATABASE_URL=... python backend/scripts/clean_test_residue.py --apply    # xóa thật, MỘT transaction

Guard: DB ở 127.0.0.1/localhost và ALLOW_TEST_CLEAN=1 (cả khi chạy khô). Không in email người dùng thật, mật khẩu hay khóa.
Hai bảng chỉ-thêm (`wallet_entries`, `audit_logs`) có trigger chặn DELETE: chỉ khi thật sự có dòng cần xóa, trigger bị tắt TRONG CÙNG transaction và bật lại trước COMMIT
(ALTER TABLE ... TRIGGER có tính giao dịch: lỗi/rollback thì trigger giữ nguyên). Sau COMMIT, mở kết nối mới kiểm `tgenabled` của mọi trigger và in ra; khác 'O' thì thoát mã 1."""
import _bootstrap  # noqa: F401
import os
import sys
from urllib.parse import urlparse

from sqlalchemy import create_engine, text

LOCAL_HOSTS = {"127.0.0.1", "localhost"}
U = "(SELECT id FROM users WHERE email LIKE 'itest-%')"
TEST_SHOPS = "shop_id BETWEEN 990001 AND 990009"
# Chỉ xóa product test KHÔNG còn được tham chiếu bởi dữ liệu không phải itest-% (link của user khác, bài viết không phải itest-%): những product đó bị BỎ QUA và được báo số.
PROD = (f"(SELECT p.id FROM products p WHERE p.{TEST_SHOPS} AND NOT EXISTS (SELECT 1 FROM links l WHERE l.product_id = p.id AND l.user_id NOT IN {U})"
        " AND NOT EXISTS (SELECT 1 FROM posts s WHERE s.product_id = p.id AND s.post_key NOT LIKE 'itest-%'))")
POSTS = f"(SELECT id FROM posts WHERE post_key LIKE 'itest-%' OR product_id IN {PROD})"
ORD = f"(SELECT id FROM shopee_orders WHERE user_id IN {U} OR order_sn LIKE 'ITEST-%' OR post_id IN {POSTS})"
LINKS = f"(SELECT id FROM links WHERE user_id IN {U} OR product_id IN {PROD})"
# (nhãn, "delete"|"update", bảng, điều kiện, SET cho update, trigger cần tắt)
STEPS = [
    ("UPDATE withdrawals.approved_by/paid_by → NULL (dòng của người khác)", "update", "withdrawals", f"user_id NOT IN {U} AND (approved_by IN {U} OR paid_by IN {U})", "approved_by = CASE WHEN approved_by IN %U% THEN NULL ELSE approved_by END, paid_by = CASE WHEN paid_by IN %U% THEN NULL ELSE paid_by END", None),
    ("UPDATE fraud_flags.resolved_by → NULL (dòng của người khác)", "update", "fraud_flags", f"user_id NOT IN {U} AND resolved_by IN {U}", "resolved_by = NULL", None),
    ("UPDATE orphan_orders.assigned_* → NULL", "update", "orphan_orders", f"(assigned_to_user IN {U} OR assigned_by IN {U}) AND order_id NOT IN {ORD}", "assigned_to_user = CASE WHEN assigned_to_user IN %U% THEN NULL ELSE assigned_to_user END, assigned_by = CASE WHEN assigned_by IN %U% THEN NULL ELSE assigned_by END", None),
    ("UPDATE shopee_sessions.updated_by → NULL", "update", "shopee_sessions", f"updated_by IN {U}", "updated_by = NULL", None),
    ("orphan_orders (của đơn test)", "delete", "orphan_orders", f"order_id IN {ORD}", None, None),
    ("shopee_order_items", "delete", "shopee_order_items", f"order_id IN {ORD}", None, None),
    ("wallet_entries  [chỉ-thêm: cần tắt trigger]", "delete", "wallet_entries", f"user_id IN {U} OR order_id IN {ORD}", None, "wallet_entries_no_change"),
    ("shopee_orders (ITEST-% + của user test)", "delete", "shopee_orders", f"id IN {ORD}", None, None),
    ("clicks (sau đơn: shopee_orders.click_id trỏ vào clicks)", "delete", "clicks", f"link_id IN {LINKS}", None, None),
    ("links", "delete", "links", f"id IN {LINKS}", None, None),
    ("posts (itest-% / sản phẩm test)", "delete", "posts", f"id IN {POSTS}", None, None),
    ("products (shop 990001..990009)", "delete", "products", f"id IN {PROD}", None, None),
    ("claims", "delete", "claims", f"user_id IN {U}", None, None),
    ("fraud_flags", "delete", "fraud_flags", f"user_id IN {U}", None, None),
    ("withdrawals", "delete", "withdrawals", f"user_id IN {U}", None, None),
    ("bank_accounts", "delete", "bank_accounts", f"user_id IN {U}", None, None),
    ("wallets", "delete", "wallets", f"user_id IN {U}", None, None),
    ("user_mfa", "delete", "user_mfa", f"user_id IN {U}", None, None),
    ("mfa_recovery_codes", "delete", "mfa_recovery_codes", f"user_id IN {U}", None, None),
    ("email_tokens", "delete", "email_tokens", f"user_id IN {U}", None, None),
    ("refresh_tokens", "delete", "refresh_tokens", f"user_id IN {U}", None, None),
    ("audit_logs  [chỉ-thêm: cần tắt trigger]", "delete", "audit_logs", f"actor_id IN {U} OR (target_type = 'user' AND target_id IN (SELECT id::text FROM users WHERE email LIKE 'itest-%'))", None, "audit_logs_no_change"),
    ("users", "delete", "users", "email LIKE 'itest-%'", None, None),
]
TRIGGERS = ["wallet_entries_no_change", "wallet_entries_no_truncate", "audit_logs_no_change", "audit_logs_no_truncate", "bank_accounts_no_edit"]


def sql_for(kind: str, table: str, cond: str, sets: str | None) -> str:
    if kind == "update":
        return f"UPDATE {table} SET {(sets or '').replace('%U%', U)} WHERE {cond}"
    return f"DELETE FROM {table} WHERE {cond}"


def count(conn, table: str, cond: str) -> int:
    return conn.execute(text(f"SELECT count(*) FROM {table} WHERE {cond}")).scalar_one()


def main(argv: list[str]) -> int:
    url = os.environ.get("DATABASE_URL", "")
    if os.environ.get("ALLOW_TEST_CLEAN") != "1":
        print("Từ chối: đặt ALLOW_TEST_CLEAN=1"); return 1
    if not url or urlparse(url.replace("+psycopg", "")).hostname not in LOCAL_HOSTS:
        print("Từ chối: DATABASE_URL phải trỏ vào 127.0.0.1/localhost"); return 1
    apply = "--apply" in argv
    eng = create_engine(url)
    with eng.connect() as c:
        itest = c.execute(text("SELECT count(*) FROM users WHERE email LIKE 'itest-%'")).scalar_one()
        review = c.execute(text("SELECT count(*) FROM users WHERE email LIKE 'review-%'")).scalar_one()
    print(f"DB: {urlparse(url.replace('+psycopg', '')).path.lstrip('/')}  chế độ: {'XÓA THẬT' if apply else 'CHẠY KHÔ (chỉ đếm)'}")
    print(f"Người dùng itest-% (sẽ xóa): {itest} | review-% (KHÔNG đụng): {review}")
    print(f"{'bước':<62}{'số dòng':>9}")
    total, need = 0, set()
    with eng.connect() as c:
        c.execute(text("SET TRANSACTION READ ONLY"))
        counts = []
        for label, kind, table, cond, sets, trig in STEPS:
            n = count(c, table, cond); counts.append(n); total += n
            if n and trig: need.add(trig)
            print(f"{label:<62}{n:>9}")
        c.rollback()
        blockers = {k: c.execute(text(q)).scalar_one() for k, q in {
            "links của người KHÔNG phải itest trỏ vào sản phẩm test": f"SELECT count(*) FROM links WHERE product_id IN {PROD} AND user_id NOT IN {U}",
            "đơn bị xóa nhưng thuộc người không phải itest và không phải ITEST-%": f"SELECT count(*) FROM shopee_orders WHERE id IN {ORD} AND user_id IS NOT NULL AND user_id NOT IN {U} AND order_sn NOT LIKE 'ITEST-%'",
            "đơn KHÔNG bị xóa nhưng trỏ vào click sắp xóa": f"SELECT count(*) FROM shopee_orders WHERE id NOT IN {ORD} AND click_id IN (SELECT id FROM clicks WHERE link_id IN {LINKS})",
            "wallet_entries của người không phải itest trên đơn bị xóa": f"SELECT count(*) FROM wallet_entries WHERE order_id IN {ORD} AND user_id NOT IN {U}"}.items()}
    with eng.connect() as c:
        skipped = c.execute(text(f"SELECT count(*) FROM products WHERE {TEST_SHOPS} AND id NOT IN {PROD}")).scalar_one()
    print(f"Product test BỎ QUA (còn được dữ liệu không phải itest-% tham chiếu): {skipped}")
    print(f"Tổng dòng bị đụng: {total}; trigger phải tắt tạm (trong transaction): {sorted(need) or 'không'}")
    print("Chặn (phải = 0 mới --apply):", blockers)
    if any(blockers.values()):
        print("DỪNG: có dòng của người khác dính vào dữ liệu test."); return 1
    if not apply:
        print("Chạy khô xong: chưa thay đổi gì. Thêm --apply để xóa thật."); return 0
    with eng.begin() as c:                                   # MỘT transaction: lỗi ở đâu cũng hoàn tác hết, kể cả trạng thái trigger
        c.execute(text("SET LOCAL lock_timeout = '5s'"))
        for trig in sorted(need):
            c.execute(text(f"ALTER TABLE {'wallet_entries' if trig.startswith('wallet') else 'audit_logs'} DISABLE TRIGGER {trig}"))
        for (label, kind, table, cond, sets, trig), n in zip(STEPS, counts):
            if n:
                got = c.execute(text(sql_for(kind, table, cond, sets))).rowcount
                print(f"  {'cập nhật' if kind == 'update' else 'xóa'} {table}: {got}")
        for trig in sorted(need):
            c.execute(text(f"ALTER TABLE {'wallet_entries' if trig.startswith('wallet') else 'audit_logs'} ENABLE TRIGGER {trig}"))
    bad = False
    with eng.connect() as c:                                 # kết nối MỚI sau COMMIT
        print("tgenabled sau COMMIT (O = bật):")
        for name, state in c.execute(text("SELECT tgname, tgenabled FROM pg_trigger WHERE NOT tgisinternal AND tgname = ANY(:n) ORDER BY 1"), {"n": TRIGGERS}):
            print(f"  {name:<30}{state}"); bad |= state != "O"
        left = c.execute(text("SELECT count(*) FROM users WHERE email LIKE 'itest-%'")).scalar_one()
        kept = c.execute(text("SELECT count(*) FROM users WHERE email LIKE 'review-%'")).scalar_one()
        print(f"Còn lại: users itest-% = {left} (phải 0), review-% = {kept} (giữ nguyên)")
    return 1 if bad or left else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

"""scripts/clean_test_residue.py: chạy khô không đổi gì; --apply xóa đúng dòng của itest-% (kể cả bảng chỉ-thêm), GIỮ review-% và người khác,
và trigger chỉ-thêm BẬT lại sau COMMIT. Chạy trên DB riêng cashback_test."""
import os
import subprocess
import sys
import uuid
from pathlib import Path

import pytest
from sqlalchemy import create_engine, text

from tests.integration.pg import DB_URL, pg_available

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "clean_test_residue.py"
pytestmark = pytest.mark.skipif(not pg_available(), reason="không có Postgres (make test)")


def run(*args, allow="1"):
    return subprocess.run([sys.executable, str(SCRIPT), *args], capture_output=True, text=True, env={**os.environ, "DATABASE_URL": DB_URL, "ALLOW_TEST_CLEAN": allow})


@pytest.fixture
def seeded():
    tag = uuid.uuid4().hex[:8]
    eng = create_engine(DB_URL)
    with eng.begin() as c:
        bad = c.execute(text("INSERT INTO users(email,password_hash,role,status) VALUES(:e,'x','member','active') RETURNING id"), {"e": f"itest-clean-{tag}@example.test"}).scalar_one()
        keep = c.execute(text("INSERT INTO users(email,password_hash,role,status) VALUES(:e,'x','member','active') RETURNING id"), {"e": f"review-keep-{tag}@example.test"}).scalar_one()
        for u in (bad, keep):
            c.execute(text("INSERT INTO wallets(user_id) VALUES(:u)"), {"u": u})
            c.execute(text("INSERT INTO wallet_entries(user_id,kind,state,amount_vnd,idem_key) VALUES(:u,'accrual','pending',5,:k)"), {"u": u, "k": f"clean-{u}"})
            c.execute(text("INSERT INTO audit_logs(actor_id,action,actor_role) VALUES(:u,'t.clean','system')"), {"u": u})
    yield bad, keep
    with eng.begin() as c:   # dọn người "giữ lại" của chính test này (DB riêng cashback_test)
        c.execute(text("ALTER TABLE wallet_entries DISABLE TRIGGER wallet_entries_no_change"))
        c.execute(text("ALTER TABLE audit_logs DISABLE TRIGGER audit_logs_no_change"))
        c.execute(text("DELETE FROM wallet_entries WHERE user_id=:u"), {"u": keep})
        c.execute(text("DELETE FROM audit_logs WHERE actor_id=:u"), {"u": keep})
        c.execute(text("ALTER TABLE wallet_entries ENABLE TRIGGER wallet_entries_no_change"))
        c.execute(text("ALTER TABLE audit_logs ENABLE TRIGGER audit_logs_no_change"))
        c.execute(text("DELETE FROM wallets WHERE user_id=:u"), {"u": keep})
        c.execute(text("DELETE FROM users WHERE id=:u"), {"u": keep})
    eng.dispose()


def n(sql, **p):
    with create_engine(DB_URL).connect() as c:
        return c.execute(text(sql), p).scalar_one()


def test_guard_refuses_without_allow_flag():
    assert run(allow="0").returncode == 1


def test_dry_run_changes_nothing_apply_removes_only_test_users_and_triggers_stay_on(seeded):
    bad, keep = seeded
    r = run()
    assert r.returncode == 0 and "CHẠY KHÔ" in r.stdout
    assert n("SELECT count(*) FROM users WHERE id=:u", u=bad) == 1 and n("SELECT count(*) FROM wallet_entries WHERE user_id=:u", u=bad) == 1
    r = run("--apply")
    assert r.returncode == 0, r.stdout + r.stderr
    assert n("SELECT count(*) FROM users WHERE id=:u", u=bad) == 0
    assert n("SELECT count(*) FROM wallet_entries WHERE user_id=:u", u=bad) == 0 and n("SELECT count(*) FROM audit_logs WHERE actor_id=:u", u=bad) == 0
    assert n("SELECT count(*) FROM users WHERE id=:u", u=keep) == 1 and n("SELECT count(*) FROM wallet_entries WHERE user_id=:u", u=keep) == 1   # người khác nguyên vẹn
    assert n("SELECT count(*) FROM pg_trigger WHERE tgname IN ('wallet_entries_no_change','audit_logs_no_change') AND tgenabled='O'") == 2


# --- thứ tự xóa theo khoá ngoại và hoàn tác (sự cố thật: shopee_orders.click_id → clicks làm --apply đầu tiên vỡ) ---
@pytest.fixture
def world():
    """itest: user + link trên product test + click + đơn ITEST-% trỏ vào click đó. Giữ: user khác có link trên product test khác (phải được BỎ QUA)."""
    tag = uuid.uuid4().hex[:8]
    item = int(tag, 16) % 900_000_000 + 1
    eng = create_engine(DB_URL)
    ids = {}
    with eng.begin() as c:
        def user(prefix):
            return c.execute(text("INSERT INTO users(email,password_hash,role,status) VALUES(:e,'x','member','active') RETURNING id"), {"e": f"{prefix}-{tag}@example.test"}).scalar_one()
        def product(i):
            return c.execute(text("INSERT INTO products(shop_id,item_id) VALUES(990001,:i) RETURNING id"), {"i": i}).scalar_one()
        ids["u"], ids["keep_u"] = user("itest-co"), user("smoke-co")
        ids["p"], ids["keep_p"] = product(item), product(item + 1_000_000_000)
        ids["l"] = c.execute(text("INSERT INTO links(user_id,product_id,code) VALUES(:u,:p,:c) RETURNING id"), {"u": ids["u"], "p": ids["p"], "c": "co" + tag}).scalar_one()
        ids["keep_l"] = c.execute(text("INSERT INTO links(user_id,product_id,code) VALUES(:u,:p,:c) RETURNING id"), {"u": ids["keep_u"], "p": ids["keep_p"], "c": "ko" + tag}).scalar_one()
        ids["click"] = c.execute(text("INSERT INTO clicks(link_id,sub_id) VALUES(:l,'1u-1-1-abc-') RETURNING id"), {"l": ids["l"]}).scalar_one()
        ids["order"] = c.execute(text("INSERT INTO shopee_orders(order_sn,status,source_type,user_id,click_id,commission_micro) VALUES(:s,'PENDING','user',:u,:k,0) RETURNING id"),
                                 {"s": f"ITEST-CO-{tag}", "u": ids["u"], "k": ids["click"]}).scalar_one()
    yield ids
    with eng.begin() as c:
        c.execute(text("DROP TRIGGER IF EXISTS zz_fail_wallet_delete ON wallets"))
        c.execute(text("DROP FUNCTION IF EXISTS zz_fail_wallet_delete()"))
    run("--apply")      # dọn phần itest còn lại (nếu test đỏ giữa chừng)
    with eng.begin() as c:
        c.execute(text("DELETE FROM links WHERE id=:l"), {"l": ids["keep_l"]})
        c.execute(text("DELETE FROM products WHERE id=:p"), {"p": ids["keep_p"]})
        c.execute(text("DELETE FROM users WHERE id=:u"), {"u": ids["keep_u"]})
    eng.dispose()


def exists(table, id_):
    return n(f"SELECT count(*) FROM {table} WHERE id=:i", i=id_)


def test_apply_deletes_order_before_click_and_skips_products_still_used_by_others(world):
    r = run("--apply")
    assert r.returncode == 0, r.stdout + r.stderr
    assert [exists("shopee_orders", world["order"]), exists("clicks", world["click"]), exists("links", world["l"]), exists("products", world["p"]), exists("users", world["u"])] == [0] * 5
    assert [exists("links", world["keep_l"]), exists("products", world["keep_p"]), exists("users", world["keep_u"])] == [1] * 3   # dữ liệu ngoài itest-% nguyên vẹn
    assert "BỎ QUA" in r.stdout


def test_failure_in_the_middle_rolls_back_everything_including_trigger_state(world):
    eng = create_engine(DB_URL)
    with eng.begin() as c:   # sự cố giả lập ở bước `wallets`, SAU khi clicks/đơn đã xóa và trigger chỉ-thêm đã tắt
        c.execute(text("INSERT INTO wallets(user_id) VALUES(:u) ON CONFLICT DO NOTHING"), {"u": world["u"]})
        c.execute(text("INSERT INTO audit_logs(actor_id,action,actor_role) VALUES(:u,'t.rb','system')"), {"u": world["u"]})   # buộc phải tắt trigger audit_logs
        c.execute(text("CREATE FUNCTION zz_fail_wallet_delete() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'sự cố giả lập'; END $$"))
        c.execute(text("CREATE TRIGGER zz_fail_wallet_delete BEFORE DELETE ON wallets FOR EACH ROW EXECUTE FUNCTION zz_fail_wallet_delete()"))
    eng.dispose()
    r = run("--apply")
    assert r.returncode != 0
    assert [exists("shopee_orders", world["order"]), exists("clicks", world["click"]), exists("links", world["l"]), exists("users", world["u"])] == [1] * 4   # không mất dòng nào
    assert n("SELECT count(*) FROM audit_logs WHERE actor_id=:u", u=world["u"]) == 1
    assert n("SELECT count(*) FROM pg_trigger WHERE tgname IN ('wallet_entries_no_change','audit_logs_no_change') AND tgenabled='O'") == 2   # trigger không bị bỏ tắt


def test_blocker_stops_before_any_change_when_someone_elses_order_points_at_a_doomed_click(world):
    with create_engine(DB_URL).begin() as c:
        k = c.execute(text("INSERT INTO shopee_orders(order_sn,status,source_type,user_id,click_id,commission_micro) VALUES(:s,'PENDING','user',:u,:k,0) RETURNING id"),
                      {"s": f"REAL-{uuid.uuid4().hex[:8]}", "u": world["keep_u"], "k": world["click"]}).scalar_one()
    try:
        r = run("--apply")
        assert r.returncode == 1 and "DỪNG" in r.stdout
        assert [exists("clicks", world["click"]), exists("users", world["u"]), exists("shopee_orders", world["order"])] == [1] * 3
    finally:
        with create_engine(DB_URL).begin() as c:
            c.execute(text("DELETE FROM shopee_orders WHERE id=:i"), {"i": k})

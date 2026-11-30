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

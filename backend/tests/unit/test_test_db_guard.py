"""Test không bao giờ chạy trên DB dev `cashback`: pg.py/conftest dừng ngay, scripts/test.sh từ chối trước khi chạm Docker."""
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DEV = "postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/cashback"


def test_pytest_exits_immediately_when_database_url_is_the_dev_db():
    r = subprocess.run([sys.executable, "-m", "pytest", "--collect-only", "-q", "tests/unit"], cwd=ROOT / "backend", capture_output=True, text=True, env={**os.environ, "DATABASE_URL": DEV})
    assert r.returncode == 2 and "DB dev" in (r.stdout + r.stderr)


def test_test_script_refuses_dev_db_and_missing_allow_flag():
    script = str(ROOT / "scripts" / "test.sh")
    no_flag = subprocess.run(["bash", script], cwd=ROOT, capture_output=True, text=True, env={k: v for k, v in os.environ.items() if k != "ALLOW_TEST_DB"})
    assert no_flag.returncode == 1 and "ALLOW_TEST_DB" in no_flag.stdout
    dev = subprocess.run(["bash", script], cwd=ROOT, capture_output=True, text=True, env={**os.environ, "ALLOW_TEST_DB": "1", "DATABASE_URL": DEV})
    assert dev.returncode == 2 and "DB dev" in dev.stdout

"""Kết nối Postgres cho integration test. DB dev: `make db-up` (docker compose, cổng 5433)."""
import os

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

# Không còn URL mặc định: test chỉ dùng DB do scripts/test.sh tạo (cashback_test). Không đặt DATABASE_URL = integration tự skip.
DB_URL = os.environ.get("DATABASE_URL") or ""
if DB_URL and make_url(DB_URL).database == "cashback":
    pytest.exit("DATABASE_URL trỏ vào DB dev 'cashback': test không bao giờ chạy trên DB này (dùng make test / make test-db).", returncode=2)


def pg_available() -> bool:
    if not DB_URL:
        return False
    try:
        with create_engine(DB_URL, connect_args={"connect_timeout": 2}).connect() as c:
            c.execute(text("SELECT 1 FROM users LIMIT 1"))   # đã migrate chưa
        return True
    except Exception:  # noqa: BLE001 - mọi lỗi kết nối/thiếu bảng đều nghĩa là "bỏ qua"
        return False

"""Chốt chặn của seed_ui_review.clean: sai host hoặc thiếu ALLOW_REVIEW_CLEAN thì thoát lỗi TRƯỚC khi chạm DB."""
import importlib.util
import sys
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "seed_ui_review.py"


@pytest.fixture()
def guard(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://u:p@127.0.0.1:5433/db")
    monkeypatch.syspath_prepend(str(SCRIPT.parent))
    spec = importlib.util.spec_from_file_location("seed_ui_review_under_test", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = mod
    spec.loader.exec_module(mod)
    return mod.require_local_and_opt_in


@pytest.mark.parametrize("url", ["postgresql://u:p@127.0.0.1.prod.example/db", "postgresql://u:p@localhost.example.com/db",
                                 "postgresql://u:p@db.internal/x?host=127.0.0.1", ""])
def test_rejects_non_local_even_with_opt_in(guard, monkeypatch, url):
    monkeypatch.setenv("ALLOW_REVIEW_CLEAN", "1")
    with pytest.raises(SystemExit):
        guard(url)


def test_requires_opt_in_even_for_localhost(guard, monkeypatch):
    monkeypatch.delenv("ALLOW_REVIEW_CLEAN", raising=False)
    with pytest.raises(SystemExit):
        guard("postgresql+psycopg://u:p@127.0.0.1:5433/db")


def test_allows_localhost_with_opt_in(guard, monkeypatch):
    monkeypatch.setenv("ALLOW_REVIEW_CLEAN", "1")
    guard("postgresql+psycopg://u:p@localhost:5433/db")
    guard("postgresql+psycopg://u:p@127.0.0.1:5433/db")

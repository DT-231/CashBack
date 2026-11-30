"""rekey_encrypted: chuyển bản mã sang khóa mới, chạy khô không đổi gì, khóa cũ sai thì không đổi dòng nào."""
import base64
import importlib.util
import os
import pathlib
import sys

import pytest
from sqlalchemy import create_engine, text

from app.core.crypto import BankCipher, CryptoError, MfaCipher
from tests.integration.pg import DB_URL, pg_available

pytestmark = pytest.mark.skipif(not pg_available(), reason="cần Postgres đã migrate")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "scripts"))   # để script tìm thấy _bootstrap
_spec = importlib.util.spec_from_file_location("rekey_encrypted", pathlib.Path(__file__).resolve().parents[2] / "scripts" / "rekey_encrypted.py")
rk = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(rk)
k = lambda: base64.b64encode(os.urandom(32)).decode()  # noqa: E731


@pytest.fixture
def data():
    eng = create_engine(DB_URL)
    old, new = k(), k()
    with eng.begin() as c:
        uid = c.execute(text("INSERT INTO users(email,password_hash,role) VALUES('itest-rekey@example.test','x','member') RETURNING id")).scalar()
        kid, enc = BankCipher(rk._settings(old, "k1")).encrypt("0000111122223333", uid)
        c.execute(text("INSERT INTO bank_accounts(user_id,bank_code,account_no_enc,account_name,key_id,last4) VALUES(:u,'VCB',:e,'A',:k,'3333')"), {"u": uid, "e": enc, "k": kid})
        kid, enc = MfaCipher(rk._settings(old, "k1")).encrypt("JBSWY3DPEHPK3PXP", uid)
        c.execute(text("INSERT INTO user_mfa(user_id,secret_enc,key_id,enabled_at) VALUES(:u,:e,:k,now())"), {"u": uid, "e": enc, "k": kid})
    yield eng, uid, old, new
    with eng.begin() as c:
        c.execute(text("DELETE FROM user_mfa WHERE user_id=:u"), {"u": uid}); c.execute(text("DELETE FROM bank_accounts WHERE user_id=:u"), {"u": uid})
        c.execute(text("DELETE FROM users WHERE id=:u"), {"u": uid})
    eng.dispose()


def _row(eng, uid):
    with eng.connect() as c:
        return c.execute(text("SELECT account_no_enc, key_id FROM bank_accounts WHERE user_id=:u"), {"u": uid}).one()


def test_rekey_moves_rows_to_new_key_and_old_key_no_longer_decrypts(data):
    eng, uid, old, new = data
    with eng.begin() as c:
        done = rk.rekey(c, old, "k1", new, "k2")
    assert done["bank_accounts"] >= 1 and done["user_mfa"] >= 1
    enc, key_id = _row(eng, uid)
    assert key_id == "k2"
    assert BankCipher(rk._settings(new, "k2")).decrypt("k2", enc, uid) == "0000111122223333"
    with pytest.raises(CryptoError):
        BankCipher(rk._settings(old, "k1")).decrypt("k2", enc, uid)       # khóa cũ không giải mã được bản mới
    with eng.connect() as c:
        mfa = c.execute(text("SELECT secret_enc, key_id FROM user_mfa WHERE user_id=:u"), {"u": uid}).one()
    assert MfaCipher(rk._settings(new, "k2")).decrypt(mfa.key_id, mfa.secret_enc, uid) == "JBSWY3DPEHPK3PXP"


def test_dry_run_rollback_leaves_rows_unchanged(data):
    eng, uid, old, new = data
    before = _row(eng, uid)
    conn = eng.connect(); tx = conn.begin(); rk.rekey(conn, old, "k1", new, "k2"); tx.rollback(); conn.close()
    assert _row(eng, uid) == before


def test_wrong_old_key_aborts_without_changing_any_row(data):
    eng, uid, old, new = data
    before = _row(eng, uid)
    with pytest.raises(CryptoError), eng.begin() as c:
        rk.rekey(c, k(), "k1", new, "k2")                                  # khóa cũ sai: giải mã lỗi, transaction hoàn tác
    assert _row(eng, uid) == before


def test_same_key_or_same_id_is_refused(data):
    eng, uid, old, new = data
    with pytest.raises(SystemExit), eng.begin() as c:
        rk.rekey(c, old, "k1", old, "k2")
    with pytest.raises(SystemExit), eng.begin() as c:
        rk.rekey(c, old, "k1", new, "k1")

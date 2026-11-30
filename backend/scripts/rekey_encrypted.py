"""Mã hóa lại dữ liệu đang mã hóa bằng BANK_ENC_KEY (số tài khoản ngân hàng, bí mật TOTP, cookie Shopee) sang khóa MỚI.

  OLD_BANK_ENC_KEY=... NEW_BANK_ENC_KEY=... [OLD_BANK_ENC_KEY_ID=k1] [NEW_BANK_ENC_KEY_ID=k2] \\
  ALLOW_REKEY=1 DATABASE_URL=... python backend/scripts/rekey_encrypted.py [--apply]

Mặc định chạy khô: giải mã bằng khóa cũ, mã hóa lại bằng khóa mới, kiểm tra giải mã lại, rồi HOÀN TÁC; chỉ in SỐ LƯỢNG.
`--apply` ghi thật, MỘT transaction cho cả ba bảng (lỗi ở bất kỳ dòng nào thì không đổi dòng nào). Không bao giờ in khóa hay dữ liệu.
Guard: DB phải ở 127.0.0.1/localhost và đặt ALLOW_REKEY=1. Sau khi xong, đặt BANK_ENC_KEY=<khóa mới>, BANK_ENC_KEY_ID=<id mới> trong .env."""
import _bootstrap  # noqa: F401
import os
import sys
from types import SimpleNamespace
from urllib.parse import urlparse

from sqlalchemy import create_engine, text

from app.core.crypto import BankCipher, MfaCipher, ShopeeCookieCipher

LOCAL_HOSTS = {"127.0.0.1", "localhost"}
# (bảng, cột bản mã, cột chủ sở hữu hoặc None = chủ cố định 1, lớp mã hóa, cột khóa chính)
TABLES = [("bank_accounts", "account_no_enc", "user_id", BankCipher, "id"), ("user_mfa", "secret_enc", "user_id", MfaCipher, "user_id"),
          ("shopee_sessions", "cookie_enc", None, ShopeeCookieCipher, "id")]


def _settings(key: str, key_id: str):
    secret = lambda v: SimpleNamespace(get_secret_value=lambda: v)  # noqa: E731 - đủ giống SecretStr cho keyring()
    return SimpleNamespace(bank_enc_key_id=key_id, bank_enc_key=secret(key), bank_enc_old_keys=secret(""))


def rekey(conn, old_key: str, old_id: str, new_key: str, new_id: str) -> dict[str, int]:
    """Mã hóa lại trong transaction của `conn` (người gọi commit/rollback). Trả số dòng đã chuyển theo bảng."""
    if old_id == new_id:
        raise SystemExit("key_id mới phải khác key_id cũ")
    if old_key == new_key:
        raise SystemExit("khóa mới phải khác khóa cũ")
    done: dict[str, int] = {}
    for table, col, owner, cls, pk in TABLES:
        old, new = cls(_settings(old_key, old_id)), cls(_settings(new_key, new_id))
        sel = f"SELECT {pk} AS pk, {col} AS enc, key_id" + (f", {owner} AS owner" if owner else "") + f" FROM {table} WHERE key_id = :k FOR UPDATE"
        rows = conn.execute(text(sel), {"k": old_id}).mappings().all()
        for r in rows:
            owner_id = r["owner"] if owner else 1
            plain = old.decrypt(r["key_id"], r["enc"], owner_id)
            kid, token = new.encrypt(plain, owner_id)
            if new.decrypt(kid, token, owner_id) != plain:        # kiểm tra vòng khứ hồi trước khi ghi
                raise SystemExit(f"{table}: kiểm tra giải mã lại thất bại")
            conn.execute(text(f"UPDATE {table} SET {col} = :t, key_id = :k WHERE {pk} = :i"), {"t": token, "k": kid, "i": r["pk"]})
        done[table] = len(rows)
    return done


def main(argv: list[str]) -> None:
    url = os.environ.get("DATABASE_URL", "")
    if urlparse(url).hostname not in LOCAL_HOSTS:
        raise SystemExit("rekey chỉ chạy với DB cục bộ (host 127.0.0.1 hoặc localhost)")
    if os.environ.get("ALLOW_REKEY") != "1":
        raise SystemExit("đặt ALLOW_REKEY=1 để xác nhận")
    old, new = os.environ.get("OLD_BANK_ENC_KEY", ""), os.environ.get("NEW_BANK_ENC_KEY", "")
    if not old or not new:
        raise SystemExit("thiếu OLD_BANK_ENC_KEY / NEW_BANK_ENC_KEY")
    apply = "--apply" in argv
    eng = create_engine(url)
    conn = eng.connect()
    tx = conn.begin()
    try:
        done = rekey(conn, old, os.environ.get("OLD_BANK_ENC_KEY_ID", "k1"), new, os.environ.get("NEW_BANK_ENC_KEY_ID", "k2"))
        tx.commit() if apply else tx.rollback()
    except BaseException:
        tx.rollback()
        raise
    finally:
        conn.close()
    print(("ĐÃ GHI" if apply else "CHẠY KHÔ (đã hoàn tác)"), "số dòng:", done)


if __name__ == "__main__":
    main(sys.argv[1:])

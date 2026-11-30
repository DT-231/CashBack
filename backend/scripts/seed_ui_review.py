"""Dữ liệu CHỈ để nghiệm thu giao diện (ảnh chụp). Mọi dòng mang dấu: email `review-*@example.test`,
order_sn `REVIEW-*`, shop_id 9999001. `clean` chỉ xóa đúng các dòng đó.

  SEED_PASSWORD=... DATABASE_URL=... BANK_ENC_KEY=... python backend/scripts/seed_ui_review.py seed|clean

Hạn chế đã biết: sổ cái `wallet_entries` và `audit_logs` là chỉ-thêm (trigger chặn sửa/xóa) nên script KHÔNG tạo dòng sổ cái;
số dư ví được đặt thẳng để hiển thị, nên trang Sức khỏe có thể báo lệch sổ cái cho ví review (chỉ trong lúc nghiệm thu, chạy `clean` sau đó).
Admin có TOTP GIẢ cố định (REVIEW_TOTP_SECRET bên dưới), không dùng được ở nơi khác; mã khôi phục không được tạo."""
import _bootstrap  # noqa: F401
import json
import os
import sys

from argon2 import PasswordHasher
from sqlalchemy import create_engine, text

from app.core.config import load_settings
from app.core.crypto import BankCipher, MfaCipher

REVIEW_TOTP_SECRET = "JBSWY3DPEHPK3PXP"  # chuỗi demo nổi tiếng, không phải bí mật thật
EMAILS = {"member2": "review-member2@example.test", "admin": "review-admin@example.test", "member": "review-member@example.test", "locked": "review-locked@example.test"}
SHOP = 9999001
LIKE = "review-%@example.test"

s = load_settings()
if not s.database_url:
    raise SystemExit("Thiếu DATABASE_URL")
engine = create_engine(s.database_url)


def uid(c, email):
    return c.execute(text("SELECT id FROM users WHERE email=:e"), {"e": email}).scalar()


def seed():
    pw = os.environ.get("SEED_PASSWORD")
    if not pw:
        raise SystemExit("Thiếu SEED_PASSWORD")
    h = PasswordHasher().hash(pw)
    with engine.begin() as c:
        ids = {}
        for k, email in EMAILS.items():
            role = "admin" if k == "admin" else "member"
            status = "locked" if k == "locked" else "active"
            ids[k] = c.execute(text("INSERT INTO users(email,password_hash,role,status) VALUES(:e,:p,:r,:s) "
                "ON CONFLICT(email) DO UPDATE SET status=EXCLUDED.status RETURNING id"), {"e": email, "p": h, "r": role, "s": status}).scalar()
            c.execute(text("INSERT INTO wallets(user_id) VALUES(:i) ON CONFLICT DO NOTHING"), {"i": ids[k]})
        kid, tok = MfaCipher(s).encrypt(REVIEW_TOTP_SECRET, ids["admin"])
        c.execute(text("INSERT INTO user_mfa(user_id,secret_enc,key_id,enabled_at) VALUES(:u,:t,:k,now()) ON CONFLICT(user_id) DO NOTHING"),
                  {"u": ids["admin"], "t": tok, "k": kid})
        c.execute(text("UPDATE wallets SET pending_vnd=186400, available_vnd=1250000, held_vnd=300000 WHERE user_id=:u"), {"u": ids["member"]})
        for n, code in enumerate(("rvw001", "rvw002", "rvw003"), 1):
            pid = c.execute(text("INSERT INTO products(shop_id,item_id,name) VALUES(:s,:i,:n) RETURNING id"), {"s": SHOP, "i": n, "n": f"Sản phẩm minh họa {n}"}).scalar()
            lid = c.execute(text("INSERT INTO links(user_id,product_id,code) VALUES(:u,:p,:c) RETURNING id"), {"u": ids["member"], "p": pid, "c": code}).scalar()
            for _ in range(3):
                c.execute(text("INSERT INTO clicks(link_id,sub_id) VALUES(:l,'review')"), {"l": lid})
        orders = [("REVIEW-1", "PENDING", ids["member"], "user"), ("REVIEW-2", "COMPLETED", ids["member"], "user"),
                  ("REVIEW-3", "CANCELLED", ids["member"], "user"), ("REVIEW-4", "RETURNED", ids["member"], "user"),
                  ("REVIEW-5", "PENDING", None, "unknown")]
        for sn, st, u, src in orders:
            oid = c.execute(text("INSERT INTO shopee_orders(order_sn,raw_status,status,source_type,user_id,commission_micro,purchase_time) "
                "VALUES(:sn,:st,:st,:src,:u,12000000,now() - interval '3 days') ON CONFLICT(order_sn) DO UPDATE SET status=EXCLUDED.status RETURNING id"),
                {"sn": sn, "st": st, "src": src, "u": u}).scalar()
            if u is None:
                c.execute(text("INSERT INTO orphan_orders(order_id,reason) VALUES(:o,'no_subid') ON CONFLICT DO NOTHING"), {"o": oid})
        kid, enc = BankCipher(s).encrypt("0000000000001234", ids["member"])  # số giả
        bank = c.execute(text("INSERT INTO bank_accounts(user_id,bank_code,account_no_enc,account_name,key_id,last4) "
            "VALUES(:u,'VCB',:e,'NGUYEN VAN MAU',:k,'1234') RETURNING id"), {"u": ids["member"], "e": enc, "k": kid}).scalar()
        kid2, enc2 = BankCipher(s).encrypt("0000000000005678", ids["member2"])
        bank2 = c.execute(text("INSERT INTO bank_accounts(user_id,bank_code,account_no_enc,account_name,key_id,last4) "
            "VALUES(:u,'TCB',:e,'TRAN THI MAU',:k,'5678') RETURNING id"), {"u": ids["member2"], "e": enc2, "k": kid2}).scalar()
        # chỉ một yêu cầu "mở" (requested/approved/processing) cho mỗi user (ràng buộc withdrawals_one_open)
        for i, (who, st, amt) in enumerate([("member", "requested", 200000), ("member2", "approved", 300000), ("member", "rejected", 150000), ("member", "paid", 500000), ("member", "failed", 120000)]):
            ref = "REVIEWREF" if st == "paid" else None
            c.execute(text("INSERT INTO withdrawals(user_id,amount_vnd,status,bank_account_id,idem_key,provider_ref) VALUES(:u,:a,:s,:b,:i,:r)"),
                      {"u": ids[who], "a": amt, "s": st, "b": bank if who == "member" else bank2, "i": f"review-{i}", "r": ref})
        c.execute(text("INSERT INTO fraud_flags(user_id,rule,score,status,detail) VALUES(:u,'shared_ip',50,'open',CAST(:d AS jsonb))"),
                  {"u": ids["locked"], "d": json.dumps({"note": "review"})})
    print("seed ok. Admin TOTP giả:", REVIEW_TOTP_SECRET, "| mật khẩu = SEED_PASSWORD")


def clean():
    with engine.begin() as c:
        u = "(SELECT id FROM users WHERE email LIKE :l)"
        o = "(SELECT id FROM shopee_orders WHERE order_sn LIKE 'REVIEW-%')"
        p = {"l": LIKE, "s": SHOP}
        for sql in [
            f"DELETE FROM orphan_orders WHERE order_id IN {o}",
            f"DELETE FROM shopee_order_items WHERE order_id IN {o}",
            "DELETE FROM shopee_orders WHERE order_sn LIKE 'REVIEW-%'",
            f"DELETE FROM clicks WHERE link_id IN (SELECT id FROM links WHERE user_id IN {u})",
            f"DELETE FROM links WHERE user_id IN {u}",
            "DELETE FROM products WHERE shop_id = :s",
            f"DELETE FROM withdrawals WHERE user_id IN {u}",
            f"DELETE FROM bank_accounts WHERE user_id IN {u}",
            f"DELETE FROM fraud_flags WHERE user_id IN {u}",
            f"DELETE FROM claims WHERE user_id IN {u}",
            f"DELETE FROM mfa_recovery_codes WHERE user_id IN {u}",
            f"DELETE FROM user_mfa WHERE user_id IN {u}",
            f"DELETE FROM refresh_tokens WHERE user_id IN {u}",
            f"DELETE FROM email_tokens WHERE user_id IN {u}",
            f"DELETE FROM wallets WHERE user_id IN {u}",
            "DELETE FROM users WHERE email LIKE :l",
        ]:
            c.execute(text(sql), p)
    print("clean ok")


if __name__ == "__main__":
    {"seed": seed, "clean": clean}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: sys.exit(__doc__))()

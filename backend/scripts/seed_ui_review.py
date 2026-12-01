"""Dữ liệu CHỈ để nghiệm thu giao diện (ảnh chụp). Mọi dòng mang dấu: email `review-*@example.test`,
order_sn `REVIEW-*`, shop_id 9999001. `clean` chỉ xóa đúng các dòng đó.

  SEED_PASSWORD=... DATABASE_URL=... BANK_ENC_KEY=... python backend/scripts/seed_ui_review.py seed
  ALLOW_REVIEW_CLEAN=1 DATABASE_URL=... python backend/scripts/seed_ui_review.py clean   # chỉ DB cục bộ

Số dư ví sinh từ bút toán qua `ledger.post` nên trang Sức khỏe không báo lệch. `clean` xóa cả bút toán review: tắt trigger sổ cái
trong một transaction, CHỈ với DB cục bộ. `audit_logs` (chỉ-thêm, không FK) giữ lại các dòng đăng nhập của user review.
Admin có TOTP GIẢ cố định (REVIEW_TOTP_SECRET bên dưới), không dùng được ở nơi khác; mã khôi phục không được tạo."""
import _bootstrap  # noqa: F401
import json
import os
import sys
from urllib.parse import urlparse

from argon2 import PasswordHasher
from sqlalchemy import create_engine, text

from app.core.config import load_settings
from app.core.crypto import BankCipher, MfaCipher
from app.modules.wallet import ledger

REVIEW_TOTP_SECRET = "JBSWY3DPEHPK3PXP"  # chuỗi demo nổi tiếng, không phải bí mật thật
EMAILS = {"unverified": "review-unverified@example.test", "member2": "review-member2@example.test", "admin": "review-admin@example.test", "member": "review-member@example.test", "locked": "review-locked@example.test", "payer": "review-payer@example.test", "payer2": "review-payer2@example.test"}
SHOP = 9999001
LIKE = "review-%@example.test"
LOCAL_HOSTS = {"127.0.0.1", "localhost"}

s = load_settings()
if not s.database_url:
    raise SystemExit("Thiếu DATABASE_URL")
engine = create_engine(s.database_url)


def require_local_and_opt_in(url: str) -> None:
    """`clean` tắt trigger sổ cái, nên cần CẢ HAI: host đúng 127.0.0.1/localhost (parse URL, không so chuỗi con) và ALLOW_REVIEW_CLEAN=1."""
    if urlparse(url).hostname not in LOCAL_HOSTS:
        raise SystemExit("clean chỉ chạy với DB cục bộ (host 127.0.0.1 hoặc localhost)")
    if os.environ.get("ALLOW_REVIEW_CLEAN") != "1":
        raise SystemExit("clean tắt trigger sổ cái: đặt ALLOW_REVIEW_CLEAN=1 để xác nhận")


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
            # Chỉ `unverified` chưa xác minh email (banner + nút gửi lại); mọi tài khoản khác đã xác minh để các màn khác không có banner.
            ids[k] = c.execute(text("INSERT INTO users(email,password_hash,role,status,email_verified_at) VALUES(:e,:p,:r,:s, CASE WHEN :k = 'unverified' THEN NULL ELSE now() END) "
                "ON CONFLICT(email) DO UPDATE SET status=EXCLUDED.status RETURNING id"), {"e": email, "p": h, "r": role, "s": status, "k": k}).scalar()
            c.execute(text("INSERT INTO wallets(user_id) VALUES(:i) ON CONFLICT DO NOTHING"), {"i": ids[k]})
        kid, tok = MfaCipher(s).encrypt(REVIEW_TOTP_SECRET, ids["admin"])
        c.execute(text("INSERT INTO user_mfa(user_id,secret_enc,key_id,enabled_at) VALUES(:u,:t,:k,now()) ON CONFLICT(user_id) DO NOTHING"),
                  {"u": ids["admin"], "t": tok, "k": kid})
        lids = []
        for n, code in enumerate(("rvw001", "rvw002", "rvw003"), 1):
            pid = c.execute(text("INSERT INTO products(shop_id,item_id,name) VALUES(:s,:i,:n) RETURNING id"), {"s": SHOP, "i": n, "n": f"Sản phẩm minh họa {n}"}).scalar()
            lid = c.execute(text("INSERT INTO links(user_id,product_id,code) VALUES(:u,:p,:c) RETURNING id"), {"u": ids["member"], "p": pid, "c": code}).scalar()
            lids.append(lid)
            for _ in range(3):
                c.execute(text("INSERT INTO clicks(link_id,sub_id) VALUES(:l,'review')"), {"l": lid})
        # U-14: REVIEW-1 và -2 đến từ link rvw001, REVIEW-3 từ rvw002, REVIEW-4 chưa xác minh được link (đơn cũ), REVIEW-5 mồ côi
        orders = [("REVIEW-1", "PENDING", ids["member"], "user", lids[0]), ("REVIEW-2", "COMPLETED", ids["member"], "user", lids[0]),
                  ("REVIEW-3", "CANCELLED", ids["member"], "user", lids[1]), ("REVIEW-4", "RETURNED", ids["member"], "user", None),
                  ("REVIEW-5", "PENDING", None, "unknown", None)]
        for sn, st, u, src, lk in orders:
            oid = c.execute(text("INSERT INTO shopee_orders(order_sn,raw_status,status,source_type,user_id,link_id,commission_micro,purchase_time) "
                "VALUES(:sn,:st,:st,:src,:u,:lk,12000000,now() - interval '3 days') ON CONFLICT(order_sn) DO UPDATE SET status=EXCLUDED.status RETURNING id"),
                {"sn": sn, "st": st, "src": src, "u": u, "lk": lk}).scalar()
            if u is None:
                c.execute(text("INSERT INTO orphan_orders(order_id,reason) VALUES(:o,'no_subid') ON CONFLICT DO NOTHING"), {"o": oid})
        kid, enc = BankCipher(s).encrypt("0000000000001234", ids["member"])  # số giả
        bank = c.execute(text("INSERT INTO bank_accounts(user_id,bank_code,account_no_enc,account_name,key_id,last4) "
            "VALUES(:u,'VCB',:e,'NGUYEN VAN MAU',:k,'1234') RETURNING id"), {"u": ids["member"], "e": enc, "k": kid}).scalar()
        kid2, enc2 = BankCipher(s).encrypt("0000000000005678", ids["member2"])
        bank2 = c.execute(text("INSERT INTO bank_accounts(user_id,bank_code,account_no_enc,account_name,key_id,last4) "
            "VALUES(:u,'TCB',:e,'TRAN THI MAU',:k,'5678') RETURNING id"), {"u": ids["member2"], "e": enc2, "k": kid2}).scalar()
        # chỉ một yêu cầu "mở" (requested/approved/processing) cho mỗi user (ràng buộc withdrawals_one_open)
        wid = {}
        for i, (who, st, amt) in enumerate([("member", "requested", 200000), ("member2", "approved", 300000), ("member", "rejected", 150000), ("member", "paid", 500000), ("member", "failed", 120000)]):
            ref = "REVIEWREF" if st == "paid" else None
            wid[st] = c.execute(text("INSERT INTO withdrawals(user_id,amount_vnd,status,bank_account_id,idem_key,provider_ref) VALUES(:u,:a,:s,:b,:i,:r) RETURNING id"),
                      {"u": ids[who], "a": amt, "s": st, "b": bank if who == "member" else bank2, "i": f"review-{i}", "r": ref}).scalar()
        # Số dư sinh ra từ bút toán sổ cái (ledger.post), không đặt thẳng: member pending 186.400, rút được 1.250.000, đang chờ chi trả 200.000
        m, m2 = ids["member"], ids["member2"]
        ledger.post(c, m, "accrual", "pending", 186400, "review-m-acc-1")
        ledger.post(c, m, "accrual", "pending", 1950000, "review-m-acc-2")
        ledger.post(c, m, "release", "available", 1950000, "review-m-rel-2")
        ledger.post(c, m, "hold", "held", 200000, "review-m-hold-req", withdrawal_id=wid["requested"])
        ledger.post(c, m, "hold", "held", 500000, "review-m-hold-paid", withdrawal_id=wid["paid"])
        ledger.post(c, m, "payout", "paid_out", 500000, "review-m-payout", withdrawal_id=wid["paid"])
        ledger.post(c, m, "hold", "held", 150000, "review-m-hold-rej", withdrawal_id=wid["rejected"])
        ledger.post(c, m, "refund_hold", "available", 150000, "review-m-refund-rej", withdrawal_id=wid["rejected"])
        ledger.post(c, m, "hold", "held", 120000, "review-m-hold-fail", withdrawal_id=wid["failed"])
        ledger.post(c, m, "refund_hold", "available", 120000, "review-m-refund-fail", withdrawal_id=wid["failed"])
        ledger.post(c, m2, "accrual", "pending", 300000, "review-m2-acc")
        ledger.post(c, m2, "release", "available", 300000, "review-m2-rel")
        ledger.post(c, m2, "hold", "held", 300000, "review-m2-hold", withdrawal_id=wid["approved"])
        # Hai người rút tiền cho e2e (luồng rút đầy đủ, bàn phím): có số dư rút được 900.000 từ sổ cái, tài khoản ngân hàng đã dùng được, chưa có yêu cầu nào
        for k, bank_code, name, last in (("payer", "ACB", "LE VAN PAYER", "4321"), ("payer2", "MBB", "PHAM THI PAYER", "8765")):
            kid3, enc3 = BankCipher(s).encrypt("00000000000" + last + "0", ids[k])
            c.execute(text("INSERT INTO bank_accounts(user_id,bank_code,account_no_enc,account_name,key_id,last4,usable_from) "
                "VALUES(:u,:b,:e,:n,:k,:l, now() - interval '3 days')"), {"u": ids[k], "b": bank_code, "e": enc3, "n": name, "k": kid3, "l": last})
            ledger.post(c, ids[k], "accrual", "pending", 900000, f"review-{k}-acc")
            ledger.post(c, ids[k], "release", "available", 900000, f"review-{k}-rel")
        c.execute(text("INSERT INTO fraud_flags(user_id,rule,score,status,detail) VALUES(:u,'shared_ip',50,'open',CAST(:d AS jsonb))"),
                  {"u": ids["locked"], "d": json.dumps({"note": "review"})})
    print("seed ok. Admin TOTP giả:", REVIEW_TOTP_SECRET, "| mật khẩu = SEED_PASSWORD")


def clean():
    require_local_and_opt_in(s.database_url or "")
    with engine.begin() as c:
        u = "(SELECT id FROM users WHERE email LIKE :l)"
        o = "(SELECT id FROM shopee_orders WHERE order_sn LIKE 'REVIEW-%')"
        p = {"l": LIKE, "s": SHOP}
        # Sổ cái chỉ-thêm (trigger chặn xóa). Chỉ ở DB dev cục bộ, tắt trigger trong CHÍNH transaction này để xóa bút toán của user review rồi bật lại.
        c.execute(text("ALTER TABLE wallet_entries DISABLE TRIGGER wallet_entries_no_change"))
        c.execute(text(f"DELETE FROM wallet_entries WHERE user_id IN {u}"), p)
        c.execute(text("ALTER TABLE wallet_entries ENABLE TRIGGER wallet_entries_no_change"))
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

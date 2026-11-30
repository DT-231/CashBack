"""T-072 đổi mật khẩu, T-073 đăng xuất mọi thiết bị, T-074 email_verified trong /me."""
import re
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from app.main_api import create_app
from tests.integration.pg import DB_URL, pg_available

pytestmark = pytest.mark.skipif(not pg_available(), reason="không có Postgres (make db-up)")
PW = "mat-khau-hop-le-1"
NEW = "mat-khau-moi-9876"
AUTH = "/api/v1/auth"


@pytest.fixture
def pg():
    eng = create_engine(DB_URL)
    yield eng
    with eng.begin() as c:
        users = "(SELECT id FROM users WHERE email LIKE 'itest-sec-%@example.test')"
        c.execute(text(f"DELETE FROM email_tokens WHERE user_id IN {users}"))
        c.execute(text(f"DELETE FROM refresh_tokens WHERE user_id IN {users}"))
        c.execute(text("DELETE FROM users WHERE email LIKE 'itest-sec-%@example.test'"))
        c.execute(text("DELETE FROM rate_limits WHERE key ~ '^(pwchange_|logout_all_|login_)'"))
    eng.dispose()


@pytest.fixture
def api(make_settings, pg):
    s = make_settings(database_url=DB_URL, jwt_secret="j" * 40, ip_salt="i" * 24)
    client = TestClient(create_app(s, engine=pg), raise_server_exceptions=False)
    client.app.state.mailer = type("M", (), {"send": lambda self, *a: True})()
    return client


def signup(api):
    email = f"itest-sec-{uuid.uuid4().hex[:10]}@example.test"
    assert api.post(f"{AUTH}/register", json={"email": email, "password": PW}).status_code == 201
    return email


def login(api, email, pw=PW):
    r = api.post(f"{AUTH}/login", json={"email": email, "password": pw})
    assert r.status_code == 200, r.text
    return r.json()


def h(tokens):
    return {"Authorization": f"Bearer {tokens['access_token']}"}


def change(api, tokens, current=PW, new=NEW):
    return api.post(f"{AUTH}/password", headers=h(tokens), json={"current_password": current, "new_password": new})


# ---------- T-072 ----------
def test_change_password_revokes_other_sessions_and_keeps_this_one(api, pg):
    email = signup(api)
    this, other = login(api, email), login(api, email)
    r = change(api, this)
    assert r.status_code == 200
    fresh = r.json()
    assert api.get(f"{AUTH}/me", headers=h(fresh)).status_code == 200            # phiên này sống tiếp bằng token mới
    assert api.get(f"{AUTH}/me", headers=h(this)).status_code == 401              # access token cũ bị từ chối NGAY
    assert api.get(f"{AUTH}/me", headers=h(other)).status_code == 401
    assert api.post(f"{AUTH}/refresh", json={"refresh_token": other["refresh_token"]}).status_code == 401
    assert api.post(f"{AUTH}/refresh", json={"refresh_token": fresh["refresh_token"]}).status_code == 200
    assert login(api, email, NEW)["access_token"]                                 # mật khẩu mới dùng được
    assert api.post(f"{AUTH}/login", json={"email": email, "password": PW}).status_code == 401


def test_wrong_current_password_is_400_and_changes_nothing(api, pg):
    email = signup(api)
    t = login(api, email)
    r = change(api, t, current="sai-mat-khau-cu-1")
    assert r.status_code == 400 and r.json()["error"]["code"] == "wrong_password"
    assert api.get(f"{AUTH}/me", headers=h(t)).status_code == 200                  # phiên còn nguyên
    assert login(api, email)["access_token"]                                        # mật khẩu cũ vẫn đúng


def test_new_password_policy_and_must_differ(api):
    email = signup(api)
    t = login(api, email)
    assert change(api, t, new="ngan").status_code == 422
    assert change(api, t, new=PW).status_code == 400
    assert api.post(f"{AUTH}/password", json={"current_password": PW, "new_password": NEW}).status_code == 401   # cần đăng nhập


def test_change_password_is_audited_without_secrets_and_rate_limited(make_settings, pg):
    s = make_settings(database_url=DB_URL, jwt_secret="j" * 40, ip_salt="i" * 24, rl_enabled=True)
    api = TestClient(create_app(s, engine=pg), raise_server_exceptions=False)
    email = signup(api)
    t = login(api, email)
    assert change(api, t).status_code == 200
    with pg.connect() as c:
        rows = c.execute(text("SELECT action, detail::text FROM audit_logs WHERE action = 'auth.password_changed' "
                              "AND target_id = (SELECT id::text FROM users WHERE email = :e)"), {"e": email}).all()
    assert len(rows) == 1 and PW not in (rows[0][1] or "") and NEW not in (rows[0][1] or "")
    t2 = login(api, email, NEW)
    codes = [change(api, t2, current="sai-mat-khau-cu-1").status_code for _ in range(7)]
    assert 429 in codes                                                            # thử đoán mật khẩu cũ bị chặn


# ---------- T-073 ----------
def test_logout_all_kills_every_token_including_this_one(api, pg):
    email = signup(api)
    a, b = login(api, email), login(api, email)
    assert api.post(f"{AUTH}/logout-all", headers=h(a)).status_code == 204
    for t in (a, b):
        assert api.get(f"{AUTH}/me", headers=h(t)).status_code == 401
        assert api.post(f"{AUTH}/refresh", json={"refresh_token": t["refresh_token"]}).status_code == 401
    assert login(api, email)["access_token"]                                       # đăng nhập lại bình thường
    with pg.connect() as c:
        n = c.execute(text("SELECT count(*) FROM audit_logs WHERE action = 'auth.logout_all' "
                           "AND target_id = (SELECT id::text FROM users WHERE email = :e)"), {"e": email}).scalar_one()
    assert n == 1


def test_logout_all_only_affects_the_caller(api):
    me, other = signup(api), signup(api)
    mine, theirs = login(api, me), login(api, other)
    assert api.post(f"{AUTH}/logout-all", headers=h(mine)).status_code == 204
    assert api.get(f"{AUTH}/me", headers=h(theirs)).status_code == 200


# ---------- T-074 ----------
def test_me_reports_email_verified(make_settings, pg):
    s = make_settings(database_url=DB_URL, jwt_secret="j" * 40, ip_salt="i" * 24, web_origin="https://app.test", require_email_verify=True)
    api = TestClient(create_app(s, engine=pg), raise_server_exceptions=False)
    sent = []
    api.app.state.mailer = type("M", (), {"send": lambda self, to, sub, body: sent.append(body) or True})()
    email = signup(api)
    assert api.post(f"{AUTH}/login", json={"email": email, "password": PW}).status_code == 403     # chưa xác minh: chưa đăng nhập được
    token = re.search(r"token=([A-Za-z0-9_-]+)", sent[0]).group(1)
    assert api.post(f"{AUTH}/verify", json={"token": token}).status_code == 204
    me = api.get(f"{AUTH}/me", headers=h(login(api, email))).json()
    assert me["email_verified"] is True


def test_me_email_verified_false_for_direct_signup(api):
    email = signup(api)                                                              # require_email_verify tắt: active nhưng chưa chứng minh email
    assert api.get(f"{AUTH}/me", headers=h(login(api, email))).json()["email_verified"] is False


def test_reset_password_also_proves_email(api, pg):
    email = signup(api)
    with pg.begin() as c:
        uid = c.execute(text("SELECT id FROM users WHERE email = :e"), {"e": email}).scalar_one()
    from app.core import security
    raw, hashed = security.new_refresh_token()
    with pg.begin() as c:
        c.execute(text("INSERT INTO email_tokens(user_id, purpose, token_hash, expires_at) VALUES (:u,'reset',:h, now()+interval '1 hour')"), {"u": uid, "h": hashed})
    assert api.post(f"{AUTH}/reset", json={"token": raw, "password": NEW}).status_code == 204
    assert api.get(f"{AUTH}/me", headers=h(login(api, email, NEW))).json()["email_verified"] is True


def test_reset_password_also_kills_already_issued_access_tokens(api, pg):
    email = signup(api)
    t = login(api, email)
    with pg.begin() as c:
        uid = c.execute(text("SELECT id FROM users WHERE email = :e"), {"e": email}).scalar_one()
    from app.core import security
    raw, hashed = security.new_refresh_token()
    with pg.begin() as c:
        c.execute(text("INSERT INTO email_tokens(user_id, purpose, token_hash, expires_at) VALUES (:u,'reset',:h, now()+interval '1 hour')"), {"u": uid, "h": hashed})
    assert api.get(f"{AUTH}/me", headers=h(t)).status_code == 200
    assert api.post(f"{AUTH}/reset", json={"token": raw, "password": NEW}).status_code == 204
    assert api.get(f"{AUTH}/me", headers=h(t)).status_code == 401                # trước đây còn sống tới khi hết hạn


def test_refresh_running_during_logout_all_cannot_leave_a_live_token(api, pg):
    """Giữ khóa như đăng xuất mọi thiết bị đang chạy dở: refresh song song phải CHỜ, rồi thất bại (token đã bị xóa)."""
    import threading
    import time
    email = signup(api)
    t = login(api, email)
    result = {}
    conn = pg.connect()
    tx = conn.begin()
    uid = conn.execute(text("SELECT id FROM users WHERE email = :e"), {"e": email}).scalar_one()
    conn.execute(text("UPDATE users SET session_version = session_version + 1 WHERE id = :u"), {"u": uid})   # = bước đầu của logout-all

    def do_refresh():
        result["status"] = api.post(f"{AUTH}/refresh", json={"refresh_token": t["refresh_token"]}).status_code
    th = threading.Thread(target=do_refresh)
    try:
        th.start()
        time.sleep(0.6)
        assert "status" not in result                                              # đang chờ khóa, chưa phát token mới
        conn.execute(text("DELETE FROM refresh_tokens WHERE user_id = :u"), {"u": uid})
        tx.commit()
    finally:
        if tx.is_active:
            tx.rollback()                                                          # test hỏng cũng không giữ khóa làm treo bước dọn dẹp
        conn.close()
    th.join(timeout=10)
    assert result["status"] == 401

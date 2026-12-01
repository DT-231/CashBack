"""Gửi lại thư xác minh cho người đang đăng nhập: 1 lần/60 giây, 5 lần/24 giờ, token cũ chết, không lộ gì, có audit."""
import re
import threading
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from app.main_api import create_app
from tests.integration.pg import DB_URL, pg_available

pytestmark = pytest.mark.skipif(not pg_available(), reason="không có Postgres (make test)")
PW = "mat-khau-hop-le-1"
URL = "/api/v1/auth/verify/resend-me"


class Spy:
    def __init__(self):
        self.sent = []

    def send(self, to, subject, body):
        self.sent.append((to, subject, body))
        return True


@pytest.fixture
def pg():
    eng = create_engine(DB_URL)
    yield eng
    with eng.begin() as c:
        users = "(SELECT id FROM users WHERE email LIKE 'itest-rs-%@example.test')"
        c.execute(text(f"DELETE FROM email_tokens WHERE user_id IN {users}"))
        c.execute(text(f"DELETE FROM refresh_tokens WHERE user_id IN {users}"))
        c.execute(text("DELETE FROM users WHERE email LIKE 'itest-rs-%@example.test'"))
        c.execute(text("DELETE FROM rate_limits WHERE key ~ '^(register_ip|login_)'"))
    eng.dispose()


@pytest.fixture
def api(make_settings, pg):
    s = make_settings(database_url=DB_URL, jwt_secret="j" * 40, ip_salt="i" * 24, web_origin="https://app.test", require_email_verify=False)
    a = TestClient(create_app(s, engine=pg), raise_server_exceptions=False)
    a.app.state.mailer = Spy()
    return a


def user(api):
    email = f"itest-rs-{uuid.uuid4().hex[:10]}@example.test"
    uid = api.post("/api/v1/auth/register", json={"email": email, "password": PW}).json()["id"]
    tok = api.post("/api/v1/auth/login", json={"email": email, "password": PW}).json()["access_token"]
    return uid, email, {"Authorization": f"Bearer {tok}"}


def age(pg, uid, seconds=61):
    with pg.begin() as c:
        c.execute(text("UPDATE email_tokens SET created_at = created_at - make_interval(secs => :s) WHERE user_id = :u"), {"s": seconds, "u": uid})


def first_send(api, h):
    """Đăng ký khi không bắt buộc xác minh thì chưa có thư nào: lần bấm đầu tiên luôn được."""
    assert api.post(URL, headers=h).status_code == 202
    return api.app.state.mailer.sent[-1]


def token_of(mail):
    return re.search(r"token=([A-Za-z0-9_-]+)", mail[2]).group(1)


def test_requires_login(api):
    assert api.post(URL).status_code == 401


def test_second_request_within_60_seconds_is_refused_with_retry_after_and_sends_nothing(api, pg):
    uid, _, h = user(api)
    first_send(api, h)
    before = len(api.app.state.mailer.sent)
    r = api.post(URL, headers=h)                                # vừa gửi xong: chưa đủ 60 giây
    assert r.status_code == 429 and 1 <= int(r.headers["retry-after"]) <= 60
    assert len(api.app.state.mailer.sent) == before


def test_resend_after_60_seconds_sends_a_new_link_and_kills_the_old_token(api, pg):
    uid, email, h = user(api)
    first = token_of(first_send(api, h))
    age(pg, uid)
    r = api.post(URL, headers=h)
    assert r.status_code == 202 and r.json() == {"ok": True}
    to, _, _ = api.app.state.mailer.sent[-1]
    second = token_of(api.app.state.mailer.sent[-1])
    assert to == email and second != first
    assert api.post("/api/v1/auth/verify", json={"token": first}).status_code == 400           # token cũ không còn dùng được
    assert api.post("/api/v1/auth/verify", json={"token": second}).status_code == 204
    assert api.get("/api/v1/auth/me", headers=h).json()["email_verified"] is True


def test_expired_old_token_is_not_revived_by_resend(api, pg):
    uid, _, h = user(api)
    old = token_of(first_send(api, h))
    with pg.begin() as c:
        c.execute(text("UPDATE email_tokens SET expires_at = now() - interval '1 minute' WHERE user_id = :u"), {"u": uid})
    age(pg, uid)
    assert api.post(URL, headers=h).status_code == 202
    assert api.post("/api/v1/auth/verify", json={"token": old}).status_code == 400


def test_at_most_five_per_day(api, pg):
    uid, _, h = user(api)
    first_send(api, h)                                          # thư 1
    for _ in range(4):                                          # thư 2..5
        age(pg, uid)
        assert api.post(URL, headers=h).status_code == 202
    age(pg, uid)
    r = api.post(URL, headers=h)
    assert r.status_code == 429 and int(r.headers["retry-after"]) > 60       # chờ theo cửa sổ 24 giờ, không phải 60 giây
    assert pg.connect().execute(text("SELECT count(*) FROM email_tokens WHERE user_id = :u AND purpose = 'verify'"), {"u": uid}).scalar_one() == 5


def test_limit_is_per_user_and_resend_does_not_touch_other_users_tokens(api, pg):
    a, _, ha = user(api)
    b, _, hb = user(api)
    first_send(api, hb)
    age(pg, b)
    assert api.post(URL, headers=ha).status_code == 202
    assert api.post(URL, headers=ha).status_code == 429
    live_b = pg.connect().execute(text("SELECT count(*) FROM email_tokens WHERE user_id = :u AND used_at IS NULL"), {"u": b}).scalar_one()
    assert live_b == 1 and api.post(URL, headers=hb).status_code == 202       # A bị chặn không ảnh hưởng B; A gửi không giết token của B


def test_response_is_identical_for_verified_users_and_nothing_is_sent(api, pg):
    uid, _, h = user(api)
    unverified = api.post(URL, headers=h)
    api.post("/api/v1/auth/verify", json={"token": token_of(api.app.state.mailer.sent[-1])})
    sent = len(api.app.state.mailer.sent)
    verified = api.post(URL, headers=h)
    assert (verified.status_code, verified.json()) == (unverified.status_code, unverified.json()) == (202, {"ok": True})
    assert len(api.app.state.mailer.sent) == sent


def test_audit_log_is_written_without_token_or_email(api, pg):
    uid, email, h = user(api)
    api.post(URL, headers=h)
    with pg.connect() as c:
        rows = c.execute(text("SELECT detail::text FROM audit_logs WHERE actor_id = :u AND action = 'auth.verify_resend'"), {"u": uid}).scalars().all()
    assert len(rows) == 1 and email not in (rows[0] or "") and "token" not in (rows[0] or "").lower()      # detail rỗng: không chứa email/token


def test_concurrent_requests_cannot_bypass_the_gap(api, pg):
    uid, _, h = user(api)
    first_send(api, h)
    age(pg, uid)
    before = len(api.app.state.mailer.sent)
    codes = []
    ts = [threading.Thread(target=lambda: codes.append(api.post(URL, headers=h).status_code)) for _ in range(6)]
    [t.start() for t in ts], [t.join() for t in ts]
    assert sorted(codes) == [202] + [429] * 5 and len(api.app.state.mailer.sent) == before + 1

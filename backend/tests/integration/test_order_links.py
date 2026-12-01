# ruff: noqa: F811  (fixture dùng lại từ test_orders_sync: tham số cùng tên với fixture đã import)
"""U-14: đơn gắn với link (shopee_orders.link_id): gán lúc đồng bộ, hiển thị cho chính chủ, chặn IDOR, backfill có xác minh."""
import os
import subprocess
import sys
import uuid
from pathlib import Path

import pytest
from sqlalchemy import text

from app.core import subid
from tests.integration.pg import DB_URL, pg_available
from tests.integration.test_orders_sync import PW, SECRET, api, fetch, order_row, pg, settings, sync, user_with_click  # noqa: F401  (fixtures dùng chung)

pytestmark = pytest.mark.skipif(not pg_available(), reason="không có Postgres (make test)")
BACKFILL = Path(__file__).resolve().parents[2] / "scripts" / "backfill_order_links.py"


def new_user(api):
    email = f"itest-{uuid.uuid4().hex[:10]}@example.test"
    uid = api.post("/api/v1/auth/register", json={"email": email, "password": PW}).json()["id"]
    tok = api.post("/api/v1/auth/login", json={"email": email, "password": PW}).json()["access_token"]
    return uid, {"Authorization": f"Bearer {tok}"}


def link_of(pg, code):
    with pg.connect() as c:
        return c.execute(text("SELECT id FROM links WHERE code = :c"), {"c": code}).scalar_one()


def test_click_order_gets_the_link_and_link_type_order_too(api, settings, pg):
    uid, code, _, utm = user_with_click(api)
    lid = link_of(pg, code)
    row, sn = order_row(utm=utm)
    sync(settings, pg, [row])
    assert fetch(pg, sn)["link_id"] == lid                                   # loại u: suy từ click
    row2, sn2 = order_row(utm=subid.encode("l", uid, lid, SECRET))
    sync(settings, pg, [row2])
    o = fetch(pg, sn2)
    assert (o["link_id"], o["click_id"], o["user_id"]) == (lid, None, uid)   # loại l: link có sẵn trong sub_id


def test_orphan_and_wrongly_signed_orders_get_no_link(api, settings, pg):
    uid, code, _, _ = user_with_click(api)
    lid = link_of(pg, code)
    bad, sn = order_row(utm=subid.encode("l", uid, lid, "x" * 32))           # chữ ký khóa khác
    none, sn2 = order_row(utm="")
    sync(settings, pg, [bad, none])
    assert fetch(pg, sn)["link_id"] is None and fetch(pg, sn2)["link_id"] is None


def test_orders_api_shows_link_and_product_only_to_the_owner_and_links_count_orders(api, settings, pg):
    uid, code, _, utm = user_with_click(api)
    lid = link_of(pg, code)
    with pg.begin() as c:
        c.execute(text("UPDATE products SET name = 'Nồi chiên test' WHERE id = (SELECT product_id FROM links WHERE id = :l)"), {"l": lid})
    row, sn = order_row(utm=utm)
    sync(settings, pg, [row])
    email = [r for r in [None]]  # noqa: F841
    with pg.connect() as c:
        owner_email = c.execute(text("SELECT email FROM users WHERE id = :u"), {"u": uid}).scalar_one()
    h = {"Authorization": "Bearer " + api.post("/api/v1/auth/login", json={"email": owner_email, "password": PW}).json()["access_token"]}
    mine = api.get("/api/v1/me/orders", headers=h).json()
    assert [(o["link_code"], o["product_name"]) for o in mine] == [(code, "Nồi chiên test")]
    assert [l["orders"] for l in api.get("/api/v1/me/links", headers=h).json()] == [1]
    # IDOR: người khác không thấy đơn, và dù link_id của đơn họ bị trỏ nhầm vào link của tôi cũng không lộ tên sản phẩm / không tính vào link của tôi
    other_uid, oh = new_user(api)
    assert api.get("/api/v1/me/orders", headers=oh).json() == [] and api.get("/api/v1/me/links", headers=oh).json() == []
    row2, sn2 = order_row(utm="")
    sync(settings, pg, [row2])
    with pg.begin() as c:
        c.execute(text("UPDATE shopee_orders SET user_id = :u, link_id = :l WHERE order_sn = :s"), {"u": other_uid, "l": lid, "s": sn2})
    theirs = api.get("/api/v1/me/orders", headers=oh).json()
    assert len(theirs) == 1 and theirs[0]["link_code"] is None and theirs[0]["product_name"] is None
    assert [l["orders"] for l in api.get("/api/v1/me/links", headers=h).json()] == [1]            # vẫn 1: đơn của người khác không cộng vào link của tôi
    assert len(api.get("/api/v1/me/orders", headers=h).json()) == 1


def run_backfill(*args, keys=SECRET, previous=""):
    env = {**os.environ, "DATABASE_URL": DB_URL, "ALLOW_ORDER_BACKFILL": "1", "SUBID_SECRET": keys, "SUBID_SECRET_PREVIOUS": previous,
           "JWT_SECRET": "j" * 40, "IP_SALT": "i" * 24, "MOCK": "1", "SHOPEE_AFF_ID": "17399999999"}
    return subprocess.run([sys.executable, str(BACKFILL), *args], capture_output=True, text=True, env=env)


def orders_without_link(api, settings, pg):
    """Ba đơn cũ chưa có link_id: có click, loại l ký bằng khóa cũ, loại l ký bằng khóa lạ. Trả (user, link, sn_click, sn_old_key, sn_unknown_key)."""
    uid, code, _, utm = user_with_click(api)
    lid = link_of(pg, code)
    old = "o" * 32
    rows = [order_row(utm=utm), order_row(utm=subid.encode("l", uid, lid, old)), order_row(utm=subid.encode("l", uid, lid, "z" * 32))]
    sync(settings, pg, [r for r, _ in rows])
    with pg.begin() as c:
        c.execute(text("UPDATE shopee_orders SET link_id = NULL WHERE order_sn = ANY(:s)"), {"s": [sn for _, sn in rows]})
        # đơn loại l lúc sync bị coi mồ côi (chữ ký khóa cũ không khớp): gán tay cho user để mô phỏng đơn cũ đã có user nhưng chưa có link
        c.execute(text("UPDATE shopee_orders SET user_id = :u WHERE order_sn = ANY(:s)"), {"u": uid, "s": [rows[1][1], rows[2][1]]})
    return uid, lid, rows[0][1], rows[1][1], rows[2][1]


def test_backfill_dry_run_then_apply_only_assigns_what_it_can_verify(api, settings, pg):
    uid, lid, sn_click, sn_old, sn_unknown = orders_without_link(api, settings, pg)
    r = run_backfill(previous="o" * 32)
    assert r.returncode == 0 and "CHẠY KHÔ" in r.stdout and "gán được: 2" in r.stdout and "chu_ky_khong_khop" in r.stdout, r.stdout + r.stderr
    assert fetch(pg, sn_click)["link_id"] is None                              # chạy khô không đổi gì
    assert run_backfill("--apply", previous="o" * 32).returncode == 0
    assert (fetch(pg, sn_click)["link_id"], fetch(pg, sn_old)["link_id"], fetch(pg, sn_unknown)["link_id"]) == (lid, lid, None)


def test_backfill_without_previous_key_leaves_old_signed_orders_null_but_still_uses_clicks(api, settings, pg):
    uid, lid, sn_click, sn_old, sn_unknown = orders_without_link(api, settings, pg)
    r = run_backfill("--apply")                                                # không có SUBID_SECRET_PREVIOUS
    assert r.returncode == 0 and "gán được: 1" in r.stdout, r.stdout + r.stderr
    assert (fetch(pg, sn_click)["link_id"], fetch(pg, sn_old)["link_id"], fetch(pg, sn_unknown)["link_id"]) == (lid, None, None)


def test_backfill_refuses_without_flag_or_remote_host(pg):
    assert subprocess.run([sys.executable, str(BACKFILL)], capture_output=True, text=True, env={**os.environ, "ALLOW_ORDER_BACKFILL": "0", "DATABASE_URL": DB_URL}).returncode == 1
    r = subprocess.run([sys.executable, str(BACKFILL)], capture_output=True, text=True,
                       env={**os.environ, "ALLOW_ORDER_BACKFILL": "1", "DATABASE_URL": "postgresql+psycopg://u:p@db.example.com:5432/x"})
    assert r.returncode == 1 and "127.0.0.1" in r.stdout


def test_backfill_never_assigns_a_link_of_someone_else(api, settings, pg):
    _, _, _, utm = user_with_click(api)
    other_uid, _ = new_user(api)
    row, sn = order_row(utm=utm)
    sync(settings, pg, [row])
    with pg.begin() as c:     # đơn bị gán tay sang người khác nhưng click vẫn của link cũ
        c.execute(text("UPDATE shopee_orders SET user_id = :u, link_id = NULL WHERE order_sn = :s"), {"u": other_uid, "s": sn})
    run_backfill("--apply")
    assert fetch(pg, sn)["link_id"] is None


def test_backfill_never_gives_a_link_to_an_order_without_owner(api, settings, pg):
    """Chủ đơn phải có TRƯỚC (user_id từ lần sync đã kiểm chữ ký); backfill không tự suy chủ từ click, nên đơn mồ côi dù có click_id vẫn NULL."""
    uid, _, click_id_order_sn, _, _ = orders_without_link(api, settings, pg)
    with pg.begin() as c:
        c.execute(text("UPDATE shopee_orders SET user_id = NULL, link_id = NULL WHERE order_sn = :s"), {"s": click_id_order_sn})
    r = run_backfill("--apply", previous="o" * 32)
    assert r.returncode == 0, r.stdout + r.stderr
    o = fetch(pg, click_id_order_sn)
    assert o["click_id"] is not None and o["user_id"] is None and o["link_id"] is None


def test_orphan_order_matched_late_gets_its_link_too(api, settings, pg):
    """Đơn về trước khi sub_id hợp lệ (mồ côi), lần sync sau khớp được: link_id phải được gán cùng lúc với user_id."""
    uid, code, _, utm = user_with_click(api)
    lid = link_of(pg, code)
    row, sn = order_row(utm="")                       # lần đầu không có sub_id: mồ côi
    sync(settings, pg, [row])
    assert fetch(pg, sn)["user_id"] is None
    row["utm_content"] = utm                          # lần sau Shopee trả sub_id
    sync(settings, pg, [row])
    o = fetch(pg, sn)
    assert (o["user_id"], o["link_id"]) == (uid, lid)

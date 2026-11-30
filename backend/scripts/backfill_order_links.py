"""Gán `shopee_orders.link_id` cho đơn cũ (U-14). Chỉ gán khi XÁC MINH ĐƯỢC; không thì để NULL.

  ALLOW_ORDER_BACKFILL=1 DATABASE_URL=... python backend/scripts/backfill_order_links.py            # chạy khô: chỉ đếm
  ALLOW_ORDER_BACKFILL=1 DATABASE_URL=... python backend/scripts/backfill_order_links.py --apply    # ghi thật, MỘT transaction

Hai cách xác minh, theo thứ tự:
  A. Đơn đã có `click_id`: click chỉ được lưu sau khi sync đã kiểm chữ ký sub_id VÀ click thuộc link của đúng user ⇒ link = clicks.link_id,
     vẫn kiểm lại `links.user_id = orders.user_id`. Không cần khóa ký (nên không phụ thuộc việc SUBID_SECRET đã xoay).
  B. Còn lại: giải mã `utm_content` bằng SUBID_SECRET và SUBID_SECRET_PREVIOUS (nếu có). Chỉ nhận loại `l` có owner = user của đơn
     và link tồn tại, thuộc owner. Chữ ký không khớp bất kỳ khóa nào (ví dụ khóa cũ đã xoay mà không còn PREVIOUS) ⇒ để NULL.
Chỉ đụng đơn có user_id (không đụng đơn mồ côi/bài Muse AI) và link_id còn NULL. Guard: DB ở 127.0.0.1/localhost và ALLOW_ORDER_BACKFILL=1.
Không in sub_id, khóa hay email; chỉ in số lượng."""
import _bootstrap  # noqa: F401
import os
import sys
from collections import Counter
from urllib.parse import urlparse

from sqlalchemy import create_engine, text

from app.core import subid
from app.core.config import ConfigError, load_settings

LOCAL_HOSTS = {"127.0.0.1", "localhost"}


def decide(order: dict, link_owner, keys) -> tuple[int | None, str]:
    """(link_id | None, lý do). `link_owner(link_id)` -> user_id chủ link hoặc None nếu không có link."""
    if order["click_id"] is not None:
        lid = order["click_link_id"]
        if lid is None:
            return None, "click_khong_con"
        return (lid, "click") if link_owner(lid) == order["user_id"] else (None, "link_khac_chu")
    if not keys:
        return None, "thieu_khoa_ky"
    d = subid.decode(order["utm_content"], list(keys))
    if d.status != "ok":
        return None, {"empty": "khong_co_sub_id", "legacy": "sub_id_cu", "invalid": "chu_ky_khong_khop"}[d.status]
    if d.type != "l":
        return None, "khong_phai_link"
    if d.owner != order["user_id"]:
        return None, "sai_chu"
    return (d.ref, "sub_id_l") if link_owner(d.ref) == d.owner else (None, "link_khong_ton_tai")


def main(argv: list[str]) -> int:
    url = os.environ.get("DATABASE_URL", "")
    if os.environ.get("ALLOW_ORDER_BACKFILL") != "1":
        print("Từ chối: đặt ALLOW_ORDER_BACKFILL=1"); return 1
    if not url or urlparse(url.replace("+psycopg", "")).hostname not in LOCAL_HOSTS:
        print("Từ chối: DATABASE_URL phải trỏ vào 127.0.0.1/localhost"); return 1
    apply = "--apply" in argv
    try:
        keys = load_settings().subid_keys()
    except ConfigError:
        keys = ()
    eng = create_engine(url)
    reasons: Counter = Counter()
    todo: list[tuple[int, int]] = []
    with eng.connect() as c:
        rows = c.execute(text(
            "SELECT o.id, o.user_id, o.click_id, o.utm_content, k.link_id AS click_link_id FROM shopee_orders o "
            "LEFT JOIN clicks k ON k.id = o.click_id WHERE o.link_id IS NULL AND o.user_id IS NOT NULL ORDER BY o.id")).mappings().all()
        owners: dict[int, int | None] = {}

        def link_owner(lid: int):
            if lid not in owners:
                owners[lid] = c.execute(text("SELECT user_id FROM links WHERE id = :i"), {"i": lid}).scalar()
            return owners[lid]

        for r in rows:
            lid, why = decide(dict(r), link_owner, keys)
            reasons[why] += 1
            if lid is not None:
                todo.append((r["id"], lid))
    print(f"chế độ: {'GHI THẬT' if apply else 'CHẠY KHÔ'} | khóa ký dùng được: {len(keys)} | đơn cần xét: {len(rows)}")
    print(f"gán được: {len(todo)} | để NULL: {len(rows) - len(todo)}")
    for why, n in sorted(reasons.items()):
        print(f"  {why:<22}{n:>8}")
    if not apply:
        print("Chạy khô xong: chưa thay đổi gì. Thêm --apply để ghi."); return 0
    with eng.begin() as c:
        for oid, lid in todo:
            c.execute(text("UPDATE shopee_orders SET link_id = :l WHERE id = :o AND link_id IS NULL"), {"l": lid, "o": oid})
    print(f"Đã ghi {len(todo)} đơn.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

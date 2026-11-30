"""Ghép ảnh Figma (trái) và ảnh sản phẩm (phải) thành một ảnh 2 cột: python3 docs/design/compare/make_side_by_side.py"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
REF, CMP, OUT = ROOT / "reference", ROOT / "compare", ROOT / "compare" / "side-by-side"
# (tên, ảnh Figma, ảnh sản phẩm)
PAIRS = [
    ("home-1440", "05-homepage/132-1113", "home-1440"), ("home-768", "05-homepage/132-1849", "home-768"), ("home-390", "05-homepage/132-2548", "home-390"),
    ("login-1440", "06-auth/139-1795", "login-1440"), ("login-390", "06-auth/139-1897", "login-390"),
    ("register-1440", "06-auth/139-3257", "register-1440"), ("register-390", "06-auth/139-3330", "register-390"),
    ("forgot-1440", "06-auth/139-3983", "forgot-1440"), ("forgot-390", "06-auth/139-4044", "forgot-390"),
    ("verify-1440", "06-auth/139-3763", "verify-1440"), ("verify-390", "06-auth/139-3804", "verify-390"),
    ("reset-1440", "06-auth/139-4175", "reset-1440"), ("reset-390", "06-auth/139-4236", "reset-390"),
    ("links-1440", "07-user-app/142-3555", "m-links-1440"), ("links-390", "07-user-app/142-3674", "m-links-390"),
    ("orders-1440", "07-user-app/142-8342", "m-orders-1440"), ("orders-390", "07-user-app/142-8548", "m-orders-390"),
    ("wallet-1440", "07-user-app/142-11549", "m-wallet-1440"), ("wallet-390", "07-user-app/142-11665", "m-wallet-390"),
    ("withdraw-default-1440", "07-user-app/144-18528", "w-default-1440"), ("withdraw-default-390", "07-user-app/144-18690", "w-default-390"),
    ("withdraw-under-1440", "07-user-app/144-18853", "w-under-1440"), ("withdraw-over-1440", "07-user-app/144-19147", "w-over-1440"),
    ("withdraw-open-1440", "07-user-app/144-19441", "w-open-1440"), ("withdraw-cooldown-1440", "07-user-app/144-19768", "w-cooldown-1440"),
    ("withdraw-off-1440", "07-user-app/144-20104", "w-off-1440"), ("withdraw-sent-1440", "07-user-app/144-20428", "w-sent-1440"),
    ("links-empty-1440", "07-user-app/142-4385", "s-empty-links-1440"), ("links-loading-1440", "07-user-app/142-4557", "s-loading-links-1440"), ("links-error-1440", "07-user-app/142-4717", "s-error-links-1440"),
    ("orders-empty-1440", "07-user-app/142-8746", "s-empty-orders-1440"), ("orders-loading-1440", "07-user-app/142-8936", "s-loading-orders-1440"), ("orders-error-1440", "07-user-app/142-9118", "s-error-orders-1440"),
    ("wallet-empty-1440", "07-user-app/142-11837", "s-empty-wallet-1440"), ("wallet-loading-1440", "07-user-app/142-12091", "s-loading-wallet-1440"), ("wallet-error-1440", "07-user-app/142-12262", "s-error-wallet-1440"),
    ("account-1440", "07-user-app/168-36202", "m-account-1440"), ("account-390", "07-user-app/168-36743", "m-account-390"),
    ("notfound-1440", "09-system-states/147-3", "notfound-1440"), ("notfound-390", "09-system-states/147-451", "notfound-390"),
    ("admin-overview-1440", "08-admin/145-201", "a-overview-1440"), ("admin-overview-1024", "08-admin/145-423", "a-overview-1024"),
    ("admin-users-1440", "08-admin/146-7219", "a-users-1440"), ("admin-orders-1440", "08-admin/146-8304", "a-orders-1440"),
    ("admin-withdrawals-1440", "08-admin/146-8658", "a-withdrawals-1440"), ("admin-withdrawals-1024", "08-admin/146-8890", "a-withdrawals-1024"),
    ("admin-orphans-1440", "08-admin/146-11152", "a-orphans-1440"), ("admin-fraud-1440", "08-admin/146-11577", "a-fraud-1440"),
    ("admin-reconciliation-1440", "08-admin/146-12002", "a-reconciliation-1440"), ("admin-health-1440", "08-admin/145-6714", "a-health-1440"),
    ("admin-session-1440", "08-admin/145-7206", "a-session-1440"),
]
OUT.mkdir(parents=True, exist_ok=True)
for name, ref, ours in PAIRS:
    rp, op = REF / f"{ref}.png", CMP / f"{ours}.png"
    if not (rp.exists() and op.exists()):
        print("thiếu", name, rp.exists(), op.exists()); continue
    a, b = Image.open(rp).convert("RGB"), Image.open(op).convert("RGB")
    w = max(a.width, b.width); h = max(a.height, b.height); pad = 24; head = 36
    canvas = Image.new("RGB", (w * 2 + pad * 3, h + head + pad * 2), (200, 200, 200))
    d = ImageDraw.Draw(canvas); d.text((pad, 10), "Figma", fill=(0, 0, 0)); d.text((w + pad * 2, 10), "Sản phẩm", fill=(0, 0, 0))
    canvas.paste(a, (pad, head + pad)); canvas.paste(b, (w + pad * 2, head + pad))
    scale = 1800 / canvas.width if canvas.width > 1800 else 1
    if scale < 1: canvas = canvas.resize((int(canvas.width * scale), int(canvas.height * scale)), Image.LANCZOS)
    canvas.save(OUT / f"{name}.png", optimize=True)
print("xong")

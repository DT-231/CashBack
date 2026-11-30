"""Entrypoint HTTP (FastAPI): chỉ gắn router + middleware. Chạy: `python -m app.main_api`."""
from __future__ import annotations

import logging
import threading
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import Engine

from app import legacy_api
from app.core.config import ConfigError, Settings, load_settings
from app.core.db import make_engine
from app.core.errors import error_body, register_error_handlers
from app.core.logging import configure_logging, set_request_id
from app.integrations.mail import build_mailer
from app.integrations.shopee import build_client
from app.modules.ai_posts import api as ai_posts_api
from app.modules.auth import api as auth_api
from app.modules.clicks import api as clicks_api
from app.modules.links.affiliate_link import LinkInputError
from app.modules.links import api as links_api
from app.modules.products.service import ProductSearch
from app.modules.adminstats import api as adminstats_api
from app.modules.auth import admin_api as auth_admin_api
from app.modules.auth import mfa_api
from app.modules.fraud import api as fraud_api
from app.modules.insights import api as insights_api
from app.modules.orders import api as orders_api
from app.modules.shopee_session import api as shopee_session_api
from app.modules.payout import api as payout_api
from app.modules.wallet import api as wallet_api

log = logging.getLogger("app.access")


def create_app(settings: Settings | None = None, shopee=None, engine: Engine | None = None) -> FastAPI:
    settings = settings or load_settings()
    configure_logging(settings.log_level)
    app = FastAPI(title="Cashback API", version="0.1.0")
    app.state.settings = settings
    app.state.shopee = shopee or build_client(settings)
    app.state.search = ProductSearch(settings, app.state.shopee)
    app.state.engine = engine
    app.state.mailer = build_mailer(settings)        # test thay bằng bản giả

    engine_lock = threading.Lock()

    def get_engine() -> Engine:
        with engine_lock:
            if app.state.engine is None:
                app.state.engine = make_engine(settings)   # lười: chỉ cần khi gọi endpoint dùng DB
            return app.state.engine
    app.state.get_engine = get_engine

    origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    if origins:   # mặc định KHÔNG bật CORS: Tool API là server-to-server
        app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST", "OPTIONS"],
                           allow_headers=["Content-Type", "Authorization"])

    @app.middleware("http")
    async def access_log(request: Request, call_next):
        rid = set_request_id(request.headers.get("x-request-id"))
        t0 = time.perf_counter()
        try:
            resp = await call_next(request)
        except Exception:
            log.exception("unhandled error", extra={"method": request.method, "path": request.url.path})
            resp = JSONResponse(error_body("internal_error", "lỗi không xác định"), status_code=500)
        resp.headers["x-request-id"] = rid
        log.info("request", extra={"method": request.method, "path": request.url.path, "status": resp.status_code,
                                   "ms": round((time.perf_counter() - t0) * 1000, 1)})
        return resp

    @app.exception_handler(LinkInputError)
    async def _link_input(_: Request, e: LinkInputError):
        return JSONResponse(error_body("invalid_input", str(e)), status_code=400)

    @app.exception_handler(ConfigError)
    async def _config(_: Request, e: ConfigError):
        return JSONResponse(error_body("not_configured", str(e)), status_code=503)

    register_error_handlers(app)
    app.include_router(legacy_api.router)
    app.include_router(ai_posts_api.router)
    app.include_router(links_api.router)
    app.include_router(clicks_api.router)
    app.include_router(auth_api.router)
    app.include_router(mfa_api.router)
    app.include_router(auth_admin_api.router)
    app.include_router(adminstats_api.router)
    app.include_router(orders_api.router)
    app.include_router(fraud_api.router)
    app.include_router(insights_api.router)
    app.include_router(shopee_session_api.router)
    app.include_router(wallet_api.router)
    app.include_router(wallet_api.orders_router)
    app.include_router(payout_api.me_router)
    app.include_router(payout_api.admin_router)
    return app


def main() -> None:
    import uvicorn
    s = load_settings()
    s.validate_required_secrets()
    s.validate_for_serving()
    if s.withdrawals_enabled:      # bật rút tiền: API không được chạy bằng superuser/chủ bảng (kiểm bằng truy vấn)
        from app.core.db import assert_least_privilege, make_engine
        engine = make_engine(s)
        assert_least_privilege(engine)
        engine.dispose()
    for w in s.startup_warnings():
        log.warning(w)
    uvicorn.run(create_app(s), host=s.host, port=s.port, log_config=None)


if __name__ == "__main__":
    main()

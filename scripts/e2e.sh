#!/usr/bin/env bash
# make e2e: Postgres dev + migrate + seed review → API (MOCK=1, cổng 18080) + web (build, cổng 3100) → Playwright Test → dọn dữ liệu review.
# Không đụng API/web đang chạy ở 8080/3000. Không in khóa bí mật. Cần Docker (db), .env và frontend/.env.local đã có.
set -euo pipefail
cd "$(dirname "$0")/.."
export MOCK=1 SEED_PASSWORD="${SEED_PASSWORD:-E2e-Review-Pass-12345}" ALLOW_REVIEW_CLEAN=1
API_PORT=18080; WEB_PORT=3100; LOGDIR="${TMPDIR:-/tmp}/cashback-e2e"; mkdir -p "$LOGDIR"
PIDS=()
for port in $API_PORT $WEB_PORT; do lsof -ti "tcp:$port" -sTCP:LISTEN >/dev/null 2>&1 && { echo "Cổng $port đang bận (tiến trình cũ?)"; exit 1; }; done
cleanup() { code=$?; for p in "${PIDS[@]:-}"; do [ -n "$p" ] && kill "$p" 2>/dev/null || true; done
  for port in $API_PORT $WEB_PORT; do lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null | while read -r pid; do kill "$pid"; done; done
  docker compose -f infra/docker-compose.yml exec -T db psql -U cashback -d cashback -q -c "DROP OWNED BY cashback_e2e" -c "DROP ROLE IF EXISTS cashback_e2e" >/dev/null 2>&1 || true
  .venv/bin/python backend/scripts/seed_ui_review.py clean >/dev/null 2>&1 || true; exit $code; }
trap cleanup EXIT
PY=.venv/bin/python
[ -x "$PY" ] || { echo "Thiếu .venv: chạy make venv"; exit 1; }
docker compose -f infra/docker-compose.yml up -d db >/dev/null
(cd backend && ../$PY -m alembic upgrade head >/dev/null)
$PY backend/scripts/seed_ui_review.py clean >/dev/null; $PY backend/scripts/seed_ui_review.py seed >/dev/null
docker compose -f infra/docker-compose.yml exec -T db psql -U cashback -d cashback -q -c "DELETE FROM rate_limits" >/dev/null # giới hạn tốc độ lưu trong DB: bắt đầu sạch
# API chạy bằng role tối thiểu riêng (WITHDRAWALS_ENABLED=1 từ chối superuser); role tạo lại mỗi lần, không đụng cashback_app
APP_PW="$($PY -c 'import secrets;print(secrets.token_hex(16))')"
DC="docker compose -f infra/docker-compose.yml exec -T db psql -U cashback -d cashback -q -v ON_ERROR_STOP=1"
$DC -c "DROP OWNED BY cashback_e2e" -c "DROP ROLE IF EXISTS cashback_e2e" >/dev/null 2>&1 || true
$DC -v app_role=cashback_e2e -v app_password="$APP_PW" < infra/db/app-role.sql >/dev/null
export APP_DB_URL="postgresql+psycopg://cashback_e2e:$APP_PW@127.0.0.1:5433/cashback"
(cd backend && DATABASE_URL="$APP_DB_URL" PORT=$API_PORT ../$PY -m app.main_api >"$LOGDIR/api.log" 2>&1) & PIDS+=($!)
(cd frontend && export NEXT_DIST_DIR=.next-e2e && npm run build >"$LOGDIR/build.log" 2>&1 && API_BASE_URL="http://127.0.0.1:$API_PORT" npx next start -H 127.0.0.1 -p $WEB_PORT >"$LOGDIR/web.log" 2>&1) & PIDS+=($!)
for i in $(seq 1 120); do curl -fs "http://127.0.0.1:$API_PORT/health" >/dev/null 2>&1 && curl -fs "http://127.0.0.1:$WEB_PORT/login" >/dev/null 2>&1 && break; sleep 2; [ "$i" = 120 ] && { echo "Không khởi động được (xem $LOGDIR)"; exit 1; }; done
cd frontend && E2E_BASE_URL="http://localhost:$WEB_PORT" npx playwright test "$@"

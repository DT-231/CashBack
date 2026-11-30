#!/usr/bin/env bash
# make e2e: DB RIÊNG `cashback_e2e` (tạo bằng migration, xóa sau khi chạy) + API (MOCK=1, cổng 18080) + web (build riêng, cổng 3100) → Playwright Test.
# KHÔNG đụng DB dev `cashback`, API 8080, web 3000. Guard: ALLOW_E2E=1 và host DB là 127.0.0.1/localhost. Không in khóa bí mật.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"   # đường dẫn tuyệt đối: bước cuối cd vào frontend, trap dọn dẹp vẫn phải tìm được docker-compose.yml
[ "${ALLOW_E2E:-}" = "1" ] || { echo "Từ chối: đặt ALLOW_E2E=1 (make e2e đặt sẵn). Script tạo rồi xóa database cashback_e2e."; exit 1; }
OWNER_URL="${E2E_OWNER_URL:-postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/postgres}"   # chủ sở hữu/migration (tài khoản dev của Docker)
HOST="$(python3 -c 'import sys;from urllib.parse import urlparse;print(urlparse(sys.argv[1]).hostname or "")' "$OWNER_URL")"
case "$HOST" in 127.0.0.1|localhost) ;; *) echo "Từ chối: DB host '$HOST' không phải cục bộ"; exit 1;; esac
E2E_DB=cashback_e2e                                   # tên cố định, không cho cấu hình để không xóa nhầm DB khác
BASE="${OWNER_URL%/*}"                                # postgresql+psycopg://user:pw@host:port
export MOCK=1 SEED_PASSWORD="${SEED_PASSWORD:-E2e-Review-Pass-12345}" ALLOW_REVIEW_CLEAN=1
E2E_OWNER_DB_URL="$BASE/$E2E_DB"                      # migration/seed chạy bằng chủ sở hữu trên DB e2e
API_PORT=18080; WEB_PORT=3100; LOGDIR="${TMPDIR:-/tmp}/cashback-e2e"; mkdir -p "$LOGDIR"
PY=.venv/bin/python; [ -x "$PY" ] || { echo "Thiếu .venv: chạy make venv"; exit 1; }
PSQL() { docker compose -f "$ROOT/infra/docker-compose.yml" exec -T db psql -U cashback -d postgres -q -v ON_ERROR_STOP=1 "$@"; }
for port in $API_PORT $WEB_PORT; do lsof -ti "tcp:$port" -sTCP:LISTEN >/dev/null 2>&1 && { echo "Cổng $port đang bận (tiến trình cũ?)"; exit 1; }; done
PIDS=()
cleanup() { code=$?; cd "$ROOT"
  for p in "${PIDS[@]:-}"; do [ -n "$p" ] && kill "$p" 2>/dev/null || true; done
  for port in $API_PORT $WEB_PORT; do lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null | while read -r pid; do kill "$pid"; done; done
  sleep 1   # chờ tiến trình vừa dừng nhả kết nối
  PSQL -c "DROP DATABASE IF EXISTS $E2E_DB WITH (FORCE)" >/dev/null 2>"$LOGDIR/cleanup.err" && PSQL -c "DROP ROLE IF EXISTS cashback_e2e" >/dev/null 2>>"$LOGDIR/cleanup.err" \
    || { echo "CẢNH BÁO: không xóa được DB/role e2e (xem $LOGDIR/cleanup.err); xóa tay: DROP DATABASE cashback_e2e; DROP ROLE cashback_e2e" >&2; }   # chỉ DB và role của e2e
  exit $code; }
trap cleanup EXIT
docker compose -f "$ROOT/infra/docker-compose.yml" up -d db >/dev/null
PSQL -c "DROP DATABASE IF EXISTS $E2E_DB WITH (FORCE)" -c "DROP ROLE IF EXISTS cashback_e2e" -c "CREATE DATABASE $E2E_DB" >/dev/null
(cd backend && DATABASE_URL="$E2E_OWNER_DB_URL" ../$PY -m alembic upgrade head >/dev/null)           # schema do migration tạo
DATABASE_URL="$E2E_OWNER_DB_URL" $PY backend/scripts/seed_ui_review.py seed >/dev/null
# API chạy bằng role tối thiểu (WITHDRAWALS_ENABLED=1 từ chối superuser/chủ bảng): role tạo trong DB e2e, xóa cùng DB
APP_PW="$($PY -c 'import secrets;print(secrets.token_hex(16))')"
docker compose -f "$ROOT/infra/docker-compose.yml" exec -T db psql -U cashback -d "$E2E_DB" -q -v ON_ERROR_STOP=1 -v app_role=cashback_e2e -v app_password="$APP_PW" < "$ROOT/infra/db/app-role.sql" >/dev/null
APP_DB_URL="$BASE/$E2E_DB"; APP_DB_URL="postgresql+psycopg://cashback_e2e:$APP_PW@${APP_DB_URL#*@}"
(cd backend && DATABASE_URL="$APP_DB_URL" RL_WITHDRAW_PER_HOUR=20 PORT=$API_PORT ../$PY -m app.main_api >"$LOGDIR/api.log" 2>&1) & PIDS+=($!)
(cd frontend && export NEXT_DIST_DIR=.next-e2e && npm run build >"$LOGDIR/build.log" 2>&1 && API_BASE_URL="http://127.0.0.1:$API_PORT" npx next start -H 127.0.0.1 -p $WEB_PORT >"$LOGDIR/web.log" 2>&1) & PIDS+=($!)
for i in $(seq 1 120); do curl -fs "http://127.0.0.1:$API_PORT/health" >/dev/null 2>&1 && curl -fs "http://127.0.0.1:$WEB_PORT/login" >/dev/null 2>&1 && break; sleep 2; [ "$i" = 120 ] && { echo "Không khởi động được (xem $LOGDIR)"; exit 1; }; done
cd frontend && E2E_BASE_URL="http://localhost:$WEB_PORT" npx playwright test "$@"

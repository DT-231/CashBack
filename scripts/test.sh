#!/usr/bin/env bash
# make test / make test-db: DB RIÊNG `cashback_test` (tạo bằng migration, xóa sau khi chạy) → pytest. KHÔNG BAO GIỜ đụng DB dev `cashback`.
# Guard: ALLOW_TEST_DB=1 (make đặt sẵn), host là 127.0.0.1/localhost, tên DB cố định (không cấu hình được). Cách làm giống scripts/e2e.sh.
# Dùng: ./scripts/test.sh [đường dẫn/đối số pytest]   (mặc định: backend/tests). COV=1 → chạy kèm coverage.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"
[ "${ALLOW_TEST_DB:-}" = "1" ] || { echo "Từ chối: đặt ALLOW_TEST_DB=1 (make test/test-db đặt sẵn). Script tạo rồi xóa database cashback_test."; exit 1; }
OWNER_URL="${TEST_OWNER_URL:-postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/postgres}"   # tài khoản dev của Docker, dùng để tạo/xóa DB
HOST="$(python3 -c 'import sys;from urllib.parse import urlparse;print(urlparse(sys.argv[1]).hostname or "")' "$OWNER_URL")"
case "$HOST" in 127.0.0.1|localhost) ;; *) echo "Từ chối: DB host '$HOST' không phải cục bộ"; exit 1;; esac
TEST_DB=cashback_test                                 # tên cố định: không cho cấu hình để không xóa nhầm DB khác
case "${DATABASE_URL:-}" in */cashback|*/cashback\?*) echo "Từ chối: DATABASE_URL đang trỏ vào DB dev 'cashback'. Test không bao giờ dùng DB này."; exit 2;; esac
BASE="${OWNER_URL%/*}"
TEST_URL="$BASE/$TEST_DB"
PY=.venv/bin/python; [ -x "$PY" ] || { echo "Thiếu .venv: chạy make venv"; exit 1; }
PSQL() { docker compose -f "$ROOT/infra/docker-compose.yml" exec -T db psql -U cashback -d postgres -q -v ON_ERROR_STOP=1 "$@"; }
cleanup() { code=$?; cd "$ROOT"
  PSQL -c "DROP DATABASE IF EXISTS $TEST_DB WITH (FORCE)" >/dev/null 2>&1 || echo "CẢNH BÁO: không xóa được DB $TEST_DB; xóa tay: DROP DATABASE $TEST_DB" >&2
  exit $code; }
trap cleanup EXIT
docker compose -f "$ROOT/infra/docker-compose.yml" up -d db >/dev/null
for i in $(seq 1 30); do PSQL -c "select 1" >/dev/null 2>&1 && break; sleep 1; done
PSQL -c "DROP DATABASE IF EXISTS $TEST_DB WITH (FORCE)" -c "CREATE DATABASE $TEST_DB" >/dev/null
(cd backend && DATABASE_URL="$TEST_URL" ../$PY -m alembic upgrade head >/dev/null)   # schema do migration tạo
(cd backend && DATABASE_URL="$TEST_URL" SEED_PASSWORD=test-only-seed-pw ../$PY scripts/seed.py >/dev/null)   # dữ liệu nền như `make db-up` (admin, member1/2, cấu hình); một số test cần
ARGS=("$@"); [ "${#ARGS[@]}" -gt 0 ] || ARGS=(backend/tests)
export DATABASE_URL="$TEST_URL"
if [ "${COV:-}" = "1" ]; then
  .venv/bin/coverage run --source=backend/app -m pytest "${ARGS[@]}" && .venv/bin/coverage report
else
  $PY -m pytest -rs "${ARGS[@]}" 2>&1 | tee "${TMPDIR:-/tmp}/cashback-test.log"
  test "${PIPESTATUS[0]}" -eq 0
  if [ "${FAIL_ON_SKIP:-1}" = "1" ] && grep -Eq '^SKIPPED|[0-9]+ skipped' "${TMPDIR:-/tmp}/cashback-test.log"; then echo "THẤT BẠI: có test bị skip (xem SKIPPED ở trên). Đặt FAIL_ON_SKIP=0 chỉ để gỡ lỗi."; exit 3; fi
fi

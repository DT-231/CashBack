# Dùng: make test | lint | fmt | test-db | cov | venv
# Mặc định MOCK=1, không gọi live Shopee/Facebook.
VENV   ?= .venv
PY     := $(VENV)/bin/python
export MOCK ?= 1
DB_URL ?= postgresql+psycopg://cashback:cashback_dev@127.0.0.1:5433/cashback

.PHONY: venv test db-up test-db lint fmt cov e2e sync-once settle-once run-once

venv:
	python3 -m venv $(VENV)
	$(PY) -m pip install -q -e "backend[dev]"

# Toàn bộ pytest trên DB RIÊNG cashback_test (migration mới mỗi lần, xóa sau khi xong; 0 skip). Cần Docker. Xem docs/runbooks/test-db.md
test:
	ALLOW_TEST_DB=1 ./scripts/test.sh

# Cần Postgres: docker compose -f infra/docker-compose.yml up -d db migrate seed
db-up:
	docker compose -f infra/docker-compose.yml up -d --build db migrate seed

test-db:
	ALLOW_TEST_DB=1 ./scripts/test.sh backend/tests/integration

lint:
	$(VENV)/bin/ruff check --config backend/pyproject.toml .

fmt:
	$(VENV)/bin/ruff format --config backend/pyproject.toml --check . || true

cov:
	ALLOW_TEST_DB=1 COV=1 ./scripts/test.sh

# Đồng bộ đơn một lần (MOCK=1 mặc định: dùng fixture, không gọi Shopee). Cần: make db-up
sync-once:
	cd backend && DATABASE_URL=$(DB_URL) ../$(PY) -m app.main_worker sync-once

# Chốt ví từ các đơn đã đồng bộ / làm cả hai bước
settle-once:
	cd backend && DATABASE_URL=$(DB_URL) ../$(PY) -m app.main_worker settle-once

run-once:
	cd backend && DATABASE_URL=$(DB_URL) ../$(PY) -m app.main_worker run-once

# E2E trình duyệt (Playwright Test): DB riêng cashback_e2e (migration + seed), API+web riêng (18080/3100), chạy, xóa DB. Xem docs/runbooks/e2e.md
e2e:
	ALLOW_E2E=1 ./scripts/e2e.sh

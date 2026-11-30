"""bank_accounts.is_default: đúng một tài khoản mặc định mỗi người (T-075)

Revision ID: 0012
Revises: 0011
"""
from alembic import op

revision = "0012"
down_revision = "0011"


def upgrade():
    op.execute("ALTER TABLE bank_accounts ADD COLUMN is_default boolean NOT NULL DEFAULT false")
    # Người đang có tài khoản: lấy tài khoản cũ nhất còn dùng làm mặc định.
    op.execute("""
        UPDATE bank_accounts SET is_default = true
         WHERE id IN (SELECT min(id) FROM bank_accounts WHERE deactivated_at IS NULL GROUP BY user_id)""")
    op.execute("CREATE UNIQUE INDEX bank_accounts_one_default ON bank_accounts(user_id) WHERE is_default AND deactivated_at IS NULL")


def downgrade():
    op.execute("DROP INDEX IF EXISTS bank_accounts_one_default")
    op.execute("ALTER TABLE bank_accounts DROP COLUMN IF EXISTS is_default")

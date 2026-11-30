"""users.session_version (thu hồi access token ngay) và users.email_verified_at (T-072/073/074)

Revision ID: 0011
Revises: 0010
"""
from alembic import op

revision = "0011"
down_revision = "0010"


def upgrade():
    op.execute("""
        ALTER TABLE users
          ADD COLUMN session_version integer NOT NULL DEFAULT 0,
          ADD COLUMN email_verified_at timestamptz""")
    # Chỉ coi là đã xác minh khi từng dùng liên kết xác minh hoặc đặt lại mật khẩu (chứng minh sở hữu email); user đăng ký thẳng thì chưa.
    op.execute("""
        UPDATE users u SET email_verified_at = t.at
          FROM (SELECT user_id, min(used_at) AS at FROM email_tokens WHERE used_at IS NOT NULL GROUP BY user_id) t
         WHERE u.id = t.user_id""")


def downgrade():
    op.execute("ALTER TABLE users DROP COLUMN IF EXISTS email_verified_at, DROP COLUMN IF EXISTS session_version")

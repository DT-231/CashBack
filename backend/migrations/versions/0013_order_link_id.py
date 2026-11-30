"""shopee_orders.link_id: đơn đến từ link nào (U-14)

Revision ID: 0013
Revises: 0012
"""
from alembic import op

revision = "0013"
down_revision = "0012"


def upgrade():
    # Nullable: đơn cũ chưa xác minh được link thì để NULL. SET NULL: xóa link không làm vỡ đơn (ví vẫn giữ sổ cái).
    op.execute("ALTER TABLE shopee_orders ADD COLUMN link_id bigint REFERENCES links(id) ON DELETE SET NULL")
    op.execute("CREATE INDEX shopee_orders_link_idx ON shopee_orders(link_id) WHERE link_id IS NOT NULL")


def downgrade():
    op.execute("DROP INDEX IF EXISTS shopee_orders_link_idx")
    op.execute("ALTER TABLE shopee_orders DROP COLUMN IF EXISTS link_id")

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class CreateLinkRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2000)


class ProductOut(BaseModel):
    shop_id: int
    item_id: int
    name: str | None = None


class LinkOut(BaseModel):
    code: str
    go_url: str | None
    direct_url: str
    product: ProductOut


class UserLinkOut(BaseModel):
    code: str
    go_url: str | None
    product: ProductOut
    created_at: datetime
    clicks: int
    orders: int = 0     # số đơn đã gán cho link này (chỉ đơn của chính chủ link)


class LinkSummaryOut(BaseModel):
    """Tổng của TẤT CẢ link của tôi (không chỉ trang đầu). UI chỉ hiển thị, không tự cộng."""
    total_links: int
    total_clicks: int


class ResolvedLink(BaseModel):
    """Kết quả tra mã /go/{code}: đủ để dựng link affiliate và ghi click."""
    link_id: int
    user_id: int
    shop_id: int
    item_id: int
    user_active: bool   # chủ link còn hoạt động; bị khóa/chưa xác minh thì không được gán click/đơn

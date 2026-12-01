"""Xác minh email, quên và đặt lại mật khẩu (T-011). KHÔNG biết HTTP.

- Token: 32 byte ngẫu nhiên (urlsafe), chỉ lưu SHA-256; dùng MỘT lần (cập nhật nguyên tử); mỗi (user, mục đích) một token còn hiệu lực.
  Hạn: xác minh 24 giờ, đặt lại mật khẩu 1 giờ.
- Không lộ email nào tồn tại: các hàm `request_*` luôn trả kết quả giống nhau; việc gửi thư chạy SAU khi đã trả lời (BackgroundTasks ở API)
  nên độ trễ SMTP không làm lộ.
- Đặt lại mật khẩu: đổi mật khẩu, xóa MỌI refresh token (đăng xuất mọi thiết bị), vô hiệu token còn lại; email đã chứng minh quyền sở hữu nên
  user `unverified` thành `active`. Tài khoản `locked` KHÔNG được mở bởi đặt lại mật khẩu.
"""
from __future__ import annotations

from sqlalchemy import Engine

from app.core import security
from app.core.config import Settings
from app.core.errors import AppError, RateLimited
from app.modules.audit import service as audit_service
from app.modules.audit.service import Actor
from datetime import datetime, timezone

from app.modules.auth import repository
from app.modules.auth.errors import PasswordUnchanged, WrongPassword
from app.modules.auth.schemas import TokenOut

VERIFY_MINUTES = 24 * 60
RESEND_GAP_SECONDS = 60          # tối thiểu giữa hai lần gửi xác minh (mỗi user)
RESEND_PER_DAY = 5               # tối đa số thư xác minh trong 24 giờ (mỗi user, tính cả thư lúc đăng ký)
RESET_MINUTES = 60


class InvalidToken(AppError):
    status, code = 400, "invalid_token"


class AccountService:
    def __init__(self, settings: Settings, engine: Engine):
        self.s, self.engine = settings, engine

    # ----- phát token (trả (email, token) để API gửi thư SAU khi trả lời; None nếu không có gì để gửi) -----
    def _issue(self, conn, user, purpose: str, minutes: int):
        raw, hashed = security.new_refresh_token()          # cùng sinh 32 byte urlsafe + SHA-256
        repository.new_email_token(conn, user["id"], purpose, hashed, minutes)
        return user["email"], raw

    def request_verification(self, email: str):
        with self.engine.begin() as conn:
            u = repository.find_by_email_any(conn, email)
            return self._issue(conn, u, "verify", VERIFY_MINUTES) if u and u["status"] == "unverified" else None

    def request_reset(self, email: str):
        with self.engine.begin() as conn:
            u = repository.find_by_email_any(conn, email)
            return self._issue(conn, u, "reset", RESET_MINUTES) if u and u["status"] != "locked" else None

    def issue_verification_for(self, user_id: int, email: str):
        with self.engine.begin() as conn:
            return self._issue(conn, {"id": user_id, "email": email}, "verify", VERIFY_MINUTES)

    def resend_my_verification(self, user_id: int):
        """Người dùng đã đăng nhập xin gửi lại thư xác minh cho CHÍNH email của mình. Trả (email, token) để API gửi SAU khi trả lời,
        hoặc None khi không có gì để gửi (email đã xác minh): API trả cùng một phản hồi 202 trong cả hai trường hợp.
        Giới hạn đếm theo bảng email_tokens trong CÙNG transaction + khóa hàng user: 1 lần/60 giây, 5 lần/24 giờ, bấm đồng thời cũng không lách được.
        Token cũ bị vô hiệu bởi `new_email_token` (mỗi (user, purpose) chỉ một token còn hiệu lực). Audit ghi cùng transaction."""
        with self.engine.begin() as conn:
            u = repository.lock_user_for_resend(conn, user_id)
            if u is None or u["email_verified_at"] is not None:
                return None
            st = repository.verify_token_stats(conn, user_id, 86400)
            if st["since_last"] is not None and st["since_last"] < RESEND_GAP_SECONDS:
                wait = int(RESEND_GAP_SECONDS - st["since_last"]) + 1
                raise RateLimited(f"Vui lòng đợi {wait} giây rồi gửi lại.", headers={"Retry-After": str(wait)})
            if st["in_window"] >= RESEND_PER_DAY:
                wait = max(1, int(st["until_free"] or 1) + 1)
                raise RateLimited("Bạn đã gửi tối đa 5 thư xác minh trong 24 giờ. Hãy thử lại sau.", headers={"Retry-After": str(wait)})
            issued = self._issue(conn, {"id": user_id, "email": u["email"]}, "verify", VERIFY_MINUTES)
            audit_service.record(conn, self.s, Actor(user_id, "user"), "auth.verify_resend", target_type="user", target_id=user_id)
            return issued

    # ----- dùng token -----
    def verify_email(self, raw_token: str) -> None:
        with self.engine.begin() as conn:
            uid = repository.consume_email_token(conn, security.hash_refresh_token(raw_token), "verify")
            if uid is None:
                raise InvalidToken("Liên kết không hợp lệ, đã dùng hoặc đã hết hạn")
            repository.activate_if_unverified(conn, uid)
            audit_service.record(conn, self.s, Actor(uid, "user"), "auth.email_verified", target_type="user", target_id=uid)

    def reset_password(self, raw_token: str, new_password: str, ip: str | None = None) -> None:
        pw_hash = security.hash_password(new_password)                # băm trước (tốn thời gian như nhau dù token đúng hay sai)
        with self.engine.begin() as conn:
            uid = repository.consume_email_token(conn, security.hash_refresh_token(raw_token), "reset")
            if uid is None:
                raise InvalidToken("Liên kết không hợp lệ, đã dùng hoặc đã hết hạn")
            repository.set_password(conn, uid, pw_hash)
            repository.bump_session_version(conn, uid)                # access token đã phát (kẻ đang giữ phiên) cũng chết ngay
            repository.delete_all(conn, uid)                          # đăng xuất mọi thiết bị
            repository.invalidate_email_tokens(conn, uid, "reset")
            repository.activate_if_unverified(conn, uid)
            audit_service.record(conn, self.s, Actor(uid, "user"), "auth.password_reset", target_type="user", target_id=uid, ip=ip)

    # ----- người dùng đã đăng nhập (T-072, T-073) -----
    def change_password(self, user_id: int, role: str, current: str, new: str, mfa_at: int | None, ip: str | None = None) -> TokenOut:
        """Đổi mật khẩu: kiểm mật khẩu hiện tại, lưu băm mới, thu hồi MỌI phiên (refresh token + access token cũ qua session_version),
        rồi cấp cặp token mới cho CHÍNH phiên này (giữ trạng thái TOTP). Mọi thứ cùng một transaction với audit."""
        from app.modules.auth.service import AuthService         # import muộn: tránh vòng (service dùng repository, không dùng file này)
        new_hash = security.hash_password(new)                  # băm trước, ngoài khóa hàng
        with self.engine.begin() as conn:
            stored = repository.password_hash_for_update(conn, user_id)
            if not security.verify_password(current, stored):
                raise WrongPassword("Mật khẩu hiện tại không đúng")
            if current == new:
                raise PasswordUnchanged("Mật khẩu mới phải khác mật khẩu hiện tại")
            repository.set_password(conn, user_id, new_hash)
            repository.bump_session_version(conn, user_id)
            repository.delete_all(conn, user_id)
            audit_service.record(conn, self.s, Actor(user_id, "user"), "auth.password_changed", target_type="user", target_id=user_id, ip=ip)
            mfa = datetime.fromtimestamp(mfa_at, tz=timezone.utc) if mfa_at else None
            return AuthService(self.s, self.engine).issue(conn, user_id, role, mfa)

    def logout_all_devices(self, user_id: int, ip: str | None = None) -> None:
        """Đăng xuất mọi thiết bị: xóa refresh token và vô hiệu access token đã phát (kể cả của phiên này)."""
        with self.engine.begin() as conn:
            repository.bump_session_version(conn, user_id)
            repository.delete_all(conn, user_id)
            audit_service.record(conn, self.s, Actor(user_id, "user"), "auth.logout_all", target_type="user", target_id=user_id, ip=ip)

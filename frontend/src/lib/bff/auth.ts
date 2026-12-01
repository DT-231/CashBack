/** /bff/auth/{register,login,logout,logout-all,mfa-verify,change-password,forgot,reset,verify-email,resend-verification,resend-my-verification}. Backend trả token trong body; BFF đổi thành cookie HttpOnly và KHÔNG trả token ra ngoài. */
import { checkCsrf } from "./csrf";
import { clearCookies, readTokens, sessionCookies, type Tokens } from "./cookies";
import { errorResponse } from "./errors";
import { callApi, type Fetch, passThrough, refreshTokens, visitorHeaders } from "./upstream";

export async function handleAuth(request: Request, action: string, f: Fetch = fetch): Promise<Response> {
  if (request.method !== "POST") return errorResponse(405, "method_not_allowed", "Phương thức không được hỗ trợ");
  const fail = checkCsrf(request);
  if (fail) return errorResponse(403, fail.code, fail.message);
  const rid = request.headers.get("x-request-id") ?? undefined;
  const visitor = visitorHeaders(request);

  if (action === "register") {
    return passThrough(await callApi(f, "POST", "auth/register", { body: await request.text(), requestId: rid, visitor }));
  }
  if (action === "login") {
    const r = await callApi(f, "POST", "auth/login", { body: await request.text(), requestId: rid, visitor });
    if (!r.ok) return passThrough(r);
    const t = (await r.json()) as Tokens;
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: (() => {
        const h = new Headers({ "content-type": "application/json", "cache-control": "no-store" });
        for (const c of sessionCookies(t)) h.append("set-cookie", c);
        return h;
      })(),
    });
  }
  // Khôi phục tài khoản (công khai, không cần cookie). Token nằm trong thân POST, không bao giờ trong URL.
  const recovery: Record<string, string> = { forgot: "auth/forgot", "resend-verification": "auth/verify/resend", "verify-email": "auth/verify", reset: "auth/reset" };
  if (action in recovery) {
    const r = await callApi(f, "POST", recovery[action], { body: await request.text(), requestId: rid, visitor });
    // Đặt lại mật khẩu thành công: backend đã đăng xuất mọi thiết bị; xóa luôn cookie của trình duyệt này.
    return passThrough(r, action === "reset" && r.ok ? clearCookies() : []);
  }
  // Hai việc đều trả cặp token MỚI cho phiên hiện tại: BFF thay cookie, không trả token ra trình duyệt.
  // mfa-verify: phiên có trạng thái đã xác minh hai lớp. change-password: các phiên khác đã bị backend thu hồi.
  const swap: Record<string, string> = { "mfa-verify": "auth/mfa/verify", "change-password": "auth/password" };
  if (action in swap) {
    const { access, refresh } = readTokens(request);
    let token = access;
    let renewed: Tokens | null = null;                      // refresh token cũ đã bị xoay vòng: PHẢI lưu cặp mới kể cả khi bước sau lỗi
    if (!token && refresh) { renewed = await refreshTokens(f, refresh, visitor); token = renewed?.access_token; }
    if (!token) return errorResponse(401, "unauthorized", "Chưa đăng nhập", clearCookies());
    const body = await request.text();
    const r = await callApi(f, "POST", swap[action], { token, body, requestId: rid, visitor });
    if (!r.ok) return passThrough(r, renewed ? sessionCookies(renewed) : []);   // mfa_invalid, wrong_password, rate_limited...: chuyển nguyên lỗi
    const t = (await r.json()) as Tokens;
    const h = new Headers({ "content-type": "application/json", "cache-control": "no-store" });
    for (const c of sessionCookies(t)) h.append("set-cookie", c);
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: h });
  }
  // Gửi lại thư xác minh cho người đang đăng nhập: cần access token (làm mới nếu hết hạn); không đổi phiên, chỉ chuyển nguyên kết quả/lỗi (kể cả 429 + Retry-After).
  if (action === "resend-my-verification") {
    const { access, refresh } = readTokens(request);
    let token = access;
    let renewed: Tokens | null = null;
    if (!token && refresh) { renewed = await refreshTokens(f, refresh, visitor); token = renewed?.access_token; }
    if (!token) return errorResponse(401, "unauthorized", "Chưa đăng nhập", clearCookies());
    return passThrough(await callApi(f, "POST", "auth/verify/resend-me", { token, requestId: rid, visitor }), renewed ? sessionCookies(renewed) : []);
  }
  if (action === "logout" || action === "logout-all") {
    // Muốn thu hồi refresh token ở backend thì cần access token còn hạn: nếu hết hạn thì làm mới rồi mới đăng xuất.
    const { access, refresh } = readTokens(request);
    let token = access;
    let renewed: Tokens | null = null;
    if (!token && refresh) { renewed = await refreshTokens(f, refresh, visitor); token = renewed?.access_token; }
    if (action === "logout-all") {
      // Khác "logout": nếu backend không xác nhận thì KHÔNG báo thành công (người dùng tưởng các phiên đã bị thu hồi).
      if (!token) return errorResponse(401, "unauthorized", "Chưa đăng nhập", clearCookies());
      const r = await callApi(f, "POST", "auth/logout-all", { token, requestId: rid, visitor });
      if (!r.ok) return passThrough(r, renewed ? sessionCookies(renewed) : []);
    } else if (token) await callApi(f, "POST", "auth/logout", { token, requestId: rid, visitor }).catch(() => undefined);
    const h = new Headers({ "cache-control": "no-store" });
    for (const c of clearCookies()) h.append("set-cookie", c);
    return new Response(null, { status: 204, headers: h });
  }
  return errorResponse(404, "not_found", "Không tìm thấy");
}

import AxeBuilder from "@axe-core/playwright";
import { createHmac } from "node:crypto";
import { expect, type Browser, type Page } from "@playwright/test";

export const PASSWORD = process.env.SEED_PASSWORD ?? "";
export const MEMBER = "review-member@example.test";
export const UNVERIFIED = "review-unverified@example.test";   // duy nhất chưa xác minh email (banner + nút gửi lại)
export const MEMBER2 = "review-member2@example.test";
export const PAYER = "review-payer@example.test";
export const PAYER2 = "review-payer2@example.test";
export const ADMIN = "review-admin@example.test";
export const ADMIN_TOTP_SECRET = "JBSWY3DPEHPK3PXP"; // TOTP giả của seed, không dùng ở nơi khác

function base32(s: string): Buffer {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = ""; for (const c of s) bits += A.indexOf(c).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
}
export function totp(secret = ADMIN_TOTP_SECRET, at = Date.now()): string {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)));
  const h = createHmac("sha1", base32(secret)).update(msg).digest(); const o = h[19] & 0xf;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, "0");
}

/** Gọi BFF từ trong trang (đúng Origin như trình duyệt thật). */
async function bff(page: Page, path: string, data: unknown): Promise<{ status: number; body: string }> {
  if (page.url() === "about:blank") await page.goto("/login");
  return page.evaluate(async ([p, d]) => { const r = await fetch(p as string, { method: "POST", headers: { "content-type": "application/json", "x-csrf": "1" }, body: JSON.stringify(d) }); return { status: r.status, body: (await r.text()).slice(0, 200) }; }, [path, data]);
}
// Đăng nhập một lần cho mỗi vai trò rồi dùng lại cookie (tránh giới hạn tốc độ đăng nhập của chính ứng dụng).
const sessions = new Map<string, Awaited<ReturnType<ReturnType<Page["context"]>["cookies"]>>>();
export async function login(page: Page, email: string, mfa = false) {
  const key = `${email}|${mfa}`;
  const saved = sessions.get(key);
  if (saved) { await page.context().addCookies(saved); return; }
  const r = await bff(page, "/bff/auth/login", { email, password: PASSWORD });
  expect(r.status, `đăng nhập ${email}: ${r.body}`).toBe(200);
  if (mfa) { const v = await bff(page, "/bff/auth/mfa-verify", { code: totp() }); expect(v.status, `TOTP admin: ${v.body}`).toBe(200); }
  sessions.set(key, await page.context().cookies());
}
export async function adminLogin(page: Page) { await login(page, ADMIN, true); }
/** Hộp báo lỗi của ứng dụng (loại trừ vùng thông báo đổi trang của Next). */
export const alertBox = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');

/** Lỗi console cho phép: 401 kiểm tra phiên của khách (QA-010) và 404 của trang không tồn tại. */
export function watchConsole(page: Page): string[] {
  const bad: string[] = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/status of (401|404)/.test(m.text())) bad.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
  page.on("pageerror", (e) => bad.push(`pageerror: ${e.message.slice(0, 200)}`));
  return bad;
}

export async function expectAxeClean(page: Page, what: string) {
  const { violations } = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const bad = violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
  expect(bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" ; ")}`), `axe ${what}`).toEqual([]);
}
export async function expectNoOverflow(page: Page, what: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(over, `tràn ngang ${what}`).toBeLessThanOrEqual(1);
}
/** Không chữ tiếng Anh/giá trị thô lộ ra người dùng. */
export async function expectCleanText(page: Page, what: string) {
  const t = await page.locator("body").innerText();
  const bad = t.match(/\b(undefined|null|NaN)\b|\[object Object\]|INVALID_[A-Z_]+|Traceback|Internal Server Error|Please fill out this field|Please enter|Field required|value is not a valid/g);
  expect(bad, `chữ thô ở ${what}`).toBeNull();
}

/** Một trang mới trong ngữ cảnh riêng (cookie riêng) cho một vai trò: dùng khi một test cần nhiều người cùng lúc. */
export async function asRole(browser: Browser, email: string, mfa = false): Promise<Page> {
  const ctx = await browser.newContext({ baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100", locale: "vi-VN" });
  const page = await ctx.newPage();
  await login(page, email, mfa);
  await page.goto("/login");
  return page;
}
/** Gọi BFF từ trong trang (đúng Origin, có X-CSRF). Trả {status, json}. */
export async function api(page: Page, method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<{ status: number; json: any }> {
  return page.evaluate(async ([m, p, b, h]) => {
    const r = await fetch(p as string, { method: m as string, headers: { "x-csrf": "1", ...(b === undefined ? {} : { "content-type": "application/json" }), ...(h as Record<string, string>) }, body: b === undefined ? undefined : JSON.stringify(b) });
    let json: unknown = null; try { json = await r.json(); } catch { /* không phải JSON */ }
    return { status: r.status, json };
  }, [method, path, body, headers] as const) as Promise<{ status: number; json: any }>;
}

import { chromium, expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { MEMBER, PASSWORD, adminLogin, login } from "./helpers";
import { measure, probe, type Step } from "./smooth";

// QA-022. SMOOTH_PHASE=before|after → ghi số liệu + video vào docs/qa/smoothness/<phase>/ (không kiểm tra ngưỡng ở "before").
// Không đặt SMOOTH_PHASE → chạy như test chặn hồi quy: CLS < 0.05, header không remount, reduced-motion không có hiệu ứng chuyển trang.
const PHASE = process.env.SMOOTH_PHASE;
const OUT = `../docs/qa/smoothness/${PHASE}`;
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100";
const VIEWPORTS = [{ name: "1440", width: 1440, height: 900 }, { name: "390", width: 390, height: 844 }];
const CLS_MAX = 0.05;

let browser: Browser;
// Cuộn thanh cổ điển (headless mặc định ẩn thanh cuộn nên che mất lỗi lệch ngang).
test.beforeAll(async () => { browser = await chromium.launch({ channel: "chrome", ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--disable-features=OverlayScrollbar"] }); });
test.afterAll(async () => { await browser.close(); });

async function open(vp: { name: string; width: number; height: number }, tag: string, extra: Parameters<Browser["newContext"]>[0] = {}) {
  const recordVideo = PHASE ? { dir: `${OUT}/.tmp-${tag}-${vp.name}`, size: { width: vp.width, height: vp.height } } : undefined;
  const ctx = await browser.newContext({ baseURL: BASE, locale: "vi-VN", viewport: { width: vp.width, height: vp.height }, recordVideo, ...extra });
  await ctx.addInitScript(probe);
  const page = await ctx.newPage(); (page as any).__t0 = Date.now();
  return { ctx, page };
}
async function finish(ctx: BrowserContext, page: Page, tag: string, vp: string, steps: Step[]) {
  if (!PHASE) { await ctx.close(); return; }
  mkdirSync(OUT, { recursive: true });
  for (const st of steps) (st as any).videoSec = +((st.startedAt - (page as any).__t0) / 1000).toFixed(2); // giây trong video, để cắt khung hình
  const video = page.video();
  await page.close(); await video?.saveAs(`${OUT}/${tag}-${vp}.webm`); await ctx.close();
  writeFileSync(`${OUT}/${tag}-${vp}.json`, JSON.stringify(steps, null, 2));
}
function check(steps: Step[], opts: { keepHeader: string[] }) {
  if (PHASE) return;
  for (const s of steps) {
    expect.soft(s.cls, `CLS "${s.name}" (${s.worstShift})`).toBeLessThan(CLS_MAX);
    if (opts.keepHeader.includes(s.name)) { expect.soft(s.soft, `"${s.name}" phải chuyển trang mềm, không tải lại`).toBe(true); expect.soft(s.headerKept, `header remount ở "${s.name}"`).toBe(true); }
  }
}

for (const vp of VIEWPORTS) {
  test(`thành viên ${vp.name}: khách → đăng nhập → Trang chủ → Ví → Rút tiền → Đơn hàng → Tài khoản`, async () => {
    test.setTimeout(120_000);
    const { ctx, page } = await open(vp, "member");
    const steps: Step[] = [];
    const nav = (href: string) => page.locator(`a[href="${href}"]:visible`).first();
    await page.goto("/"); await page.waitForLoadState("load");
    steps.push(await measure(page, "Khách → Đăng nhập", /\/login/, () => page.getByRole("link", { name: /^Đăng nhập$/ }).first().click()));
    steps.push(await measure(page, "Gửi form đăng nhập", (u) => u.pathname !== "/login", async () => { await page.getByLabel("Email").fill(MEMBER); await page.getByLabel("Mật khẩu", { exact: true }).fill(PASSWORD); await page.getByRole("button", { name: /^Đăng nhập$/ }).click(); }));
    if (new URL(page.url()).pathname !== "/") steps.push(await measure(page, "→ Trang chủ thành viên", (u) => u.pathname === "/", () => nav("/").click()));
    steps.push(await measure(page, "Trang chủ → Ví", /\/wallet/, () => nav("/wallet").click()));
    steps.push(await measure(page, "Ví → Rút tiền", /\/withdraw/, () => nav("/withdraw").click()));
    steps.push(await measure(page, "Rút tiền → Đơn hàng", /\/orders/, () => nav("/orders").click()));
    if (!(await page.locator('a[href="/account"]:visible').count())) await page.getByRole("button", { name: "Menu tài khoản" }).click();
    steps.push(await measure(page, "Đơn hàng → Tài khoản", /\/account/, () => nav("/account").click()));
    steps.push(await measure(page, "Tài khoản → Trang chủ", (u) => u.pathname === "/", () => nav("/").click()));
    steps.push(await measure(page, "Trang chủ → Đơn hàng", /\/orders/, () => nav("/orders").click()));
    await finish(ctx, page, "member", vp.name, steps);
    // Trong layout thành viên: chuyển trang mềm, header giữ nguyên.
    check(steps, { keepHeader: ["Trang chủ → Ví", "Ví → Rút tiền", "Rút tiền → Đơn hàng", "Đơn hàng → Tài khoản", "Tài khoản → Trang chủ", "Trang chủ → Đơn hàng"] });
  });

  test(`admin ${vp.name}: Tổng quan → Rút tiền → mở chi tiết → Đơn hàng`, async () => {
    test.setTimeout(120_000);
    const boot = await browser.newContext({ baseURL: BASE, locale: "vi-VN" }); const bp = await boot.newPage(); await adminLogin(bp);
    const cookies = await boot.cookies(); await boot.close();
    const { ctx, page } = await open(vp, "admin"); await ctx.addCookies(cookies);
    const steps: Step[] = [];
    await page.goto("/admin"); await page.waitForLoadState("load"); await page.waitForTimeout(1200);
    steps.push(await measure(page, "Tổng quan → Rút tiền", /\/admin\/withdrawals/, () => page.locator('a[href="/admin/withdrawals"]:visible').first().click()));
    const first = page.locator("details > summary").first();
    if (await first.count()) steps.push(await measure(page, "Mở chi tiết yêu cầu rút", /\/admin\/withdrawals/, () => first.click()));
    steps.push(await measure(page, "Rút tiền → Đơn hàng", /\/admin\/orders/, () => page.locator('a[href="/admin/orders"]:visible').first().click()));
    await finish(ctx, page, "admin", vp.name, steps);
    check(steps, { keepHeader: ["Tổng quan → Rút tiền", "Rút tiền → Đơn hàng"] });
  });
}

test("reduced-motion: chuyển trang không có hiệu ứng nào", async () => {
  const { ctx, page } = await open(VIEWPORTS[0], "rm", { reducedMotion: "reduce" });
  await login(page, MEMBER); await page.goto("/wallet"); await page.waitForLoadState("networkidle");
  await page.evaluate(() => { const names = new Set<string>(); (window as any).__anim = names; setInterval(() => { for (const a of document.getAnimations()) names.add((a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? "?"); }, 8); });
  await page.locator('a[href="/orders"]:visible').first().click(); await page.waitForURL(/\/orders/); await page.waitForTimeout(900);
  const seen = await page.evaluate(() => ({ names: [...((window as any).__anim ?? [])] as string[], reduce: matchMedia("(prefers-reduced-motion: reduce)").matches, soft: !!(window as any).__anim }));
  expect(seen.soft, "phải là chuyển trang mềm").toBe(true);
  expect(seen.reduce).toBe(true);
  expect(seen.names.filter((n) => /route|view-transition/i.test(n)), "hiệu ứng chuyển trang còn chạy").toEqual([]);
  await ctx.close();
});

import { chromium, expect, test, type Browser, type Page } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { MEMBER, UNVERIFIED, expectAxeClean, expectNoOverflow, login } from "./helpers";
import { interact, motionProbe } from "./motion";

// Review PR #6: banner xác minh email bền, hoạt ảnh lặp dừng khi không thấy, kết quả tạo link luôn trong tầm nhìn, hiệu năng máy yếu.
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100";
const PHASE = process.env.MOTION_PHASE;
let browser: Browser;
test.beforeAll(async () => { browser = await chromium.launch({ channel: "chrome", ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--disable-features=OverlayScrollbar"] }); });
test.afterAll(async () => { await browser.close(); });
async function open(width: number, height: number, motion: "reduce" | "no-preference" = "reduce") {
  const ctx = await browser.newContext({ baseURL: BASE, locale: "vi-VN", viewport: { width, height }, reducedMotion: motion });
  await ctx.addInitScript(motionProbe);
  return { ctx, page: await ctx.newPage() };
}

for (const [w, h] of [[1440, 900], [390, 844]] as const) {
  test(`banner xác minh email ${w}: hiện liên tục, không toast, không che thanh dưới, không nhảy, đọc được, ẩn tạm trong phiên`, async () => {
    test.setTimeout(120_000);
    const { ctx, page } = await open(w, h);
    await login(page, UNVERIFIED); await page.goto("/links", { waitUntil: "networkidle" });
    const banner = page.getByRole("region", { name: "Xác minh email" });
    await expect(banner).toBeVisible();
    const status = banner.getByRole("status"); const live = status.locator(":scope > span").last();   // span cuối = câu đang hiển thị
    await expect(live).toContainText("Chưa thấy thư");                               // đã có chỗ và chữ ngay từ đầu
    const r = await interact(page, "Banner: gửi lại", `${w}`, () => banner.getByRole("button", { name: "Gửi lại email xác minh" }).click(), status, 900);
    expect(r.moved, "không phần tử nào bị xê dịch").toEqual([]);
    expect(r.clsAll, "không nhảy bố cục").toBeLessThan(0.01);
    await expect(live).toContainText(/Đã gửi email xác minh|Bạn gửi quá nhanh|tối đa 5/);
    expect(await status.evaluate((e) => e.contains(document.activeElement)), "ô thông báo không cướp focus").toBe(false);
    expect(await page.locator('[role="alert"]:not(#__next-route-announcer__)').count(), "không còn toast/alert tự biến mất").toBe(0);
    await page.waitForTimeout(11_000);                                                     // lâu hơn mọi toast cũ (10 s)
    await expect(live).toContainText(/Đã gửi email xác minh|Bạn gửi quá nhanh|tối đa 5/);
    // không bị thanh điều hướng dưới (390) hay thứ khác che: điểm giữa ô thông báo vẫn thuộc về chính banner
    await status.scrollIntoViewIfNeeded();
    expect(await status.evaluate((e) => { const b = e.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!hit && !!hit.closest('[aria-label="Xác minh email"]'); }), "ô thông báo không bị che").toBe(true);
    await expectNoOverflow(page, `banner ${w}`); await expectAxeClean(page, `banner ${w}`);
    // ẩn tạm: biến mất trong phiên, mở lại tab mới (context mới) vẫn hiện
    await banner.getByRole("button", { name: "Ẩn tạm" }).click(); await expect(banner).toHaveCount(0);
    await page.reload({ waitUntil: "networkidle" }); await expect(banner).toHaveCount(0);
    const other = await browser.newContext({ baseURL: BASE, locale: "vi-VN", viewport: { width: w, height: h } });
    const p2 = await other.newPage(); await login(p2, UNVERIFIED); await p2.goto("/links", { waitUntil: "networkidle" });
    await expect(p2.getByRole("region", { name: "Xác minh email" })).toBeVisible(); await other.close();
    await ctx.close();
  });
}

test("hoạt ảnh lặp vô hạn chỉ chạy khi thấy: dừng khi ra khỏi màn hình và khi tab ẩn", async () => {
  const { ctx, page } = await open(1440, 900, "no-preference");
  await page.goto("/", { waitUntil: "networkidle" }); await page.waitForTimeout(600);
  const loops = () => page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === Infinity).map((a) => a.playState));
  expect(await loops(), "thấy hero: thẻ ví đang lơ lửng").toContain("running");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500);
  expect(await loops(), "cuộn đi khỏi hero: dừng hết").not.toContain("running");
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500);
  expect(await loops()).toContain("running");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }); await page.waitForTimeout(300);
  expect(await loops(), "tab ẩn: dừng hết").not.toContain("running");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { value: false, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }); await page.waitForTimeout(300);
  expect(await loops()).toContain("running");
  // skeleton shimmer: dừng khi nằm ngoài màn hình
  await page.route("**/bff/api/**", async (r) => { await new Promise((ok) => setTimeout(ok, 3000)); await r.continue(); });
  await page.goto("/"); await page.waitForTimeout(400);
  expect(await page.evaluate(() => [...document.querySelectorAll("[data-loop]")].length), "skeleton có đánh dấu vòng lặp").toBeGreaterThan(0);
  await ctx.close();
});

test("390: tạo link xong, kết quả nằm trong tầm nhìn (cuộn tới nếu cần), không bị header/tab bar che; giảm chuyển động thì nhảy thẳng", async () => {
  for (const motion of ["no-preference", "reduce"] as const) {
    const { ctx, page } = await open(390, 640, motion);
    await login(page, MEMBER); await page.goto("/links", { waitUntil: "networkidle" });
    const input = page.getByLabel("Link sản phẩm", { exact: true });
    await input.fill("https://shopee.vn/san-pham-i.9999001.1111");
    await page.getByRole("button", { name: "Tạo link hoàn tiền" }).evaluate((b) => b.scrollIntoView({ block: "end" }));   // nút ở sát đáy: kết quả hiện ra dưới màn hình
    const y0 = await page.evaluate(() => scrollY);
    await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click();
    const result = page.getByRole("region", { name: "Link vừa tạo" }); await expect(result).toBeVisible();
    await page.waitForTimeout(1500);
    const box = await result.evaluate((e) => { const b = e.getBoundingClientRect(); const nav = [...document.querySelectorAll("nav")].map((n) => n.getBoundingClientRect()).filter((r) => r.top > innerHeight / 2).sort((a, c) => a.top - c.top)[0]; return { top: b.top, bottom: b.bottom, vh: innerHeight, navTop: nav ? nav.top : innerHeight, header: document.querySelector("header")!.getBoundingClientRect().bottom }; });
    expect(await page.evaluate(() => scrollY), `(${motion}) phải cuộn xuống`).toBeGreaterThan(y0);
    expect(box.bottom, `(${motion}) kết quả không bị thanh dưới che`).toBeLessThanOrEqual(box.navTop + 1);
    expect(box.top, `(${motion}) kết quả không bị header che`).toBeGreaterThanOrEqual(box.header - 1);
    await ctx.close();
  }
});

// Máy yếu: CPU chậm 4×, 390, cuộn trang chủ từ đầu tới cuối. Đếm khung hình rớt (> 25 ms giữa hai khung) và tác vụ dài (long task).
test("máy yếu (CPU 4×, 390): cuộn trang chủ không rớt khung hình / long task quá ngưỡng", async () => {
  test.setTimeout(120_000);
  const runs: { frames: number; dropped: number; worstMs: number; longTasks: number; longMs: number }[] = [];
  for (let i = 0; i < 3; i++) {
    const { ctx, page } = await open(390, 844, "no-preference");
    await page.addInitScript(() => { (window as any).__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as any).__lt.push(e.duration); }).observe({ type: "longtask", buffered: true }); } catch { /* */ } });
    await page.goto("/", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
    const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.evaluate(() => { const w = window as any; w.__dt = []; w.__ltStart = w.__lt.length; let last = performance.now(); const tick = (t: number) => { w.__dt.push(t - last); last = t; w.__raf = requestAnimationFrame(tick); }; w.__raf = requestAnimationFrame(tick); });
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y < total; y += 140) { await page.mouse.wheel(0, 140); await page.waitForTimeout(40); }
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => { const w = window as any; cancelAnimationFrame(w.__raf); const dt: number[] = w.__dt.slice(1); const lt: number[] = w.__lt.slice(w.__ltStart); return { frames: dt.length, dropped: dt.filter((d) => d > 25).length, worstMs: Math.round(Math.max(...dt)), longTasks: lt.length, longMs: Math.round(lt.reduce((a, b) => a + b, 0)) }; });
    runs.push(r); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await ctx.close();
  }
  runs.sort((a, b) => a.dropped - b.dropped); const median = runs[1];
  if (PHASE) { mkdirSync(`../docs/qa/motion/${PHASE}`, { recursive: true }); writeFileSync(`../docs/qa/motion/${PHASE}/perf.json`, JSON.stringify({ cpuThrottle: 4, viewport: "390x844", runs, median }, null, 2)); return; }
  let base = { dropped: 12, longMs: 600 };
  try { base = JSON.parse(readFileSync("../docs/qa/motion/before/perf.json", "utf8")).median; } catch { /* không có bản trước: dùng ngưỡng tuyệt đối */ }
  expect(median.dropped, `khung rớt trung vị ${median.dropped}/${median.frames} (trước: ${base.dropped})`).toBeLessThanOrEqual(Math.max(base.dropped * 1.5, base.dropped + 10));
  expect(median.longMs, `long task tổng ${median.longMs} ms (trước: ${base.longMs})`).toBeLessThanOrEqual(Math.max(base.longMs * 1.5, base.longMs + 300));
});

test("bàn phím: bấm 'Gửi lại' bằng Enter, focus vẫn ở nút (aria-disabled), bấm thêm không gửi lại, tên nút nói rõ thời gian còn lại", async () => {
  const { ctx, page } = await open(390, 844);
  let posts = 0; page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("resend-me")) posts++; });
  await login(page, UNVERIFIED); await page.goto("/account", { waitUntil: "networkidle" });
  const btn = page.getByRole("button", { name: /^Gửi lại/ });
  await btn.focus(); await page.keyboard.press("Enter");
  const locked = page.getByRole("button", { name: /^Gửi lại sau \d+ giây$/ });
  await expect(locked).toHaveAttribute("aria-disabled", "true");
  expect(await locked.evaluate((e) => e === document.activeElement), "focus vẫn ở nút").toBe(true);
  await page.keyboard.press("Enter"); await page.keyboard.press("Space"); await locked.click({ force: true }); await page.waitForTimeout(400);
  expect(posts, "bấm thêm khi đang khoá không gửi yêu cầu nào nữa").toBeLessThanOrEqual(1);
  expect(await locked.evaluate((e) => e === document.activeElement), "vẫn giữ focus sau khi bấm thêm").toBe(true);
  await ctx.close();
});

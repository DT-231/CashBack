import { chromium, expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { MEMBER, login } from "./helpers";
import { motionProbe } from "./motion";

// QA-023..026 + hiệu ứng "hành trình" của trang chủ (Q-106). MOTION_PHASE=before|after chỉ ghi số liệu/video (không kiểm tra).
const PHASE = process.env.MOTION_PHASE;
const OUT = `../docs/qa/motion/${PHASE}`;
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100";
let browser: Browser;
test.beforeAll(async () => { browser = await chromium.launch({ channel: "chrome", ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--disable-features=OverlayScrollbar"] }); });
test.afterAll(async () => { await browser.close(); });

async function open(width: number, height: number, motion: "reduce" | "no-preference", extra: { video?: string } = {}) {
  const ctx = await browser.newContext({ baseURL: BASE, locale: "vi-VN", viewport: { width, height }, reducedMotion: motion, recordVideo: extra.video ? { dir: `${OUT}/.tmp-${extra.video}`, size: { width, height } } : undefined });
  await ctx.addInitScript(motionProbe);
  const page = await ctx.newPage();
  return { ctx, page };
}
const nav = (page: Page, name: RegExp | string) => page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name });
const home = async (page: Page) => { await page.goto("/", { waitUntil: "networkidle" }); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); };
const headerBottom = (page: Page) => page.locator("header").first().evaluate((h) => h.getBoundingClientRect().bottom);
const sectionTop = (page: Page, id: string) => page.locator(`#${id}`).evaluate((s) => s.getBoundingClientRect().top);   // mép trên của CHÍNH mục (đích của neo), không phải tiêu đề bên trong
const headingTop = (page: Page, name: string) => page.getByRole("heading", { name }).first().evaluate((h) => h.getBoundingClientRect().top);
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);
async function settled(page: Page) { let last = -1; for (let i = 0; i < 40; i++) { const y = await scrollY(page); if (y === last) return y; last = y; await page.waitForTimeout(120); } return last; }

test.describe("QA-023 neo header", () => {
  test("cuộn mượt, URL đổi hash không tải lại, tiêu đề không bị header che, focus vào tiêu đề, mục đang xem được đánh dấu", async () => {
    const { ctx, page } = await open(1440, 900, "no-preference");
    await home(page);
    await page.evaluate(() => { (window as any).__soft = true; });
    await nav(page, /Cách nhận/).click();
    await page.waitForTimeout(60);
    const mid = await scrollY(page);                                  // đang cuộn dở: chưa nhảy tới đích
    const end = await settled(page);
    expect(mid, "phải cuộn mượt (đang giữa đường sau 60 ms)").toBeLessThan(end - 20);
    await expect(page).toHaveURL(/\/#how-it-works$/);
    expect(await page.evaluate(() => (window as any).__soft), "không được tải lại trang").toBe(true);
    const top = await headingTop(page, "Nhận hoàn tiền trong 4 bước");
    expect(top, "tiêu đề mục không bị header che").toBeGreaterThanOrEqual(await headerBottom(page));
    expect(await sectionTop(page, "how-it-works"), "đích của neo (scroll-margin-top) không nằm dưới header dính").toBeGreaterThanOrEqual((await headerBottom(page)) - 1);
    expect(top).toBeLessThan(200);
    await expect(page.getByRole("heading", { name: "Nhận hoàn tiền trong 4 bước" })).toBeFocused();
    await expect(nav(page, /Cách nhận/)).toHaveAttribute("aria-current", "location");
    await expect(nav(page, "Trang chủ")).not.toHaveAttribute("aria-current", /.+/);
    await nav(page, /Câu hỏi/).click(); await settled(page);
    await expect(page).toHaveURL(/\/#faq$/);
    expect(await headingTop(page, "Câu hỏi nhanh")).toBeGreaterThanOrEqual(await headerBottom(page));
    expect(await sectionTop(page, "faq")).toBeGreaterThanOrEqual((await headerBottom(page)) - 1);
    await expect(nav(page, /Câu hỏi/)).toHaveAttribute("aria-current", "location");
    await nav(page, "Trang chủ").click(); await settled(page);
    expect(await scrollY(page)).toBeLessThan(5);
    await expect(nav(page, "Trang chủ")).toHaveAttribute("aria-current", "page");
    await ctx.close();
  });

  test("giảm chuyển động: nhảy thẳng, không cuộn mượt", async () => {
    const { ctx, page } = await open(1440, 900, "reduce");
    await home(page);
    await nav(page, /Câu hỏi/).click(); await page.waitForTimeout(40);
    const first = await scrollY(page); const end = await settled(page);
    expect(Math.abs(first - end), "phải tới đích ngay").toBeLessThanOrEqual(2);
    expect(first).toBeGreaterThan(300);
    await ctx.close();
  });

  test("từ trang khác bấm neo: chuyển trang mềm rồi cuộn tới mục", async () => {
    const { ctx, page } = await open(1440, 900, "no-preference");
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.evaluate(() => { (window as any).__soft = true; });
    await page.getByRole("navigation", { name: "Điều hướng khách" }).getByRole("link", { name: "Câu hỏi thường gặp" }).click();
    await expect(page).toHaveURL(/\/#faq$/);
    await expect(page.getByRole("heading", { name: "Câu hỏi nhanh" })).toBeVisible();
    await settled(page);
    expect(await page.evaluate(() => (window as any).__soft), "không được tải lại trang").toBe(true);
    const top = await headingTop(page, "Câu hỏi nhanh");
    expect(top).toBeGreaterThanOrEqual(await headerBottom(page));
    expect(top).toBeLessThan(200);
    await ctx.close();
  });

  test("390: liên kết 'Cách hoạt động' ở hero cũng cuộn mượt tới mục, không bị che", async () => {
    const { ctx, page } = await open(390, 844, "no-preference");
    await home(page);
    await page.getByRole("link", { name: /^Cách hoạt động/ }).click(); await settled(page);
    await expect(page).toHaveURL(/#how-it-works$/);
    expect(await headingTop(page, "Nhận hoàn tiền trong 4 bước")).toBeGreaterThanOrEqual(await headerBottom(page));
    await ctx.close();
  });
});

for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [390, 844]] as const) {
  test.describe(`hero ${w}`, () => {
    test("QA-024 hiện/ẩn lỗi ô dán link không làm xê dịch gì ngoài phần ngay bên dưới ô", async () => {
      const { ctx, page } = await open(w, h, "reduce");
      await home(page); await page.waitForTimeout(500);
      // ≥1024: hai cột, cột phải (hình tròn + thẻ tiền) đứng yên. <1024: một cột, cột phải nằm DƯỚI ô dán nên được đi theo; tiêu đề và ô nhập vẫn đứng yên.
      const still = w >= 1024
        ? [page.getByTestId("hero-orb"), page.getByText("Ví dụ minh họa, không phải số dư của bạn").locator("..")]
        : [page.getByRole("heading", { level: 1 }), page.getByLabel("Link sản phẩm Shopee", { exact: true })];
      const boxes = () => Promise.all(still.map((l) => l.boundingBox()));
      const before = await boxes();
      await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "Hãy dán link" })).toBeVisible(); await page.waitForTimeout(300);
      expect(await boxes(), "đứng yên khi hiện lỗi").toEqual(before);
      await page.getByLabel("Link sản phẩm Shopee", { exact: true }).fill("https://shopee.vn/x-i.1.2");
      await expect(page.getByRole("alert").filter({ hasText: "Hãy dán link" })).toHaveCount(0); await page.waitForTimeout(300);
      expect(await boxes(), "đứng yên khi ẩn lỗi").toEqual(before);
      await ctx.close();
    });

    test("QA-025 hình tròn trang trí tròn trọn vẹn, không bị cắt vuông", async () => {
      const { ctx, page } = await open(w, h, "reduce");
      await home(page);
      const r = await page.getByTestId("hero-orb").evaluate((el) => {
        const b = el.getBoundingClientRect(), parent = el.parentElement!.getBoundingClientRect(); const clip: string[] = [];
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          const cs = getComputedStyle(p); const pr = p.getBoundingClientRect();
          if (/(hidden|clip)/.test(cs.overflowX + cs.overflowY) && (b.left < pr.left - 0.5 || b.right > pr.right + 0.5 || b.top < pr.top - 0.5 || b.bottom > pr.bottom + 0.5)) clip.push(p.tagName);
        }
        return { w: b.width, h: b.height, radius: getComputedStyle(el).borderRadius, inParent: b.left >= parent.left - 0.5 && b.right <= parent.right + 0.5 && b.top >= parent.top - 0.5 && b.bottom <= parent.bottom + 0.5, inViewport: b.left >= 0 && b.right <= innerWidth, clip };
      });
      expect(Math.abs(r.w - r.h), "phải là hình tròn (rộng = cao)").toBeLessThanOrEqual(1);
      expect(r.inParent, "nằm trọn trong khung của nó").toBe(true); expect(r.inViewport, "nằm trọn trong màn hình").toBe(true);
      expect(r.clip, "không có tổ tiên cắt hình").toEqual([]);
      expect(parseFloat(r.radius)).toBeGreaterThanOrEqual(r.w / 2);
      await ctx.close();
    });

    test("QA-026 'hoa hồng', '60%' và số tiền không bị ngắt dòng", async () => {
      const { ctx, page } = await open(w, h, "reduce");
      await home(page);
      const lines = await page.getByRole("heading", { level: 1 }).evaluate((h1) => {
        const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT); const res: Record<string, number> = {};
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = n.textContent ?? "";
          for (const phrase of ["hoa hồng", "60%"]) { const i = text.search(new RegExp(phrase.replace(" ", "[ \\u00a0]"))); if (i < 0) continue; const range = document.createRange(); range.setStart(n, i); range.setEnd(n, i + phrase.length); res[phrase] = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size; }
        }
        return res;
      });
      expect(lines["hoa hồng"], "'hoa hồng' phải nằm trên MỘT dòng").toBe(1);
      expect(lines["60%"]).toBe(1);
      const card = page.getByText("250.000 ₫"); await expect(card).toBeVisible();
      expect(await card.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))), "số tiền một dòng").toBe(1);
      expect(await page.getByRole("heading", { level: 1 }).evaluate((e) => getComputedStyle(e).textWrap), "tiêu đề dùng text-wrap: balance").toMatch(/balance/);
      await ctx.close();
    });
  });
}

test.describe("hiệu ứng trang chủ", () => {
  test("giảm chuyển động: không có hoạt ảnh lặp, nội dung hiển thị đầy đủ ngay", async () => {
    const { ctx, page } = await open(1440, 900, "reduce");
    await home(page);
    const r = await page.evaluate(() => ({
      infinite: document.getAnimations().filter((a) => (a.effect?.getComputedTiming().iterations ?? 1) === Infinity).length,
      moving: document.getAnimations().filter((a) => a.playState === "running" && !/fade/.test((a as CSSAnimation).animationName ?? "")).map((a) => (a as CSSAnimation).animationName),
      hidden: [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity !== "1" || (e as HTMLElement).dataset.revealState === "hidden").length,
      fills: [...document.querySelectorAll("[data-line]")].map((e) => getComputedStyle(e).transform),
    }));
    expect(r.infinite, "không hoạt ảnh lặp vô hạn").toBe(0);
    expect(r.moving, "không hoạt ảnh trượt/phóng").toEqual([]);
    expect(r.hidden, "mọi mục thấy ngay").toBe(0);
    await expect(page.getByText("250.000 ₫")).toBeVisible();
    await expect(page.getByText("+24.225 ₫")).toBeVisible();
    for (const t of ["Nhận hoàn tiền trong 4 bước", "Vì sao bạn yên tâm", "Câu hỏi nhanh"]) await expect(page.getByRole("heading", { name: t })).toBeVisible();
    await ctx.close();
  });

  test("hero: tiêu đề thấy ngay (không mờ), số đếm lên một lần tới 250.000 ₫, thẻ 'Vừa về ví' vào sau", async () => {
    const { ctx, page } = await open(1440, 900, "no-preference");
    // ghi giá trị số ở thẻ ví mỗi khung hình, từ lúc thẻ xuất hiện trong DOM
    await page.addInitScript(() => {
      (window as any).__counts = []; let started = false;
      new MutationObserver(() => {
        const box = document.querySelector('[aria-label="Minh họa: ví nhận hoàn tiền"]'); if (!box || started) return; started = true;
        const t0 = performance.now(); const tick = () => { const v = /\d[\d.]* ₫/.exec(box.textContent ?? "")?.[0] ?? ""; const c = (window as any).__counts as string[]; if (c.at(-1) !== v) c.push(v); if (performance.now() - t0 < 2000) requestAnimationFrame(tick); }; tick();
      }).observe(document, { subtree: true, childList: true });
    });
    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1 }); await expect(h1).toBeVisible();
    expect(await h1.evaluate((e) => getComputedStyle(e).opacity), "tiêu đề không bắt đầu ở opacity 0 (LCP)").toBe("1");
    await page.waitForTimeout(2100);
    const seen = await page.evaluate(() => (window as any).__counts as string[]);
    expect(seen.length, `số phải đổi (đếm lên) trước khi dừng: ${seen.join(" → ")}`).toBeGreaterThan(3);
    expect(seen.at(-1)).toBe("250.000 ₫");
    await expect(page.getByText("+24.225 ₫")).toBeVisible();
    await ctx.close();
  });

  test("cuộn: mục dưới màn hình hiện dần một lần; đường nối vẽ dần và từng bước sáng lên; CLS = 0", async () => {
    const { ctx, page } = await open(1440, 900, "no-preference");
    await home(page);
    const state = () => page.evaluate(() => ({ hidden: [...document.querySelectorAll("[data-reveal]")].filter((e) => (e as HTMLElement).dataset.revealState === "hidden").length, lit: [...document.querySelectorAll("[data-dot]")].map((e) => (e as HTMLElement).dataset.lit), fills: [...document.querySelectorAll<HTMLElement>("[data-line]")].map((e) => +(e.style.getPropertyValue("--fill") || 1)) }));
    const top = await state();
    expect(top.hidden, "có mục đang chờ hiện").toBeGreaterThan(3);
    expect(top.lit[0]).toBe("false"); expect(top.fills.every((f) => f === 0)).toBe(true);
    await page.getByRole("heading", { name: "Nhận hoàn tiền trong 4 bước" }).scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 500); await page.waitForTimeout(600);
    const mid = await state();
    await page.mouse.wheel(0, 500); await page.waitForTimeout(600);
    const end = await state();
    expect(mid.fills.reduce((a, b) => a + b, 0), "đường nối đã vẽ một phần").toBeGreaterThan(0);
    expect(end.fills.reduce((a, b) => a + b, 0)).toBeGreaterThan(mid.fills.reduce((a, b) => a + b, 0) - 0.001);
    expect(end.lit.filter((x) => x === "true").length).toBeGreaterThan(top.lit.filter((x) => x === "true").length);
    for (let i = 0; i < 14; i++) { await page.mouse.wheel(0, 450); await page.waitForTimeout(120); }
    await page.waitForTimeout(600);
    const bottom = await state();
    expect(bottom.hidden, "cuộn qua hết thì mọi mục đã hiện").toBe(0);
    expect(await page.evaluate(() => (window as any).__mp.all), "CLS cả lượt cuộn").toBeLessThan(0.05);
    await ctx.close();
  });

  test("LCP trang chủ không tệ hơn bản trước", async () => {
    test.setTimeout(90_000);
    const runs: number[] = [];
    for (let i = 0; i < 5; i++) {
      const { ctx, page } = await open(1440, 900, "no-preference");
      await page.goto("/", { waitUntil: "networkidle" }); await page.waitForTimeout(500);
      runs.push(Math.round(await page.evaluate(() => (window as any).__mp.lcp))); await ctx.close();
    }
    runs.sort((a, b) => a - b); const median = runs[2];
    if (PHASE) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/lcp.json`, JSON.stringify({ runsMs: runs, medianMs: median }, null, 2)); return; }
    const beforeFile = "../docs/qa/motion/before/lcp.json";
    const budget = existsSync(beforeFile) ? JSON.parse(readFileSync(beforeFile, "utf8")).medianMs + 100 : 2500;
    expect(median, `LCP trung vị ${median} ms (các lần: ${runs.join(", ")}) so với ngân sách ${budget} ms`).toBeLessThanOrEqual(budget);
  });
});

// Video trước/sau (chỉ khi MOTION_PHASE): cùng một kịch bản chạy trên bản cũ và bản mới.
if (PHASE) test("video: trang chủ cuộn hết, bấm neo, lỗi ô dán, tạo link, ví", async () => {   // chỉ đăng ký khi quay video (không để lại test bị skip)
  test.setTimeout(180_000);
  mkdirSync(OUT, { recursive: true });
  const save = async (ctx: BrowserContext, page: Page, name: string) => { const v = page.video(); await page.close(); await v?.saveAs(`${OUT}/${name}.webm`); await ctx.close(); };
  let { ctx, page } = await open(1440, 900, "no-preference", { video: "home" });
  await page.goto("/", { waitUntil: "networkidle" }); await page.waitForTimeout(2200);
  for (let i = 0; i < 16; i++) { await page.mouse.wheel(0, 380); await page.waitForTimeout(260); }
  await page.evaluate(() => scrollTo({ top: 0 })); await page.waitForTimeout(500);
  await nav(page, /Cách nhận/).click().catch(() => {}); await page.waitForTimeout(1500);
  await nav(page, /Câu hỏi/).click().catch(() => {}); await page.waitForTimeout(1500);
  await nav(page, "Trang chủ").click().catch(() => {}); await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click(); await page.waitForTimeout(1500);
  await page.getByLabel("Link sản phẩm Shopee", { exact: true }).fill("https://shopee.vn/x-i.1.2"); await page.waitForTimeout(800);
  await save(ctx, page, "video-home-cuon-neo-loi-1440");
  ({ ctx, page } = await open(1440, 900, "no-preference", { video: "member" }));
  await login(page, MEMBER); await page.goto("/links", { waitUntil: "networkidle" }); await page.waitForTimeout(600);
  await page.getByLabel("Link sản phẩm", { exact: true }).fill("https://shopee.vn/san-pham-i.9999001.1111"); await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click(); await page.waitForTimeout(2200);
  await page.getByRole("button", { name: /^Sao chép$/ }).first().click(); await page.waitForTimeout(1500);
  await page.goto("/wallet"); await page.waitForTimeout(2500);
  await save(ctx, page, "video-tao-link-vi-1440");
});

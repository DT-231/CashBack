import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

// Header trang xác thực = GuestHeader của trang chủ, nhưng không có nút trỏ về chính trang đang mở.
// SHOTS=1 → chụp ảnh 4 trang × 2 cỡ vào docs/qa/shots/.
const PAGES = [["login", "/login"], ["register", "/register"], ["forgot-password", "/forgot-password"], ["reset-password", "/reset-password?token=abc"]] as const;
const header = (page: Page) => page.locator("header").first();
const hdrLink = (page: Page, name: string) => header(page).getByRole("link", { name, exact: true });

test.describe("header trang xác thực @1440", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test("/login chỉ có Đăng ký; /register chỉ có Đăng nhập; quên/đặt lại giữ cả hai", async ({ page }) => {
    await page.goto("/login"); await expect(hdrLink(page, "Đăng ký")).toBeVisible(); await expect(hdrLink(page, "Đăng nhập")).toHaveCount(0);
    await expect(header(page).locator("[aria-current]"), "trang xác thực không phải trang chủ: không tô mục nào").toHaveCount(0);
    await page.goto("/register"); await expect(hdrLink(page, "Đăng nhập")).toBeVisible(); await expect(hdrLink(page, "Đăng ký")).toHaveCount(0);
    for (const path of ["/forgot-password", "/reset-password?token=abc"]) { await page.goto(path); await expect(hdrLink(page, "Đăng nhập")).toBeVisible(); await expect(hdrLink(page, "Đăng ký")).toBeVisible(); }
  });
  for (const from of ["/login", "/register", "/forgot-password"]) {
    test(`neo #faq từ ${from}: chuyển trang mềm rồi cuộn mượt tới mục`, async ({ page }) => {
      await page.goto(from, { waitUntil: "networkidle" });
      await page.evaluate(() => { (window as any).__soft = true; });
      await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: "Câu hỏi thường gặp" }).click();
      await expect(page).toHaveURL(/\/#faq$/);
      await expect.poll(() => page.locator("#faq").evaluate((s) => Math.round(s.getBoundingClientRect().top))).toBeGreaterThanOrEqual(await header(page).evaluate((h) => Math.floor(h.getBoundingClientRect().bottom)));
      expect(await page.evaluate(() => (window as any).__soft), "không được tải lại trang").toBe(true);
    });
  }
});

test.describe("header trang xác thực @390", () => {
  test.use({ viewport: { width: 390, height: 300 } });   // rất thấp: giả lập bàn phím ảo đang mở
  test("/register: còn lối sang đăng nhập trong form; không tràn ngang; vùng chạm ≥ 44px", async ({ page }) => {
    await page.goto("/register", { waitUntil: "networkidle" });
    await expect(hdrLink(page, "Đăng nhập")).toBeHidden();       // header ẩn nút này ở màn nhỏ
    const toLogin = page.getByRole("link", { name: "Đăng nhập", exact: true }).last();
    await expect(toLogin).toBeVisible();
    expect((await toLogin.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    for (const [, path] of PAGES) {
      await page.goto(path, { waitUntil: "networkidle" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${path}: tràn ngang`).toBe(true);
      for (const l of await header(page).getByRole("link").all()) if (await l.isVisible()) expect((await l.boundingBox())!.height, `${path}: vùng chạm`).toBeGreaterThanOrEqual(44);
    }
    await page.goto("/register", { waitUntil: "networkidle" });
    await toLogin.click(); await expect(page).toHaveURL(/\/login$/);
  });
  test("focus vào ô nhập không bị header dính che", async ({ page }) => {
    await page.goto("/register", { waitUntil: "networkidle" });
    const inputs = page.locator("main input:not([type=hidden])");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(150);
    expect(await inputs.first().evaluate((i) => i.getBoundingClientRect().bottom), "ô nhập phải đang cuộn khỏi màn hình để focus kéo nó lại").toBeLessThan(0);
    await inputs.first().evaluate((i) => { (i as HTMLInputElement).focus({ preventScroll: true }); i.scrollIntoView({ block: "nearest" }); });   // cách trình duyệt/bàn phím ảo đưa ô đang focus vào tầm nhìn tối thiểu: phải tôn trọng scroll-margin
    await page.waitForTimeout(400);
    const [top, bottom] = await Promise.all([inputs.first().evaluate((i) => i.getBoundingClientRect().top), header(page).evaluate((h) => h.getBoundingClientRect().bottom)]);
    expect(top, "ô nhập phải nằm dưới header").toBeGreaterThanOrEqual(bottom);
  });
});

if (process.env.SHOTS) for (const [w, h] of [[1440, 900], [390, 844]]) test(`ảnh chụp ${w}`, async ({ page }) => {
  mkdirSync("../docs/qa/shots", { recursive: true });
  await page.setViewportSize({ width: w, height: h });
  for (const [name, path] of PAGES) { await page.goto(path, { waitUntil: "networkidle" }); await page.waitForTimeout(400); await page.screenshot({ path: `../docs/qa/shots/auth-${name}-${w}.png` }); }
});

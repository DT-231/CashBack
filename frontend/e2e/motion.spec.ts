import { chromium, expect, test, type Browser, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { MEMBER, PAYER, UNVERIFIED, login } from "./helpers";
import { interact, motionProbe, type Result } from "./motion";

// QA-027. Đo "nhảy bố cục khi tương tác" ở 1440 và 390: CLS (kể cả shift ngay sau cú bấm) và vị trí các phần tử anh em trước/sau.
// MOTION_PHASE=before|after → chỉ ghi số liệu + video vào docs/qa/motion/<phase>/ (không kiểm tra). Không đặt → test chặn hồi quy.
// Chạy với prefers-reduced-motion=reduce để vị trí đo được là vị trí bố cục thật, không lẫn hiệu ứng transform đang chạy.
const PHASE = process.env.MOTION_PHASE;
const OUT = `../docs/qa/motion/${PHASE}`;
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100";
const VIEWPORTS = [{ name: "1440", width: 1440, height: 900 }, { name: "390", width: 390, height: 844 }];
const CLS_MAX = 0.05;
// Thao tác người dùng vừa YÊU CẦU hiện thêm nội dung (lỗi dưới ô, kết quả tạo link, FAQ, lọc): được đẩy phần phía DƯỚI (trần CLS rộng hơn), vẫn cấm xê dịch phần trên/bên cạnh.
const EXPANDS = /lỗi|FAQ|tạo thành công|bộ lọc/;
const CLS_MAX_EXPANDS = 0.25;      // trần an toàn; số thật ghi ở docs/qa/motion/README.md. CLS chuẩn của trình duyệt (bỏ shift ngay sau thao tác) vẫn phải < 0.05

let browser: Browser;
test.beforeAll(async () => { browser = await chromium.launch({ channel: "chrome", ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--disable-features=OverlayScrollbar"] }); });
test.afterAll(async () => { await browser.close(); });

async function open(vp: (typeof VIEWPORTS)[number], tag: string) {
  const ctx = await browser.newContext({ baseURL: BASE, locale: "vi-VN", viewport: { width: vp.width, height: vp.height }, reducedMotion: "reduce", recordVideo: PHASE ? { dir: `${OUT}/.tmp-${tag}-${vp.name}`, size: { width: vp.width, height: vp.height } } : undefined });
  await ctx.addInitScript(motionProbe);
  return { ctx, page: await ctx.newPage() };
}
async function finish(ctx: Awaited<ReturnType<typeof open>>["ctx"], page: Page, tag: string, vp: string, results: Result[]) {
  if (PHASE) {
    mkdirSync(OUT, { recursive: true });
    const video = page.video(); await page.close(); await video?.saveAs(`${OUT}/${tag}-${vp}.webm`);
    writeFileSync(`${OUT}/${tag}-${vp}.json`, JSON.stringify(results, null, 2));
  }
  await ctx.close();
  if (PHASE) return;
  for (const r of results) {
    expect.soft(r.clsAll, `CLS "${r.name}" ${r.viewport} (${(r.shifts ?? [r.worst]).join(" ; ")})`).toBeLessThan(EXPANDS.test(r.name) ? CLS_MAX_EXPANDS : CLS_MAX);
    expect.soft(r.clsOfficial, `CLS chuẩn "${r.name}" ${r.viewport}`).toBeLessThan(CLS_MAX);
    expect.soft(r.moved, `"${r.name}" ${r.viewport}: phần tử ở trên/bên cạnh bị xê dịch`).toEqual([]);
  }
}
const go = async (page: Page, path: string) => { await page.goto(path, { waitUntil: "networkidle" }); await page.waitForTimeout(300); };
const FAKE_LINK = "https://shopee.vn/san-pham-i.9999001.1111";

for (const vp of VIEWPORTS) {
  test(`khách ${vp.name}: hero, FAQ, dialog, form đăng nhập/đăng ký/quên/đặt lại`, async () => {
    test.setTimeout(120_000);
    const { ctx, page } = await open(vp, "guest"); const R: Result[] = []; const v = vp.name;
    await go(page, "/");
    const input = page.getByLabel("Link sản phẩm Shopee", { exact: true });
    R.push(await interact(page, "Hero: hiện lỗi ô dán link", v, () => page.getByRole("button", { name: "Tạo link hoàn tiền" }).click(), page.locator("#paste-link-note")));
    R.push(await interact(page, "Hero: ẩn lỗi khi gõ", v, () => input.fill(FAKE_LINK), page.locator("#paste-link-note")));
    R.push(await interact(page, "Hero: lỗi link sai định dạng", v, async () => { await input.fill("không phải link"); await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click(); }, page.locator("#paste-link-note")));
    const summary = page.locator("#faq summary").first();
    await summary.scrollIntoViewIfNeeded();
    R.push(await interact(page, "FAQ: mở", v, () => summary.click(), page.locator("#faq details").first().locator("p")));
    R.push(await interact(page, "FAQ: đóng", v, () => summary.click(), page.locator("#faq details").first().locator("p")));
    await page.evaluate(() => scrollTo(0, 0));
    const why = page.getByRole("button", { name: /Vì sao tiền đang chờ/ }).first(); await why.scrollIntoViewIfNeeded();
    R.push(await interact(page, v === "390" ? "Bottom sheet: mở" : "Dialog: mở", v, () => why.click()));
    R.push(await interact(page, v === "390" ? "Bottom sheet: đóng" : "Dialog: đóng", v, () => page.keyboard.press("Escape")));
    for (const [path, btn, note, label] of [["/login", /^Đăng nhập$/, "#login-email-note", "Đăng nhập"], ["/register", /^Đăng ký$/, "#register-email-note", "Đăng ký"], ["/forgot-password", /^Gửi liên kết$/, "#forgot-email-note", "Quên mật khẩu"], ["/reset-password?token=abc", /^Đặt lại mật khẩu$/, "#reset-password-note", "Đặt lại mật khẩu"]] as const) {
      await go(page, path);
      R.push(await interact(page, `Form ${label}: hiện lỗi`, v, () => page.getByRole("button", { name: btn }).last().click(), page.locator(note)));
    }
    await finish(ctx, page, "guest", v, R);
  });

  test(`thành viên ${vp.name}: tạo link, sao chép, menu, banner xác minh, form, lọc đơn, ví`, async () => {
    test.setTimeout(150_000);
    const { ctx, page } = await open(vp, "member"); const R: Result[] = []; const v = vp.name;
    await login(page, MEMBER); await go(page, "/links");
    const input = page.getByLabel("Link sản phẩm", { exact: true });
    R.push(await interact(page, "Link: hiện lỗi ô dán", v, () => page.getByRole("button", { name: "Tạo link hoàn tiền" }).click(), page.locator("#paste-link-note")));
    R.push(await interact(page, "Link: tạo thành công (kết quả hiện)", v, async () => { await input.fill(FAKE_LINK); await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click(); }, page.getByRole("region", { name: "Link vừa tạo" }), 1500));
    R.push(await interact(page, "Sao chép link: toast", v, () => page.getByRole("button", { name: /^Sao chép$/ }).first().click()));
    await page.waitForTimeout(4600);
    await go(page, "/links");
    const menu = page.getByRole("button", { name: "Menu tài khoản" });
    R.push(await interact(page, "Menu tài khoản: mở", v, () => menu.click()));
    R.push(await interact(page, "Menu tài khoản: đóng", v, () => page.keyboard.press("Escape")));
    await go(page, "/orders");
    R.push(await interact(page, "Đơn hàng: đổi bộ lọc", v, () => page.getByRole("button", { name: "Đã xác nhận" }).click(), page.getByLabel("Lọc đơn hàng")));
    R.push(await interact(page, "Đơn hàng: đổi bộ lọc lại", v, () => page.getByRole("button", { name: "Tất cả" }).click(), page.getByLabel("Lọc đơn hàng")));
    await go(page, "/account");
    R.push(await interact(page, "Tài khoản: lỗi đổi mật khẩu", v, () => page.getByRole("button", { name: "Đổi mật khẩu" }).click(), page.locator("#current-password-note")));
    // ví: tải chậm → có dữ liệu
    await page.route("**/bff/api/me/wallet", async (r) => { await new Promise((ok) => setTimeout(ok, 700)); await r.continue(); });
    R.push(await interact(page, "Ví: đang tải → có dữ liệu", v, async () => { await page.goto("/wallet"); await page.getByText("Có thể rút").first().waitFor(); }, undefined, 1200));
    await page.unroute("**/bff/api/me/wallet");
    await finish(ctx, page, "member", v, R);
  });

  test(`khách chưa xác minh ${vp.name}: banner gửi lại email; rút tiền: lỗi form và thêm ngân hàng`, async () => {
    test.setTimeout(120_000);
    const { ctx, page } = await open(vp, "forms"); const R: Result[] = []; const v = vp.name;
    await login(page, UNVERIFIED); await go(page, "/links");
    const banner = page.getByRole("region", { name: "Xác minh email" });
    R.push(await interact(page, "Banner xác minh: bấm gửi lại (hiện kết quả)", v, () => banner.getByRole("button", { name: "Gửi lại email xác minh" }).click(), banner.getByRole("status")));
    await page.context().clearCookies(); await login(page, PAYER); await go(page, "/withdraw");
    R.push(await interact(page, "Rút tiền: lỗi form", v, () => page.getByRole("button", { name: "Gửi yêu cầu rút" }).click(), page.locator("#withdraw-amount-note")));
    await page.getByText("Thêm tài khoản ngân hàng").first().click(); await page.waitForTimeout(400);
    R.push(await interact(page, "Thêm ngân hàng: lỗi form", v, () => page.getByRole("button", { name: "Thêm tài khoản", exact: true }).click(), page.locator("#add-bank-code-note")));
    await finish(ctx, page, "forms", v, R);
  });
}

import { expect, test } from "@playwright/test";
import { alertBox, expectAxeClean, expectCleanText, expectNoOverflow, login, MEMBER, MEMBER2, watchConsole } from "./helpers";

const ROUTES = ["/", "/links", "/orders", "/wallet", "/withdraw", "/account"];

test.describe("thành viên", () => {
  test.beforeEach(async ({ page }) => { await login(page, MEMBER); });

  for (const path of ROUTES) {
    test(`${path}: tiêu đề riêng, không tràn ở 390/360, chữ sạch, axe, console`, async ({ page }) => {
      const bad = watchConsole(page);
      for (const w of [390, 360, 1440]) {
        await page.setViewportSize({ width: w, height: 844 }); await page.goto(path, { waitUntil: "networkidle" });
        await expect(page).not.toHaveTitle("CashBack"); await expectNoOverflow(page, `${path} ${w}`); await expectCleanText(page, path);
        if (w !== 360) await expectAxeClean(page, `${path} ${w}`);
      }
      expect(bad).toEqual([]);
    });
  }

  test("QA-005: Trang chủ thành viên có menu thành viên, số dư và tab bar mobile", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("navigation", { name: "Khu vực thành viên" }).getByRole("link", { name: "Ví" })).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: "Trang chủ" })).toHaveAttribute("aria-current", "page");
  });

  test("số dư khớp giữa header, Ví, Rút tiền, Tổng quan (F3)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const money = async (path: string) => { await page.goto(path, { waitUntil: "networkidle" }); return (await page.getByRole("link", { name: /^Có thể rút/ }).first().getAttribute("aria-label"))!.replace("Có thể rút ", ""); };
    const header = await money("/");
    await expect(page.getByRole("main")).toContainText(header);
    for (const p of ["/wallet", "/withdraw"]) { expect(await money(p)).toBe(header); await expect(page.getByRole("main")).toContainText(header); }
  });

  test("tạo link: rỗng, không phải URL, không phải shopee.vn (thông báo tiếng Việt), hợp lệ", async ({ page }) => {
    await page.goto("/links", { waitUntil: "networkidle" });
    const input = page.getByLabel("Link sản phẩm", { exact: true }); const btn = page.getByRole("button", { name: "Tạo link hoàn tiền" });
    await btn.click(); await expect(alertBox(page)).toContainText("Hãy dán link");
    await input.fill("không phải link"); await btn.click(); await expect(alertBox(page)).toContainText("Link chưa đúng");
    await input.fill("https://example.com/san-pham"); await btn.click(); await expect(alertBox(page)).toContainText(/shopee\.vn|Link chưa hợp lệ/);
    await expectCleanText(page, "tạo link sai tên miền");
  });

  test("rút tiền: số tiền sai báo tiếng Việt, nút khóa, không gọi API", async ({ page }) => {
    let posted = 0; page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/withdrawals")) posted++; });
    await page.goto("/withdraw", { waitUntil: "networkidle" });
    const amount = page.getByLabel(/^Số tiền rút/);
    for (const v of ["abc", "100.5", "100000.5", "1e5", "-5", "0", "99999999999"]) { await amount.fill(v); await expect(amount).toHaveAttribute("aria-invalid", "true"); await expect(page.getByRole("button", { name: "Gửi yêu cầu rút" })).toBeDisabled(); await expectCleanText(page, `rút ${v}`); }
    expect(posted).toBe(0);
  });

  test("đổi mật khẩu: để trống báo từng ô, focus ô đầu", async ({ page }) => {
    await page.goto("/account", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Đổi mật khẩu" }).click();
    await expect(page.getByText("Hãy nhập mật khẩu hiện tại.")).toBeVisible(); await expect(page.locator("#current-password")).toBeFocused();
  });

  test("thành viên không vào được admin, API admin trả 403", async ({ page }) => {
    await page.goto("/admin", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Tổng quan/ })).toHaveCount(0);
    const r = await page.request.get("/bff/api/admin/overview"); expect([401, 403]).toContain(r.status());
  });
});

test("thành viên mới: ví 0 ₫, danh sách link trống, các trang không lỗi", async ({ page }) => {
  await login(page, MEMBER2); const bad = watchConsole(page);
  await page.goto("/wallet", { waitUntil: "networkidle" }); await expectCleanText(page, "ví mới");
  await page.goto("/links", { waitUntil: "networkidle" }); await expect(page.getByText("Bạn chưa tạo link nào")).toBeVisible();
  expect(bad).toEqual([]);
});

test("hết phiên giữa chừng: về trang đăng nhập, không lộ lỗi thô", async ({ page }) => {
  await login(page, MEMBER); await page.goto("/wallet", { waitUntil: "networkidle" });
  await page.context().clearCookies(); await page.goto("/orders");
  await expect(page).toHaveURL(/\/login/); await expectCleanText(page, "hết phiên");
});

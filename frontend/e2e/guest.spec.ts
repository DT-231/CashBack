import { expect, test } from "@playwright/test";
import { alertBox, expectAxeClean, expectCleanText, expectNoOverflow, watchConsole } from "./helpers";

const PAGES: [string, RegExp][] = [["/", /CashBack/], ["/login", /Đăng nhập/], ["/register", /Đăng ký/], ["/forgot-password", /Quên mật khẩu/], ["/reset-password", /Đặt lại mật khẩu/], ["/verify-email", /Xác minh email/], ["/support", /Hỗ trợ/], ["/terms", /Điều khoản/], ["/privacy", /riêng tư/], ["/maintenance", /Bảo trì/], ["/offline", /Mất kết nối/], ["/rate-limited", /quá nhanh/], ["/session-expired", /Hết phiên/], ["/khong-co-trang", /Không tìm thấy/]];

for (const [path, title] of PAGES) {
  test(`khách ${path}: tiêu đề, không tràn ngang ở 390, không chữ thô, axe, console`, async ({ page }) => {
    const bad = watchConsole(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page).toHaveTitle(title);
    await expectNoOverflow(page, path); await expectCleanText(page, path); await expectAxeClean(page, path);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expectNoOverflow(page, `${path} 1440`); await expectAxeClean(page, `${path} 1440`);
    expect(bad).toEqual([]);
  });
}

test("QA-001: ô dán link trống báo tiếng Việt, không bong bóng trình duyệt; mọi form noValidate", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Tạo link hoàn tiền" }).click();
  await expect(alertBox(page)).toHaveText("Hãy dán link sản phẩm Shopee vào ô trên.");
  await expect(page.getByLabel("Link sản phẩm Shopee")).toBeFocused();
  expect(await page.locator("#paste-link").evaluate((e: HTMLInputElement) => e.validationMessage)).toBe("");
  for (const p of ["/login", "/register", "/forgot-password"]) { await page.goto(p); expect(await page.locator("form").evaluate((f: HTMLFormElement) => f.noValidate)).toBe(true); }
});

test("QA-003: header khách, Đăng nhập là nút phụ cao bằng Đăng ký, tách khỏi menu", async ({ page }) => {
  for (const w of [1440, 1024, 768]) {
    await page.setViewportSize({ width: w, height: 900 }); await page.goto("/", { waitUntil: "networkidle" });
    const head = page.getByRole("banner").first();
    const login = await head.getByRole("link", { name: "Đăng nhập" }).boundingBox(); const reg = await head.getByRole("link", { name: "Đăng ký" }).boundingBox();
    const menu = await head.getByRole("navigation", { name: "Điều hướng chính" }).boundingBox();
    expect(Math.abs(login!.height - reg!.height), `cao bằng ở ${w}`).toBeLessThanOrEqual(1);
    expect(login!.x - (menu!.x + menu!.width), `khoảng cách menu–tài khoản ${w}`).toBeGreaterThanOrEqual(24);
  }
});

test("QA-004: lỗi 422 tiếng Anh của backend không lộ ra người dùng (đăng ký)", async ({ page }) => {
  await page.route("**/bff/auth/register", (r) => r.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ error: { code: "validation_error", message: "email: value is not a valid email address", request_id: "x" } }) }));
  await page.goto("/register", { waitUntil: "networkidle" });
  await page.getByLabel(/^Email/).fill("nguoi.dung@example.test"); await page.getByLabel(/^Mật khẩu/).fill("mat-khau-du-dai-1");
  await page.getByRole("button", { name: "Đăng ký" }).last().click();
  await expect(alertBox(page)).toContainText("Thông tin chưa hợp lệ");
  await expectCleanText(page, "422");
});

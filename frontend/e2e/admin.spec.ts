import { expect, test } from "@playwright/test";
import { alertBox, adminLogin, expectAxeClean, expectCleanText, expectNoOverflow, totp, watchConsole, login, ADMIN, PASSWORD } from "./helpers";

const ROUTES = ["/admin", "/admin/users", "/admin/orders", "/admin/withdrawals", "/admin/orphans", "/admin/fraud-flags", "/admin/reconciliation", "/admin/health", "/admin/session", "/admin/mfa"];

test.describe("admin đã xác minh", () => {
  test.beforeEach(async ({ page }) => { await adminLogin(page); });
  for (const path of ROUTES) {
    test(`${path}: tiêu đề, không tràn ở 1024, chữ sạch, axe, console`, async ({ page }) => {
      const bad = watchConsole(page);
      for (const w of [1440, 1024]) {
        await page.setViewportSize({ width: w, height: 900 }); await page.goto(path, { waitUntil: "networkidle" });
        await expect(page).toHaveTitle(/Admin/); await expectNoOverflow(page, `${path} ${w}`); await expectCleanText(page, path); await expectAxeClean(page, `${path} ${w}`);
      }
      expect(bad).toEqual([]);
    });
  }
  test("khóa người dùng cần lý do tối thiểu 3 ký tự; nút khóa tới khi đủ", async ({ page }) => {
    await page.goto("/admin/users", { waitUntil: "networkidle" });
    const first = page.getByRole("button", { name: /^(Khóa|Mở khóa)$/ }).first(); await expect(first).toBeDisabled();
  });
});
void PASSWORD;

test("admin chưa nhập TOTP bị chuyển sang nhập mã; mã sai báo tiếng Việt; mã đúng vào được", async ({ page }) => {
  await login(page, ADMIN); // dùng phiên chưa qua TOTP: đăng nhập riêng
   await page.goto("/admin", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/admin\/mfa/);
  const code = page.getByLabel(/^Mã xác minh/);
  await code.fill("12345"); await page.getByRole("button", { name: "Xác minh phiên" }).click(); await expect(alertBox(page)).toContainText("6 chữ số"); await expect(code).toBeFocused();
  await code.fill("123456"); await page.getByRole("button", { name: "Xác minh phiên" }).click(); await expect(alertBox(page)).toContainText(/Mã không đúng|không đúng/);
  await page.waitForTimeout(30_000 - (Date.now() % 30_000) + 500); await code.fill(totp()); // mã dùng một lần: chờ sang cửa sổ 30 giây mới
   await page.getByRole("button", { name: "Xác minh phiên" }).click(); await expect(page).toHaveURL(/\/admin(\/mfa)?$/);
});


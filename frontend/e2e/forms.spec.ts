import { expect, test, type Page } from "@playwright/test";
import { login, MEMBER, PAYER2 } from "./helpers";

/** Tâm dọc của nút hiện/ẩn mật khẩu phải trùng tâm dọc của ô nhập (QA-020), ở trạng thái có lỗi và không lỗi. */
async function expectToggleCentered(page: Page, inputSel: string, what: string) {
  const g = await page.evaluate((sel) => {
    const input = document.querySelector(sel) as HTMLElement; const toggle = input.parentElement!.querySelector("button")!;
    const a = input.getBoundingClientRect(), b = toggle.getBoundingClientRect();
    return { input: a.top + a.height / 2, toggle: b.top + b.height / 2, inside: b.top >= a.top - 1 && b.bottom <= a.bottom + 1 };
  }, inputSel);
  expect(Math.abs(g.input - g.toggle), `${what}: tâm nút ≠ tâm ô`).toBeLessThanOrEqual(1);
  expect(g.inside, `${what}: nút tràn ra ngoài ô`).toBe(true);
}
const SIZES = [[1440, 900], [390, 844]] as const;

for (const [w, h] of SIZES) {
  test(`QA-020 icon mật khẩu căn giữa ô, có và không lỗi — đăng nhập, đăng ký, đặt lại mật khẩu (${w})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const [path, ids, button] of [["/login", ["#login-password"], "Đăng nhập"], ["/register", ["#register-password"], "Đăng ký"], ["/reset-password?token=abc", ["#reset-password", "#reset-confirm"], "Đặt lại mật khẩu"]] as const) {
      await page.goto(path, { waitUntil: "networkidle" });
      for (const id of ids) await expectToggleCentered(page, id, `${path} ${id} không lỗi ${w}`);
      await page.getByRole("button", { name: button }).last().click();
      for (const id of ids) { await expect(page.locator(`${id}[aria-invalid=true]`)).toHaveCount(1); await expectToggleCentered(page, id, `${path} ${id} có lỗi ${w}`); }
    }
  });
  test(`QA-020 icon mật khẩu căn giữa ô ở Tài khoản (đổi mật khẩu), có và không lỗi (${w})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h }); await login(page, MEMBER); await page.goto("/account", { waitUntil: "networkidle" });
    for (const id of ["#current-password", "#new-password"]) await expectToggleCentered(page, id, `account ${id} không lỗi ${w}`);
    await page.getByRole("button", { name: "Đổi mật khẩu" }).click();
    for (const id of ["#current-password", "#new-password"]) { await expect(page.locator(`${id}[aria-invalid=true]`)).toHaveCount(1); await expectToggleCentered(page, id, `account ${id} có lỗi ${w}`); }
  });
}

test("QA-021 mọi form nhiều ô: để trống báo TẤT CẢ ô sai cùng lúc và focus ô lỗi đầu tiên", async ({ page }) => {
  const invalid = (sel: string[]) => Promise.all(sel.map((s) => expect(page.locator(`${s}[aria-invalid=true]`), `${s} phải báo lỗi`).toHaveCount(1)));
  // đăng nhập
  await page.goto("/login", { waitUntil: "networkidle" }); await page.getByRole("button", { name: "Đăng nhập" }).last().click();
  await invalid(["#login-email", "#login-password"]); await expect(page.locator("#login-email")).toBeFocused();
  // đăng ký
  await page.goto("/register", { waitUntil: "networkidle" }); await page.getByRole("button", { name: "Đăng ký" }).last().click();
  await invalid(["#register-email", "#register-password"]); await expect(page.locator("#register-email")).toBeFocused();
  // đặt lại mật khẩu
  await page.goto("/reset-password?token=abc", { waitUntil: "networkidle" }); await page.getByRole("button", { name: "Đặt lại mật khẩu" }).click();
  await invalid(["#reset-password", "#reset-confirm"]); await expect(page.locator("#reset-password")).toBeFocused();
  // thành viên: đổi mật khẩu, rút tiền, thêm ngân hàng
  await login(page, MEMBER);
  await page.goto("/account", { waitUntil: "networkidle" }); await page.getByRole("button", { name: "Đổi mật khẩu" }).click();
  await invalid(["#current-password", "#new-password"]); await expect(page.locator("#current-password")).toBeFocused();
  await page.context().clearCookies(); await login(page, PAYER2);   // người chưa có yêu cầu rút mở (nút gửi không bị khóa)
  await page.goto("/withdraw", { waitUntil: "networkidle" }); await page.getByRole("button", { name: "Gửi yêu cầu rút" }).click();
  await invalid(["#withdraw-amount", "#withdraw-account"]); await expect(page.locator("#withdraw-amount")).toBeFocused();
  await page.getByText("Thêm tài khoản ngân hàng").first().click(); await page.getByRole("button", { name: "Thêm tài khoản", exact: true }).click();
  await invalid(["#add-bank-code", "#add-account-no", "#add-account-name"]); await expect(page.locator("#add-bank-code")).toBeFocused();
});

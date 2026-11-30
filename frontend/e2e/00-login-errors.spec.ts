import { expect, test } from "@playwright/test";
import { alertBox } from "./helpers";

// Chạy đầu tiên: đăng nhập sai tính vào giới hạn tốc độ theo IP, nên phải chạy trước các test đăng nhập khác.
test("đăng nhập: lỗi tiếng Việt khi để trống, sai định dạng, sai mật khẩu; Enter gửi một lần", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Đăng nhập" }).last().click();
  await expect(page.getByText("Hãy nhập email.")).toBeVisible(); await expect(page.getByText("Hãy nhập mật khẩu.")).toBeVisible();
  await page.getByLabel(/^Email/).fill("abc"); await page.getByLabel(/^Mật khẩu/).fill("x");
  await page.getByLabel(/^Mật khẩu/).press("Enter");
  await expect(page.getByText(/Email chưa đúng định dạng/)).toBeVisible();
  await page.getByLabel(/^Email/).fill("nobody@example.test"); await page.getByLabel(/^Mật khẩu/).press("Enter");
  await expect(alertBox(page)).toContainText("Email hoặc mật khẩu không đúng");
});

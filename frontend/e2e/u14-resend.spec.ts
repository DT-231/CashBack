import { expect, test } from "@playwright/test";
import { api, expectAxeClean, expectNoOverflow, login, MEMBER, MEMBER2, UNVERIFIED, watchConsole } from "./helpers";

// U-14: đơn gắn với link. Seed: REVIEW-1,2 → rvw001; REVIEW-3 → rvw002; REVIEW-4 chưa xác minh được link.
test.describe("U-14 đơn ↔ link", () => {
  test("Đơn hàng hiện link đã tạo ra đơn; Link hiện số đơn của từng link (1440 và 390)", async ({ page }) => {
    await login(page, MEMBER);
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/orders", { waitUntil: "networkidle" });
      await expect(page.getByText("Từ link:")).toHaveCount(3);                                   // REVIEW-1,2,3; REVIEW-4 không có link
      await expect(page.getByText("rvw001")).toHaveCount(2);
      await expect(page.getByText("Sản phẩm: Sản phẩm minh họa 1")).toHaveCount(2);
      await page.goto("/links", { waitUntil: "networkidle" });
      const row = (name: string) => page.getByRole("heading", { name }).locator("xpath=ancestor::li[1]");
      await expect(row("Sản phẩm minh họa 1")).toContainText("2 đơn");
      await expect(row("Sản phẩm minh họa 2")).toContainText("1 đơn");
      await expect(row("Sản phẩm minh họa 3")).toContainText("0 đơn");
      await expectNoOverflow(page, `links ${w}`); await expectAxeClean(page, `links ${w}`);
    }
  });

  test("IDOR: người khác không thấy link/đơn của tôi qua giao diện lẫn API", async ({ page }) => {
    await login(page, MEMBER2);
    await page.goto("/orders", { waitUntil: "networkidle" });
    await expect(page.getByText("rvw001")).toHaveCount(0); await expect(page.getByText("Từ link:")).toHaveCount(0);
    await page.goto("/links", { waitUntil: "networkidle" });
    await expect(page.getByText("rvw00")).toHaveCount(0); await expect(page.getByText("Sản phẩm minh họa")).toHaveCount(0);
    const orders = await api(page, "GET", "/bff/api/me/orders"); const links = await api(page, "GET", "/bff/api/me/links");
    expect(JSON.stringify([orders.json, links.json])).not.toMatch(/rvw00|minh họa|REVIEW-/);
  });
});

test.describe("Gửi lại email xác minh", () => {
  test("người đã xác minh không thấy banner", async ({ page }) => {
    await login(page, MEMBER);
    await page.goto("/links", { waitUntil: "networkidle" });
    await expect(page.getByRole("region", { name: "Xác minh email" })).toHaveCount(0);
  });

  test("banner → gửi: đang gửi, thành công, đếm ngược, khóa nút; tải lại rồi bấm sớm thì bị từ chối theo giây còn lại", async ({ page }) => {
    const bad = watchConsole(page);
    await login(page, UNVERIFIED);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/links", { waitUntil: "networkidle" });
    const banner = page.getByRole("region", { name: "Xác minh email" });
    await expect(banner).toBeVisible();
    await expectNoOverflow(page, "banner 390"); await expectAxeClean(page, "banner 390");
    const btn = banner.getByRole("button", { name: "Gửi lại email xác minh" });
    await btn.focus(); await page.keyboard.press("Enter");                                    // chỉ bàn phím
    await expect(banner.getByRole("button", { name: /^Gửi lại sau \d+ giây$/ })).toBeDisabled();
    await expect(banner.getByRole("status").locator(":scope > span").last()).toContainText("Đã gửi email xác minh");   // span cuối = câu đang hiển thị (các câu khác xếp chồng vô hình để giữ chỗ)
    await page.goto("/links", { waitUntil: "networkidle" });                                  // mất trạng thái trình duyệt: backend vẫn giữ giới hạn
    await page.getByRole("region", { name: "Xác minh email" }).getByRole("button", { name: "Gửi lại email xác minh" }).click();
    const again = page.getByRole("region", { name: "Xác minh email" });
    await expect(again.getByRole("status").locator(":scope > span").last()).toContainText(/Bạn gửi quá nhanh\. Hãy đợi \d+ giây rồi gửi lại\./);
    await expect(again.getByRole("button", { name: /^Gửi lại sau \d+ giây$/ })).toBeDisabled();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expectNoOverflow(page, "banner 1440"); await expectAxeClean(page, "banner 1440");
    expect(bad.filter((m) => !/status of 429/.test(m))).toEqual([]);
  });

  test("trang Tài khoản: trạng thái chưa xác minh kèm nút gửi lại (banner ẩn để không trùng nút)", async ({ page }) => {
    await login(page, UNVERIFIED);
    await page.goto("/account", { waitUntil: "networkidle" });
    await expect(page.getByText("Email chưa xác minh")).toBeVisible();
    await expect(page.getByRole("region", { name: "Xác minh email" })).toHaveCount(0);        // banner ẩn ở /account để không trùng nút
    await expect(page.getByRole("button", { name: /^Gửi lại (email xác minh|sau \d+ giây)$/ })).toBeVisible();
  });
});

import { expect, test } from "@playwright/test";
import { alertBox, expectCleanText, login, MEMBER, MEMBER2 } from "./helpers";

test.describe("trạng thái lỗi (nhóm D)", () => {
  test.beforeEach(async ({ page }) => { await login(page, MEMBER); });

  test("API 500 ở danh sách link: câu tiếng Việt, nút Thử lại gọi lại và hết lỗi", async ({ page }) => {
    let fail = true;
    await page.route("**/bff/api/me/links?*", (r) => fail ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "internal_error", message: "lỗi không xác định", request_id: "x" } }) }) : r.continue());
    await page.goto("/links", { waitUntil: "networkidle" });
    await expect(alertBox(page)).toContainText("Hệ thống đang gặp sự cố");
    await expectCleanText(page, "500");
    fail = false; await page.getByRole("button", { name: "Thử lại" }).click();
    await expect(alertBox(page)).toHaveCount(0);
  });

  test("mất mạng khi tải ví: báo tiếng Việt, không lộ lỗi thô", async ({ page }) => {
    await page.goto("/links", { waitUntil: "networkidle" });
    await page.context().setOffline(true);
    await page.goto("/wallet").catch(() => {});
    await page.context().setOffline(false);
    await page.route("**/bff/api/me/wallet*", (r) => r.abort("failed"));
    await page.goto("/wallet", { waitUntil: "networkidle" });
    await expect(page.getByText(/Không kết nối được máy chủ/).first()).toBeVisible();
    await expectCleanText(page, "mất mạng");
  });

  test("API chậm 4 giây: có trạng thái đang tải rồi hiện dữ liệu", async ({ page }) => {
    await page.route("**/bff/api/me/links?*", async (r) => { await new Promise((ok) => setTimeout(ok, 4000)); await r.continue(); });
    await page.goto("/links");
    await expect(page.getByText(/Đang tải danh sách/)).toBeVisible();
    await expect(page.getByText(/Đang tải danh sách/)).toHaveCount(0, { timeout: 15_000 });
  });

  test("bấm gửi hai lần nhanh khi tạo link: chỉ một yêu cầu", async ({ page }) => {
    let posts = 0; await page.route("**/bff/api/links", async (r) => { if (r.request().method() === "POST") { posts++; await new Promise((ok) => setTimeout(ok, 800)); } await r.continue(); });
    await page.goto("/links", { waitUntil: "networkidle" });
    await page.getByLabel("Link sản phẩm", { exact: true }).fill("https://shopee.vn/san-pham-i.9999001.1111");
    const b = page.getByRole("button", { name: "Tạo link hoàn tiền" }); await b.dblclick();
    await page.waitForTimeout(1500); expect(posts).toBeLessThanOrEqual(1);
  });
});

test("IDOR: người dùng khác không xoá/đặt mặc định được tài khoản ngân hàng của người khác", async ({ page }) => {
  await login(page, MEMBER); await page.goto("/login");
  const mine = await page.evaluate(async () => (await (await fetch("/bff/api/me/bank-accounts")).json()) as { id: number }[]);
  expect(mine.length).toBeGreaterThan(0);
  await page.context().clearCookies(); await login(page, MEMBER2); await page.goto("/login");
  for (const method of ["DELETE", "PUT"]) {
    const s = await page.evaluate(async ([m, id]) => (await fetch(`/bff/api/me/bank-accounts/${id}${m === "PUT" ? "/default" : ""}`, { method: m as string, headers: { "x-csrf": "1", "content-type": "application/json" }, body: m === "PUT" ? "{}" : undefined })).status, [method, mine[0].id] as const);
    expect([403, 404], `${method} tài khoản của người khác`).toContain(s);
  }
  const still = await (async () => { await page.context().clearCookies(); await login(page, MEMBER); await page.goto("/login"); return page.evaluate(async () => (await (await fetch("/bff/api/me/bank-accounts")).json()).length); })();
  expect(still).toBe(mine.length);
});

import { expect, test, type Page } from "@playwright/test";
import { asRole, PAYER2 } from "./helpers";

/** Tên truy cập ngắn của phần tử đang focus + có vòng focus nhìn thấy (một vòng, rộng ≥ 2px). */
async function focused(page: Page) {
  return page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    if (!e || e === document.body) return null;
    const cs = getComputedStyle(e);
    const box = e.closest("[class*='has-[input:focus-visible]']");
    const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) || (box && getComputedStyle(box).outlineStyle !== "none") || cs.boxShadow !== "none";
    return { name: (e.getAttribute("aria-label") || e.innerText || (e as HTMLInputElement).id || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40), tag: e.tagName, ring: Boolean(ring) };
  });
}
async function tabTo(page: Page, name: RegExp, max = 25) {
  for (let i = 0; i < max; i++) { await page.keyboard.press("Tab"); const f = await focused(page); if (f && name.test(f.name)) return f; }
  throw new Error(`Tab ${max} lần không tới được ${name}`);
}

test("Tab qua header khách theo đúng thứ tự, mỗi mục có vòng focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/", { waitUntil: "networkidle" });
  const seen: string[] = [];
  for (let i = 0; i < 6; i++) { await page.keyboard.press("Tab"); const f = await focused(page); expect(f?.ring, `vòng focus ở ${f?.name}`).toBe(true); seen.push(f!.name); }
  expect(seen).toEqual(["CashBack - Trang chủ", "Trang chủ", "Cách nhận hoàn tiền", "Câu hỏi thường gặp", "Đăng nhập", "Đăng ký"]);
});

test("form đăng nhập dùng được hoàn toàn bằng bàn phím; lỗi đưa focus về ô đầu", async ({ page }) => {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator("#login-email").focus();
  const order: string[] = [];
  for (let i = 0; i < 4; i++) { await page.keyboard.press("Tab"); order.push((await focused(page))!.name); }
  expect(order).toEqual(["login-password", "Hiện mật khẩu", "Quên mật khẩu?", "Đăng nhập"]);
  await page.keyboard.press("Enter");                       // gửi form trống bằng Enter trên nút
  await expect(page.getByText("Hãy nhập email.")).toBeVisible();
  await expect(page.locator("#login-email")).toBeFocused();
  await page.keyboard.type("khong-phai-email"); await page.keyboard.press("Tab"); await page.keyboard.type("x"); await page.keyboard.press("Enter");
  await expect(page.getByText(/Email chưa đúng định dạng/)).toBeVisible();
});

test("form rút tiền: nhập, chọn tài khoản và gửi chỉ bằng bàn phím", async ({ browser }) => {
  const page = await asRole(browser, PAYER2);
  await page.goto("/withdraw", { waitUntil: "networkidle" });
  const amount = page.getByLabel(/^Số tiền rút/); await amount.focus(); await page.keyboard.type("150000");
  await page.keyboard.press("Tab"); expect((await focused(page))!.tag).toBe("SELECT");
  await page.keyboard.type("M");                              // gõ chữ đầu "MBB" để chọn tài khoản (type-ahead, không mở danh sách)
  await expect(page.locator("#withdraw-account")).not.toHaveValue("");
  await page.keyboard.press("Tab"); expect((await focused(page))!.name).toBe("Gửi yêu cầu rút");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Đã gửi yêu cầu rút")).toBeVisible();
  await page.context().close();
});

test("dialog: focus vào hộp, bẫy focus bằng Tab/Shift+Tab, Esc đóng và trả focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "Vì sao tiền đang chờ? →" });
  await trigger.focus(); await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Vì sao tiền đang chờ?" }); await expect(dialog).toBeVisible();
  const inside = () => page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog]")));
  expect(await inside()).toBe(true);
  for (let i = 0; i < 6; i++) { await page.keyboard.press("Tab"); expect(await inside(), `Tab lần ${i + 1} vẫn trong dialog`).toBe(true); }
  for (let i = 0; i < 6; i++) { await page.keyboard.press("Shift+Tab"); expect(await inside(), `Shift+Tab lần ${i + 1} vẫn trong dialog`).toBe(true); }
  await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("prefers-reduced-motion: không hoạt ảnh lặp vô hạn, dialog chỉ mờ dần ≤ 100ms, transition gần như tức thì", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Vì sao tiền đang chờ? →" }).click();
  const r = await page.evaluate(() => {
    const dlg = document.querySelector("[role=dialog]") as HTMLElement; const btn = document.querySelector("button") as HTMLElement;
    const secs = (v: string) => Math.max(...v.split(",").map((x) => parseFloat(x) * (x.trim().endsWith("ms") ? 0.001 : 1)));
    return { infinite: document.getAnimations().filter((a) => (a.effect?.getTiming().iterations ?? 1) === Infinity).length, dialogAnim: secs(getComputedStyle(dlg).animationDuration), overlayAnim: secs(getComputedStyle(dlg.parentElement!).animationDuration), transition: secs(getComputedStyle(btn).transitionDuration) };
  });
  expect(r.infinite).toBe(0); expect(r.dialogAnim).toBeLessThanOrEqual(0.1); expect(r.overlayAnim).toBeLessThanOrEqual(0.1); expect(r.transition).toBeLessThanOrEqual(0.001);
});

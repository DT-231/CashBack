import { chromium, expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { expectNoOverflow } from "./helpers";

// QA-022: font `optional` có thể không kịp tải → chữ dự phòng (Arial chỉnh size-adjust). Chặn hẳn font, kiểm tiếng Việt và layout.
// FONT_SHOTS=1 → lưu ảnh vào docs/qa/smoothness/font-fallback/ (so sánh font thật / dự phòng).
const OUT = "../docs/qa/smoothness/font-fallback";
for (const vp of [{ n: 1440, w: 1440, h: 900 }, { n: 390, w: 390, h: 844 }]) {
  for (const [name, path] of [["trang-chu", "/"], ["dang-nhap", "/login"]] as const) {
    test(`font dự phòng ${name} ${vp.n}: dấu tiếng Việt, không vỡ layout`, async () => {
      const b = await chromium.launch({ channel: "chrome" });
      const shot = async (blocked: boolean) => {
        const ctx = await b.newContext({ baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100", locale: "vi-VN", viewport: { width: vp.w, height: vp.h } });
        if (blocked) await ctx.route("**/_next/static/media/**", (r) => r.abort());
        const page = await ctx.newPage(); await page.goto(path, { waitUntil: "networkidle" });
        const used = await page.evaluate(async () => ({ real: document.fonts.check('16px "Be Vietnam Pro"') && [...document.fonts].some((f) => f.status === "loaded"), h: document.documentElement.scrollHeight, text: document.body.innerText }));
        if (process.env.FONT_SHOTS) { mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: `${OUT}/${name}-${vp.n}-${blocked ? "du-phong" : "font-that"}.png`, fullPage: false }); }
        if (blocked) await expectNoOverflow(page, `${name} ${vp.n} font dự phòng`);
        await ctx.close(); return used;
      };
      const real = await shot(false), fb = await shot(true);
      expect(real.real, "bản thường phải dùng font thật").toBe(true);
      expect(fb.real, "bản chặn font phải dùng chữ dự phòng").toBe(false);
      expect(fb.text).toMatch(/[ạảãàáâấầẩẫậăắằẳẵặẹẻẽèéêếềểễệịỉĩìíọỏõòóôốồổỗộơớờởỡợụủũùúưứừửữựỳỷỹỵýđ]/i); // có dấu và vẫn có mặt trong DOM
      expect(Math.abs(fb.h - real.h) / real.h, "chiều cao trang lệch quá 12% so với font thật").toBeLessThan(0.12);
      await b.close();
    });
  }
}

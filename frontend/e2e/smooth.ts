import type { Page } from "@playwright/test";

/** Bộ đo độ mượt khi chuyển trang (QA-022). Chạy trong trang bằng addInitScript nên cũng đo được các lần tải lại toàn trang. */
export function probe() {
  const w = window as any;
  const m = { cls: 0, clsRaw: 0, shifts: [] as { v: number; at: string }[], noHeaderMs: 0, loadingMs: 0, skeletonMs: 0, widths: [] as number[], fontAfterPaint: false, lastMut: performance.now() };
  w.__m = m;
  const name = (n: Node | null) => { const e = n as Element | null; return e?.tagName ? `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${typeof e.className === "string" && e.className ? "." + e.className.split(" ")[0] : ""}` : "?"; };
  try { new PerformanceObserver((list) => { for (const e of list.getEntries() as any[]) if (!e.hadRecentInput) { m.clsRaw += e.value; if (e.sources?.length && e.sources.every((x: any) => !x.currentRect.width && !x.currentRect.height)) continue; /* cls (lọc) bỏ shift chỉ do NODE BỊ GỠ; clsRaw giữ nguyên số thô */ m.cls += e.value; m.shifts.push({ v: +e.value.toFixed(4), at: (e.sources ?? []).slice(0, 2).map((s: any) => name(s.node)).join(" | ") }); } }).observe({ type: "layout-shift", buffered: true }); } catch { /* trình duyệt cũ */ }
  new MutationObserver(() => { m.lastMut = performance.now(); }).observe(document, { subtree: true, childList: true, characterData: true });
  document.fonts?.addEventListener("loadingdone", () => { if (performance.getEntriesByName("first-contentful-paint").length) m.fontAfterPaint = true; });
  let last = performance.now();
  const tick = (t: number) => {
    const dt = t - last; last = t;
    if (document.body) {
      if (!document.querySelector("header,aside")) m.noHeaderMs += dt;
      if ([...document.querySelectorAll('[role="status"]')].some((e) => /Đang tải/.test(e.textContent ?? ""))) m.loadingMs += dt;
      if (document.querySelector(".animate-shimmer")) m.skeletonMs += dt;
      const cw = document.documentElement.clientWidth; if (!m.widths.includes(cw)) m.widths.push(cw);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export type Step = { name: string; startedAt: number; ms: number; cls: number; clsRaw: number; worstShift: string; soft: boolean; headerKept: boolean; noHeaderMs: number; loadingTextMs: number; skeletonMs: number; scrollbarJump: number; fontAfterPaint: boolean; blankFlash: boolean };

/** Một lần chuyển trang: đặt lại bộ đếm, chạy `action`, chờ URL rồi chờ nội dung ổn định (không còn skeleton/“Đang tải”, DOM yên 300 ms), đo thêm 700 ms để bắt lệch muộn. */
export async function measure(page: Page, name: string, toUrl: RegExp | string | ((u: URL) => boolean), action: () => Promise<unknown>): Promise<Step> {
  await page.evaluate(() => {
    const w = window as any, m = w.__m; m.cls = 0; m.clsRaw = 0; m.shifts = []; m.noHeaderMs = 0; m.loadingMs = 0; m.skeletonMs = 0; m.fontAfterPaint = false; m.widths = [document.documentElement.clientWidth];
    w.__soft = true; document.querySelector("header,aside")?.setAttribute("data-probe", "1");
  });
  const t0 = Date.now();
  await action();
  await page.waitForURL(toUrl);
  await page.waitForFunction(() => { const m = (window as any).__m; return !!m && document.readyState === "complete" && !!document.querySelector("h1, h2") && !document.querySelector('.animate-shimmer, [aria-busy="true"]') && ![...document.querySelectorAll('[role="status"]')].some((e) => /Đang tải/.test(e.textContent ?? "")) && performance.now() - m.lastMut > 300; }, null, { timeout: 20_000 });
  const ms = Math.max(0, Date.now() - t0 - 300);
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => { const w = window as any, m = w.__m; const worst = [...m.shifts].sort((a: any, b: any) => b.v - a.v)[0]; return { soft: !!w.__soft, headerKept: !!document.querySelector("header[data-probe],aside[data-probe]"), cls: m.cls, raw: m.clsRaw, worst: worst ? `${worst.v} @ ${worst.at}` : "", noHeaderMs: m.noHeaderMs, loadingMs: m.loadingMs, skeletonMs: m.skeletonMs, jump: Math.max(...m.widths) - Math.min(...m.widths), font: m.fontAfterPaint }; });
  return { name, startedAt: t0, ms, cls: +r.cls.toFixed(4), clsRaw: +r.raw.toFixed(4), worstShift: r.worst, soft: r.soft, headerKept: r.headerKept, noHeaderMs: Math.round(r.noHeaderMs), loadingTextMs: Math.round(r.loadingMs), skeletonMs: Math.round(r.skeletonMs), scrollbarJump: r.jump, fontAfterPaint: r.font, blankFlash: r.noHeaderMs > 50 || r.loadingMs > 50 };
}

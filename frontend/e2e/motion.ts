import type { Locator, Page } from "@playwright/test";

/** Bộ đo "nhảy bố cục khi tương tác" (QA-027). Khác `smooth.ts`: tính CẢ layout-shift ngay sau thao tác (hadRecentInput),
 * vì chính các lỗi này (hiện lỗi form, mở banner…) xảy ra ngay sau một cú bấm nên CLS chuẩn của trình duyệt bỏ qua. */
export function motionProbe() {
  const w = window as any;
  const m = { all: 0, official: 0, shifts: [] as { v: number; at: string }[], lcp: 0 };
  w.__mp = m;
  const name = (n: Node | null) => { const e = n as Element | null; return e?.tagName ? `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${typeof e.className === "string" && e.className ? "." + e.className.split(" ").slice(0, 2).join(".") : ""}` : "?"; };
  try { new PerformanceObserver((list) => { for (const e of list.getEntries() as any[]) { m.all += e.value; if (!e.hadRecentInput) m.official += e.value; m.shifts.push({ v: +e.value.toFixed(4), at: (e.sources ?? []).slice(0, 2).map((s: any) => `${name(s.node)} y${Math.round(s.previousRect.y)}→${Math.round(s.currentRect.y)} h${Math.round(s.previousRect.height)}→${Math.round(s.currentRect.height)}`).join(" | ") }); } }).observe({ type: "layout-shift", buffered: true }); } catch { /* trình duyệt cũ */ }
  try { new PerformanceObserver((list) => { for (const e of list.getEntries() as any[]) m.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); } catch { /* trình duyệt cũ */ }
}

export type Moved = { el: string; dx: number; dy: number };
export type Result = { name: string; viewport: string; expands: boolean; clsAll: number; clsOfficial: number; worst: string; moved: Moved[]; shifts?: string[] };

/** Ghi vị trí tuyệt đối (theo trang) của mọi phần tử hiển thị, gắn khoá `data-mp`. Phần tử fixed/sticky bị bỏ qua. */
export async function tag(page: Page) {
  await page.evaluate(() => {
    const w = window as any; w.__mpRects = new Map<string, number[]>(); let n = 0;
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") continue;
      let fixed = false; for (let p: Element | null = el; p; p = p.parentElement) { const pos = getComputedStyle(p).position; if (pos === "fixed" || pos === "sticky") { fixed = true; break; } }
      if (fixed) continue;
      const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue;
      const id = String(++n); el.setAttribute("data-mp", id); w.__mpRects.set(id, [r.left + scrollX, r.top + scrollY]);
    }
    w.__mp.all = 0; w.__mp.official = 0; w.__mp.shifts = [];
  });
}

/** Phần tử nào đã có từ trước mà bị xê dịch (> 1px) so với lúc `tag`. `insertTop` = mép trên (theo trang) của thứ vừa hiện/ẩn:
 * chỉ những gì nằm DƯỚI điểm đó (top ≥ insertTop) được phép đi theo; phần tử ở trên hoặc bên cạnh không được nhúc nhích. */
export async function moved(page: Page, insertTop: number | null): Promise<Moved[]> {
  return page.evaluate((limit) => {
    const w = window as any; const out: { el: string; dx: number; dy: number }[] = [];
    if (!w.__mpRects) return out;                       // trang vừa tải lại: không còn mốc, chỉ đo CLS
    for (const [id, [x, y]] of w.__mpRects as Map<string, number[]>) {
      const el = document.querySelector(`[data-mp="${id}"]`); if (!el) continue;
      const r = el.getBoundingClientRect(); const dx = r.left + scrollX - x, dy = r.top + scrollY - y;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) continue;
      if (limit !== null && y >= limit - 16 && Math.abs(dx) <= 1) continue;      // 16px = khoảng cách (gap) giữa ô nhập và dòng lỗi: phần tử liền kề phía dưới vẫn tính là 'dưới'
      //      // nằm dưới điểm chèn, chỉ trượt dọc: hợp lệ
      const active = document.activeElement; if (active && active !== document.body && (active === el || active.contains(el))) continue;   // chính nút vừa bấm tự đổi nhãn/độ rộng: không tính
      out.push({ el: `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${typeof el.className === "string" && el.className ? "." + el.className.split(" ")[0] : ""}${el.getAttribute("role") ? `[${el.getAttribute("role")}]` : ""}${(el.textContent ?? "").trim().slice(0, 24) ? ` "${(el.textContent ?? "").trim().slice(0, 24)}"` : ""}`, dx: Math.round(dx), dy: Math.round(dy) });
    }
    return out.slice(0, 8);
  }, insertTop);
}

async function top(l: Locator): Promise<number | null> {
  try { if (!(await l.first().isVisible())) return null; return await l.first().evaluate((e) => e.getBoundingClientRect().top + scrollY); } catch { return null; }
}

/** Chạy một tương tác và đo. `appear`: phần tử sẽ hiện/ẩn (để biết điểm chèn). Không truyền = lớp phủ/cố định, không được xê dịch gì cả. */
/** `expands`: thao tác người dùng vừa yêu cầu hiện thêm nội dung (kết quả, lỗi, accordion): được đẩy phần phía DƯỚI, nhưng không được xê dịch phần trên/bên cạnh. */
export async function interact(page: Page, name: string, viewport: string, action: () => Promise<unknown>, appear?: Locator, settleMs = 700, expands = false): Promise<Result> {
  await page.waitForTimeout(150);
  await tag(page);
  const before = appear ? await top(appear) : null;
  await action();
  await page.waitForTimeout(settleMs);
  const after = appear ? await top(appear) : null;
  const insert = appear ? Math.min(...[before, after].filter((v): v is number => v !== null), Infinity) : null;
  const mv = await moved(page, appear && Number.isFinite(insert) ? insert : null);
  const r = await page.evaluate(() => { const m = (window as any).__mp; const worst = [...m.shifts].sort((a: any, b: any) => b.v - a.v)[0]; return { all: m.all, official: m.official, worst: worst ? `${worst.v} @ ${worst.at}` : "", list: m.shifts.slice(0, 6).map((s: any) => `${s.v} @ ${s.at}`) }; });
  return { name, viewport, expands, clsAll: +r.all.toFixed(4), clsOfficial: +r.official.toFixed(4), worst: r.worst, moved: mv, shifts: r.list };
}

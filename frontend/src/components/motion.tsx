"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** Chuyển động dùng chung (Q-106). Thời lượng/easing lấy từ token CSS (tokens.css), không viết số ở đây. Không thư viện ngoài. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function tokenMs(name: string, fallback: number): number {
  if (typeof document === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();   // trình dựng CSS có thể viết 900ms thành .9s
  const v = parseFloat(raw) * (/\ds$/.test(raw) && !/ms$/.test(raw) ? 1000 : 1);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

/** Số đếm lên/xuống. Có `from`: lần đầu đếm từ `from` tới `value`. Không có `from`: lần đầu hiện thẳng, chỉ đếm khi `value` ĐỔI.
 * Chỉ để trình bày: giá trị tiền do backend quyết định, ở đây chỉ nội suy hiển thị. Giảm chuyển động: hiện thẳng số cuối. */
export function AnimatedNumber({ value, format, from }: { value: number; format: (n: number) => string; from?: number }) {
  const [shown, setShown] = useState(() => (from !== undefined && !prefersReducedMotion() ? from : value));
  const current = useRef(shown);
  useEffect(() => {
    const start = current.current;
    if (start === value) return;
    if (prefersReducedMotion()) { current.current = value; setShown(value); return; }
    const duration = tokenMs("--duration-count", 900);
    let raf = 0; let t0 = 0;
    const tick = (t: number) => {
      t0 ||= t;
      const k = clamp((t - t0) / duration), eased = 1 - (1 - k) ** 3;
      const now = k >= 1 ? value : Math.round(start + (value - start) * eased);
      current.current = now; setShown(now);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{format(shown)}</>;
}

/** Hiện dần + trượt lên khi cuộn tới, MỘT lần. Chỉ phần tử `[data-reveal]` đang nằm DƯỚI màn hình mới bị ẩn trước (không nháy phần đã thấy).
 * Không có IntersectionObserver hoặc giảm chuyển động: không ẩn gì, nội dung luôn đầy đủ. */
export function useReveal(root: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const box = root.current;
    if (!box || !active || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;
    const els = [...box.querySelectorAll<HTMLElement>("[data-reveal]")];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.revealState = "shown"; io.unobserve(e.target); }
    }, { threshold: 0.12 });
    for (const el of els) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) continue;
      el.dataset.revealState = "hidden"; io.observe(el);
    }
    return () => { io.disconnect(); for (const el of els) delete el.dataset.revealState; };
  }, [root, active]);
}

/** "Hành trình" các bước: đường nối vẽ dần theo tiến độ cuộn, từng bước sáng lên khi tới. Không JS hoặc giảm chuyển động: vẽ đủ, sáng hết. */
export function Journey({ steps }: { steps: readonly { title: string; text: string }[] }) {
  const ol = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = ol.current; if (!list) return;
    const dots = [...list.querySelectorAll<HTMLElement>("[data-dot]")], lines = [...list.querySelectorAll<HTMLElement>("[data-line]")];
    const paint = (p: number) => {
      const reach = p * (dots.length - 1);
      dots.forEach((d, i) => { d.dataset.lit = String(i === 0 ? p > 0 : reach >= i); });
      lines.forEach((l, i) => l.style.setProperty("--fill", String(clamp(reach - i))));
    };
    if (prefersReducedMotion()) { paint(1); return; }
    let raf = 0;
    const update = () => { raf = 0; const r = list.getBoundingClientRect(); paint(clamp((window.innerHeight * 0.75 - r.top) / r.height)); };
    const on = () => { raf ||= requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return <ol ref={ol} data-reveal-stagger className="mt-8 grid gap-5 md:grid-cols-4">{steps.map((s, i) => <li key={s.title} data-reveal className="grid grid-cols-[2.5rem_1fr] gap-x-4 md:block">
    <div className="flex flex-col items-center md:flex-row">
      <span data-dot className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-on-primary transition-colors data-[lit=false]:bg-border data-[lit=false]:text-muted">{i + 1}</span>
      {i < steps.length - 1 && <span aria-hidden="true" className="relative -mb-5 mt-1 w-0.5 flex-1 bg-border md:mx-1 md:-mr-6 md:mb-0 md:mt-0 md:h-0.5 md:w-auto"><span data-line className="absolute inset-0 origin-top scale-y-(--fill,1) bg-primary md:origin-left md:scale-x-(--fill,1) md:scale-y-100" /></span>}
    </div>
    <div className="lift rounded-lg border border-border bg-surface p-5 md:mt-4"><h3 className="text-h3 font-bold">{s.title}</h3><p className="mt-2 text-body">{s.text}</p></div>
  </li>)}</ol>;
}

/** Vùng mở/đóng mượt theo chiều cao (grid 0fr↔1fr): nội dung chèn vào KHÔNG nhảy mà trượt xuống từ từ. Đóng thì nội dung vẫn trong DOM nhưng ẩn khỏi trình đọc màn hình. */
export function Expand({ open, children, onOpened }: { open: boolean; children: ReactNode; onOpened?: () => void }) {
  return <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-(--duration-base) ease-(--ease-out) data-[open=true]:grid-rows-[1fr]" data-open={open} aria-hidden={open ? undefined : true} inert={!open} onTransitionEnd={(e) => { if (open && e.target === e.currentTarget) onOpened?.(); }}><div className="min-h-0 overflow-hidden">{children}</div></div>;
}

/** Hoạt ảnh lặp vô hạn (`[data-loop]`: thẻ ví lơ lửng, skeleton shimmer) chỉ chạy khi đang thấy: dừng khi ra khỏi màn hình
 * (IntersectionObserver → `data-offscreen`) và khi tab ẩn (`html[data-tab-hidden]`). CSS ở globals.css. Gắn một lần ở layout gốc. */
export function LoopGuard() {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => { if (document.hidden) root.setAttribute("data-tab-hidden", ""); else root.removeAttribute("data-tab-hidden"); };
    sync(); document.addEventListener("visibilitychange", sync);
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      for (const e of entries) (e.target as HTMLElement).dataset.offscreen = String(!e.isIntersecting);
    });
    const seen = new WeakSet<Element>();
    const scan = () => { if (!io) return; for (const el of document.querySelectorAll("[data-loop]")) if (!seen.has(el)) { seen.add(el); io.observe(el); } };
    scan();
    const mo = new MutationObserver(scan); mo.observe(document.body, { childList: true, subtree: true });
    return () => { document.removeEventListener("visibilitychange", sync); mo.disconnect(); io?.disconnect(); root.removeAttribute("data-tab-hidden"); };
  }, []);
  return null;
}

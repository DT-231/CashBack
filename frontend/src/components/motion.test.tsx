// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AnimatedNumber, prefersReducedMotion } from "./motion";

const fmt = (n: number) => `${n} ₫`;
function reduced(on: boolean) { window.matchMedia = ((q: string) => ({ matches: on && q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} })) as never; }
beforeEach(() => { vi.useFakeTimers(); reduced(false); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

it("có from: đếm từ from lên value rồi dừng đúng ở value", () => {
  const { container } = render(<AnimatedNumber from={0} value={1000} format={fmt} />);
  expect(container.textContent).toBe("0 ₫");
  const seen = new Set<string>();
  for (let i = 0; i < 70; i++) { act(() => { vi.advanceTimersByTime(16); }); seen.add(container.textContent ?? ""); }
  expect(seen.size).toBeGreaterThan(5);
  expect(container.textContent).toBe("1000 ₫");
});
it("không có from: lần đầu hiện thẳng, đổi giá trị thì đếm tới giá trị mới", () => {
  const { container, rerender } = render(<AnimatedNumber value={500} format={fmt} />);
  expect(container.textContent).toBe("500 ₫");
  rerender(<AnimatedNumber value={900} format={fmt} />);
  act(() => { vi.advanceTimersByTime(100); });
  const mid = parseInt(container.textContent ?? "0"); expect(mid).toBeGreaterThan(500); expect(mid).toBeLessThan(900);
  act(() => { vi.advanceTimersByTime(2000); });
  expect(container.textContent).toBe("900 ₫");
});
it("giảm chuyển động: hiện thẳng số cuối, không đếm", () => {
  reduced(true); expect(prefersReducedMotion()).toBe(true);
  const { container, rerender } = render(<AnimatedNumber from={0} value={1000} format={fmt} />);
  expect(container.textContent).toBe("1000 ₫");
  rerender(<AnimatedNumber from={0} value={2000} format={fmt} />);
  act(() => { vi.advanceTimersByTime(16); });
  expect(container.textContent).toBe("2000 ₫");
});

it("đọc được thời lượng token dù trình dựng CSS viết 900ms thành .9s", () => {
  document.documentElement.style.setProperty("--duration-count", ".9s");
  const { container } = render(<AnimatedNumber from={0} value={1000} format={fmt} />);
  act(() => { vi.advanceTimersByTime(300); });
  const mid = parseInt(container.textContent ?? "0"); expect(mid).toBeGreaterThan(0); expect(mid).toBeLessThan(1000);   // sau 300ms của 900ms: còn đang đếm
  document.documentElement.style.removeProperty("--duration-count");
});

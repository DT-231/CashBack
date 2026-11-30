import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");
it("chỉ có một khối reduced-motion, giữ mờ dần ≤100 ms và không ép animation-duration bằng !important", () => {
  expect(css.match(/prefers-reduced-motion/g)).toHaveLength(1);
  expect(css).toMatch(/\.animate-drop, \.animate-slide-up \{ animation: fade 100ms linear; \}/);
  expect(css).toMatch(/\.animate-shimmer \{ animation: none; \}/);
  expect(css).toMatch(/\.animate-route \{ animation: none; \}/);
  expect(css).not.toMatch(/animation-duration:[^;]*!important/);
});

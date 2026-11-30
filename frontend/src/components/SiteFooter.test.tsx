// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { SiteFooter } from "./SiteFooter";
afterEach(cleanup);
it("dẫn tới trang hỗ trợ và câu hỏi thường gặp", () => {
  render(<SiteFooter />);
  expect(screen.getByRole("link", { name: "Hỗ trợ" }).getAttribute("href")).toBe("/support");
  expect(screen.getByRole("link", { name: "Câu hỏi thường gặp" }).getAttribute("href")).toBe("/#faq");
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { AuthLayout } from "./AuthLayout";
afterEach(cleanup);
it("hiển thị nội dung và liên kết hỗ trợ", () => {
  render(<AuthLayout><h1>Đăng nhập</h1></AuthLayout>);
  expect(screen.getByRole("heading", { name: "Đăng nhập" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Hỗ trợ" }).getAttribute("href")).toBe("/support");
});

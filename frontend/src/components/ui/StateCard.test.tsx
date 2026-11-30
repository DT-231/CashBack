// @vitest-environment jsdom
import Link from "next/link";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { StateCard } from "./StateCard";

afterEach(cleanup);
describe("StateCard", () => {
  it("có tiêu đề h1, mô tả và hành động", () => {
    render(<StateCard icon={<i />} title="Không tìm thấy trang" action={<Link href="/">Về trang chủ</Link>}>Mô tả</StateCard>);
    expect(screen.getByRole("heading", { level: 1, name: "Không tìm thấy trang" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Về trang chủ" }).getAttribute("href")).toBe("/");
    expect(screen.getByText("Mô tả")).not.toBeNull();
  });
});

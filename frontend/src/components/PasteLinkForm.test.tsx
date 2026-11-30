// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { PasteLinkForm } from "./PasteLinkForm";
afterEach(cleanup);
function Harness({ onSubmit }: { onSubmit: () => void }) { const [v, setV] = useState(""); return <PasteLinkForm value={v} onChange={setV} onSubmit={onSubmit} />; }

it("QA-001: ô trống hiện lỗi tiếng Việt, không dùng kiểm tra của trình duyệt", () => {
  const onSubmit = vi.fn();
  const { container } = render(<Harness onSubmit={onSubmit} />);
  expect(container.querySelector("form")?.noValidate).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Tạo link hoàn tiền" }));
  const input = screen.getByLabelText("Link sản phẩm Shopee");
  expect(screen.getByRole("alert").textContent).toBe("Hãy dán link sản phẩm Shopee vào ô trên.");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  expect(document.activeElement).toBe(input);
  expect(onSubmit).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "abc" } });
  expect(screen.queryByRole("alert")).toBeNull();
});
it("link không phải URL bị chặn, link hợp lệ được gửi", () => {
  const onSubmit = vi.fn();
  render(<Harness onSubmit={onSubmit} />);
  const input = screen.getByLabelText("Link sản phẩm Shopee");
  fireEvent.change(input, { target: { value: "không phải link" } });
  fireEvent.click(screen.getByRole("button", { name: "Tạo link hoàn tiền" }));
  expect(screen.getByRole("alert").textContent).toMatch(/Link chưa đúng/);
  fireEvent.change(input, { target: { value: " https://shopee.vn/a-i.1.2 " } });
  fireEvent.click(screen.getByRole("button", { name: "Tạo link hoàn tiền" }));
  expect(onSubmit).toHaveBeenCalledTimes(1);
});
it("QA-002: chỉ một vòng focus, đặt ở cả cụm", () => {
  const { container } = render(<Harness onSubmit={() => {}} />);
  expect(screen.getByLabelText("Link sản phẩm Shopee").className).toContain("focus-visible:outline-none");
  expect(container.querySelector("form > div")?.className).toContain("has-[input:focus-visible]:outline-3");
});

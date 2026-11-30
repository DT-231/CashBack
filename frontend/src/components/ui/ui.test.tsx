// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Button, BottomSheet, Dialog, MoneyTrack, StatusBadge } from "./index";

afterEach(cleanup);
describe("Button", () => {
  it("loading chặn bấm và báo aria-busy", () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Gửi</Button>);
    const b = screen.getByRole("button") as HTMLButtonElement;
    expect(b.disabled).toBe(true); expect(b.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(b); expect(onClick).not.toHaveBeenCalled();
  });
  it("dùng class pill theo kiểu và cỡ", () => {
    render(<Button variant="danger-ghost" size="sm">Từ chối</Button>);
    const c = screen.getByRole("button").className; expect(c).toContain("rounded-full"); expect(c).toContain("text-error-text"); expect(c).toContain("min-h-10");
  });
});
describe("MoneyTrack", () => {
  it("đánh dấu bước hiện tại, mobile ẩn nhãn các bước khác", () => {
    render(<MoneyTrack step={2} showAllLabels={false} />);
    expect(screen.getByText("Có thể rút").closest("li")?.getAttribute("aria-current")).toBe("step");
    expect(screen.getByText("Đang chờ").className).toContain("sr-only");
  });
});
describe("StatusBadge", () => { it("hiện nhãn", () => { render(<StatusBadge tone="success">Đã chi trả</StatusBadge>); expect(screen.getByText("Đã chi trả")).not.toBeNull(); }); });
describe("Dialog / BottomSheet có children (Q-69)", () => {
  it("Dialog render nội dung, Esc và nút Đóng gọi onClose", () => {
    const onClose = vi.fn();
    render(<Dialog open title="Vì sao tiền đang chờ?" onClose={onClose}><p>nội dung</p></Dialog>);
    expect(screen.getByRole("dialog", { name: "Vì sao tiền đang chờ?" })).not.toBeNull();
    expect(screen.getByText("nội dung")).not.toBeNull();
    fireEvent.keyDown(document, { key: "Escape" }); expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Đóng" })); expect(onClose).toHaveBeenCalledTimes(2);
  });
  it("đóng thì không render", () => { render(<BottomSheet open={false} title="x" onClose={() => {}}>a</BottomSheet>); expect(screen.queryByRole("dialog")).toBeNull(); });
});

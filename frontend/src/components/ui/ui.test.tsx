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
    expect(b.getAttribute("aria-disabled")).toBe("true"); expect(b.disabled).toBe(false); expect(b.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(b); expect(onClick).not.toHaveBeenCalled();
  });
  it("disabled thì không gọi onClick; nút thường bấm được", () => {
    const onClick = vi.fn();
    render(<><Button disabled onClick={onClick}>Khóa</Button><Button variant="danger-ghost" size="sm" onClick={onClick}>Từ chối</Button></>);
    fireEvent.click(screen.getByRole("button", { name: "Khóa" })); expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Từ chối" })); expect(onClick).toHaveBeenCalledTimes(1);
  });
});
describe("MoneyTrack", () => {
  it("đánh dấu bước hiện tại, mobile ẩn nhãn các bước khác", () => {
    render(<MoneyTrack step={2} showAllLabels={false} />);
    expect(screen.getByText("Có thể rút").closest("li")?.getAttribute("aria-current")).toBe("step");
    expect(screen.getByRole("list", { name: "Tiến trình hoàn tiền" })).not.toBeNull();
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
describe("Dialog focus trap (QA-018)", () => {
  it("Tab/Shift+Tab xoay vòng trong hộp, Esc đóng", () => {
    const onClose = vi.fn();
    render(<><button>ngoài</button><Dialog open title="Hộp" onClose={onClose}><button>Một</button><button>Hai</button></Dialog></>);
    const close = screen.getByRole("button", { name: "Đóng" }), two = screen.getByRole("button", { name: "Hai" });
    two.focus(); fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(two);
    screen.getByRole("button", { name: "ngoài" }).focus(); fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: "Escape" }); expect(onClose).toHaveBeenCalled();
  });
});

describe("Button khoá tạm (locked)", () => {
  it("aria-disabled, chặn bấm/submit, vẫn nhận focus; disabled thật vẫn là disabled", () => {
    const onClick = vi.fn(); const onSubmit = vi.fn((e: Event) => e.preventDefault());
    render(<form onSubmit={onSubmit as never}><Button type="submit" locked onClick={onClick}>Gửi lại sau 42 giây</Button><Button type="button" disabled>Tắt</Button></form>);
    const b = screen.getByRole("button", { name: "Gửi lại sau 42 giây" }) as HTMLButtonElement;
    b.focus(); expect(document.activeElement).toBe(b);
    fireEvent.click(b); expect(onClick).not.toHaveBeenCalled(); expect(onSubmit).not.toHaveBeenCalled();
    expect(b.getAttribute("aria-disabled")).toBe("true"); expect(b.disabled).toBe(false);
    expect((screen.getByRole("button", { name: "Tắt" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

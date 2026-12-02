// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CopyButton, SyncBanner, Toast } from "./index";

afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("Toast", () => {
  it("báo qua role=status và tự đóng sau thời gian định sẵn", () => {
    vi.useFakeTimers(); const onClose = vi.fn();
    render(<Toast ms={1000} onClose={onClose}>Đã sao chép link</Toast>);
    expect(screen.getByRole("status").textContent).toBe("Đã sao chép link");
    act(() => { vi.advanceTimersByTime(999); }); expect(onClose).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(2); }); expect(onClose).not.toHaveBeenCalled();     // đang trượt ra
    fireEvent.animationEnd(screen.getByRole("status")); expect(onClose).toHaveBeenCalledTimes(1);
  });
  it("lỗi dùng role=alert, không tự ẩn, đóng bằng tay", () => {
    vi.useFakeTimers(); const onClose = vi.fn();
    render(<Toast tone="error" ms={1000} onClose={onClose}>Lỗi</Toast>);
    expect(screen.getByRole("alert")).not.toBeNull();
    act(() => { vi.advanceTimersByTime(5000); }); expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Đóng thông báo" })); fireEvent.animationEnd(screen.getByRole("alert")); expect(onClose).toHaveBeenCalledTimes(1);
  });
});
describe("SyncBanner (S-09)", () => {
  it("hiện trạng thái đang đồng bộ và cũ", () => {
    render(<SyncBanner />); expect(screen.getByRole("status").textContent).toContain("Đang đồng bộ");
    cleanup(); render(<SyncBanner state="stale" ageHours={5} />); expect(screen.getByRole("status").textContent).toContain("cách đây 5 giờ");
  });
});

import { ErrorRetry } from "./index";
describe("ErrorRetry", () => {
  it("báo lỗi qua role=alert và có nút Thử lại gọi onRetry", () => {
    const onRetry = vi.fn();
    render(<ErrorRetry onRetry={onRetry}>Không kết nối được máy chủ</ErrorRetry>);
    expect(screen.getByRole("alert").textContent).toBe("Không kết nối được máy chủ");
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" })); expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("CopyButton + Toast", () => {
  it("sao chép thành công hiện toast Đã sao chép link; lỗi hiện toast lỗi đóng bằng tay", async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("no"));
    Object.assign(navigator, { clipboard: { writeText } });
    render(<CopyButton value="https://x.test/a" />);
    fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
    expect((await screen.findByRole("status")).textContent).toBe("Đã sao chép link"); expect(writeText).toHaveBeenCalledWith("https://x.test/a");
    cleanup(); render(<CopyButton value="https://x.test/a" />);
    fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Không sao chép được");
  });
});

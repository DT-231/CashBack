// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SyncBanner, Toast } from "./index";

afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("Toast", () => {
  it("báo qua role=status và tự đóng sau thời gian định sẵn", () => {
    vi.useFakeTimers(); const onClose = vi.fn();
    render(<Toast ms={1000} onClose={onClose}>Đã sao chép link</Toast>);
    expect(screen.getByRole("status").textContent).toBe("Đã sao chép link");
    act(() => { vi.advanceTimersByTime(999); }); expect(onClose).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(2); }); expect(onClose).toHaveBeenCalledTimes(1);
  });
  it("lỗi dùng role=alert, không tự ẩn, đóng bằng tay", () => {
    vi.useFakeTimers(); const onClose = vi.fn();
    render(<Toast tone="error" ms={1000} onClose={onClose}>Lỗi</Toast>);
    expect(screen.getByRole("alert")).not.toBeNull();
    act(() => { vi.advanceTimersByTime(5000); }); expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Đóng thông báo" })); expect(onClose).toHaveBeenCalledTimes(1);
  });
});
describe("SyncBanner (S-09)", () => {
  it("hiện trạng thái đang đồng bộ và cũ", () => {
    render(<SyncBanner />); expect(screen.getByRole("status").textContent).toContain("Đang đồng bộ");
    cleanup(); render(<SyncBanner state="stale" lastSynced="10:00 hôm nay" />); expect(screen.getByRole("status").textContent).toContain("10:00 hôm nay");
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

// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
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
  it("lỗi dùng role=alert", () => { render(<Toast tone="error" onClose={() => {}}>Lỗi</Toast>); expect(screen.getByRole("alert")).not.toBeNull(); });
});
describe("SyncBanner (S-09)", () => {
  it("hiện trạng thái đang đồng bộ và cũ", () => {
    render(<SyncBanner />); expect(screen.getByRole("status").textContent).toContain("Đang đồng bộ");
    cleanup(); render(<SyncBanner state="stale" lastSynced="10:00 hôm nay" />); expect(screen.getByRole("status").textContent).toContain("10:00 hôm nay");
  });
});

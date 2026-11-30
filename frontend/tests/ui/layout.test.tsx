// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => "/links" }));
vi.mock("@/lib/api-client", () => ({
  ApiError: class ApiError extends Error {
    constructor(public status: number, public code: string, message: string) { super(message); }
    get isAuth() { return this.status === 401 && (this.code === "session_expired" || this.code === "unauthorized"); }
  },
  api: { me: vi.fn(), logout: vi.fn(), wallet: vi.fn() },
}));
import { ApiError, api } from "@/lib/api-client";
import MemberLayout from "../../src/app/(member)/layout";

beforeEach(() => { vi.clearAllMocks(); vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@b.com", role: "member", status: "active" }); vi.mocked(api.logout).mockResolvedValue(undefined); vi.mocked(api.wallet).mockResolvedValue({ pending_vnd: 0, available_vnd: 250000, held_vnd: 0, share_pct: 60 }); });
afterEach(cleanup);

describe("MemberLayout", () => {
  it("chuyển về đăng nhập và không hiện nội dung khi phiên hết hạn", async () => {
    vi.mocked(api.me).mockRejectedValue(new ApiError(401, "session_expired", "expired", null));
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
    expect(screen.queryByText("Nội dung thành viên")).toBeNull();
  });

  it("gọi đăng xuất rồi chuyển trang kể cả khi API lỗi", async () => {
    vi.mocked(api.logout).mockRejectedValue(new Error("expired"));
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    fireEvent.click(await screen.findByRole("button", { name: "Menu tài khoản" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Đăng xuất" }));
    await waitFor(() => expect(api.logout).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });

  it("hiện số dư Có thể rút và email trong menu tài khoản; Esc đóng menu", async () => {
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    expect((await screen.findByRole("link", { name: /Có thể rút/ })).textContent).toContain("250.000");
    const trigger = screen.getByRole("button", { name: "Menu tài khoản" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("a@b.com")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Tài khoản" }).getAttribute("href")).toBe("/account");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("không có số dư khi ví lỗi nhưng layout vẫn hiện", async () => {
    vi.mocked(api.wallet).mockRejectedValue(new Error("x"));
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    expect(await screen.findByText("Nội dung thành viên")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Có thể rút/ })).toBeNull();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
const path = vi.hoisted(() => ({ value: "/links" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => path.value }));
vi.mock("@/lib/api-client", () => ({
  ApiError: class ApiError extends Error {
    constructor(public status: number, public code: string, message: string) { super(message); }
    get isAuth() { return this.status === 401 && (this.code === "session_expired" || this.code === "unauthorized"); }
  },
  api: { me: vi.fn(), logout: vi.fn(), wallet: vi.fn(), syncStatus: vi.fn() },
}));
import { ApiError, api } from "@/lib/api-client";
import MemberLayout from "../../src/app/(member)/layout";

beforeEach(() => { path.value = "/links"; vi.clearAllMocks(); vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@b.com", role: "member", status: "active" }); vi.mocked(api.logout).mockResolvedValue(undefined); vi.mocked(api.wallet).mockResolvedValue({ pending_vnd: 0, available_vnd: 250000, held_vnd: 0, share_pct: 60 }); vi.mocked(api.syncStatus).mockResolvedValue({ healthy: true }); });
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
    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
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
    expect(within(screen.getByText("a@b.com").parentElement!).getByRole("link", { name: "Tài khoản" }).getAttribute("href")).toBe("/account");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("a@b.com")).toBeNull();
  });

  it("không có số dư khi ví lỗi nhưng layout vẫn hiện", async () => {
    vi.mocked(api.wallet).mockRejectedValue(new Error("x"));
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    expect(await screen.findByText("Nội dung thành viên")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Có thể rút/ })).toBeNull();
  });

  it("tải lại số dư khi đổi trang và khi nhận sự kiện ví đổi, không reload", async () => {
    const { rerender } = render(<MemberLayout><p>x</p></MemberLayout>);
    await screen.findByRole("link", { name: /Có thể rút/ });
    expect(api.wallet).toHaveBeenCalledTimes(1);
    vi.mocked(api.wallet).mockResolvedValue({ pending_vnd: 0, available_vnd: 90000, held_vnd: 0, share_pct: 60 });
    window.dispatchEvent(new Event("cashback:wallet-changed"));
    await waitFor(() => expect(screen.getByRole("link", { name: /Có thể rút/ }).textContent).toContain("90.000"));
    expect(api.wallet).toHaveBeenCalledTimes(2);
    path.value = "/orders";
    rerender(<MemberLayout><p>x</p></MemberLayout>);
    await waitFor(() => expect(api.wallet).toHaveBeenCalledTimes(3));
  });

  it.each([true, false])("hiện banner đồng bộ khi healthy là %s", async (healthy) => {
    vi.mocked(api.syncStatus).mockResolvedValue({ healthy });
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    await waitFor(() => expect(api.syncStatus).toHaveBeenCalled());
    if (healthy) expect(screen.queryByText(/Đồng bộ đơn hàng đang chậm/)).toBeNull();
    else { const banner = await screen.findByText(/Đồng bộ đơn hàng đang chậm/); expect(banner.textContent).not.toMatch(/giờ|lần cuối/); expect(banner.parentElement?.parentElement?.previousElementSibling?.tagName).toBe("HEADER"); }
  });

  it("bỏ qua lỗi trạng thái đồng bộ", async () => {
    vi.mocked(api.syncStatus).mockRejectedValue(new Error("offline"));
    render(<MemberLayout><p>Nội dung thành viên</p></MemberLayout>);
    expect(await screen.findByText("Nội dung thành viên")).toBeTruthy();
    await waitFor(() => expect(api.syncStatus).toHaveBeenCalled());
    expect(screen.queryByText(/Đồng bộ đơn hàng đang chậm/)).toBeNull();
  });

  it("Ví sáng ở /withdraw", async () => {
    path.value = "/withdraw";
    render(<MemberLayout><p>x</p></MemberLayout>);
    await screen.findByText("x");
    expect(screen.getAllByRole("link", { name: "Ví" }).every((a) => a.getAttribute("aria-current") === "page")).toBe(true);
  });

  it("menu thành viên không có Rút tiền (vào từ Ví)", async () => {
    render(<MemberLayout><p>x</p></MemberLayout>);
    await screen.findByText("x");
    expect(screen.queryByRole("link", { name: "Rút tiền" })).toBeNull();
    expect(screen.getAllByRole("link", { name: "Ví" }).length).toBeGreaterThan(0);
  });
});

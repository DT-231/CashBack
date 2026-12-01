// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message); } get isAuth() { return this.status === 401; } }, api: { me: vi.fn(), syncStatus: vi.fn(), wallet: vi.fn(), myLinks: vi.fn(), linkSummary: vi.fn(), createLink: vi.fn() } }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));
import { api, ApiError } from "@/lib/api-client";
import MemberLayout from "@/app/(member)/layout";
beforeEach(() => { vi.clearAllMocks(); vi.mocked(api.syncStatus).mockResolvedValue({ healthy: true } as never); });
afterEach(cleanup);
// Header của "/" nằm ở layout dùng chung với khu thành viên (QA-022): test ở đây, không ở HomePage.
it("QA-003: Đăng nhập là nút pill phụ tách khỏi menu, Đăng ký là nút chính", async () => {
  vi.mocked(api.me).mockRejectedValue(new ApiError(401, "unauthorized", "", null));
  render(<MemberLayout><p>nội dung</p></MemberLayout>);
  const menu = await screen.findByRole("navigation", { name: "Điều hướng chính" });
  expect(menu.textContent).toBe("Trang chủCách nhận hoàn tiềnCâu hỏi thường gặp");
  expect(menu.contains(within(screen.getAllByRole("banner")[0]).getByRole("link", { name: "Đăng nhập" }))).toBe(false);
  expect(within(screen.getAllByRole("banner")[0]).getByRole("link", { name: "Đăng nhập" }).className).toContain("border");
  expect(within(screen.getAllByRole("banner")[0]).getByRole("link", { name: "Đăng ký" }).className).toContain("bg-primary");
});
it("QA-005: Trang chủ thành viên dùng header thành viên (menu + số dư + tab bar), không dùng menu khách", async () => {
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active" });
  vi.mocked(api.wallet).mockResolvedValue({ available_vnd: 100, pending_vnd: 0, held_vnd: 0, share_pct: 60 });
  render(<MemberLayout><p>nội dung</p></MemberLayout>);
  const menu = await screen.findByRole("navigation", { name: "Khu vực thành viên" });
  expect(within(menu).getByRole("link", { name: "Ví" })).toBeTruthy();
  expect(within(menu).getByRole("link", { name: "Đơn hàng" })).toBeTruthy();
  expect(await screen.findByRole("link", { name: "Có thể rút 100 ₫" })).toBeTruthy(); // số dư tải sau header: phải chờ, không getBy (test chập chờn)
  expect(screen.getByRole("navigation", { name: "Điều hướng chính" })).toBeTruthy();
  expect(within(screen.getAllByRole("banner")[0]).queryByRole("link", { name: "Câu hỏi thường gặp" })).toBeNull();
});

it("U-14: thành viên chưa xác minh email thấy banner kèm nút gửi lại; đã xác minh hoặc khách thì không", async () => {
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active", email_verified: false });
  vi.mocked(api.wallet).mockResolvedValue({ available_vnd: 0, pending_vnd: 0, held_vnd: 0, share_pct: 60 });
  render(<MemberLayout><p>nội dung</p></MemberLayout>);
  const banner = await screen.findByRole("region", { name: "Xác minh email" });
  expect(within(banner).getByRole("button", { name: "Gửi lại email xác minh" })).toBeTruthy();
  cleanup();
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active", email_verified: true });
  render(<MemberLayout><p>nội dung</p></MemberLayout>);
  await screen.findByRole("navigation", { name: "Khu vực thành viên" });
  expect(screen.queryByRole("region", { name: "Xác minh email" })).toBeNull();
  cleanup();
  vi.mocked(api.me).mockRejectedValue(new ApiError(401, "unauthorized", "", null));
  render(<MemberLayout><p>nội dung</p></MemberLayout>);
  await screen.findByRole("link", { name: "Đăng ký" });
  expect(screen.queryByRole("region", { name: "Xác minh email" })).toBeNull();
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message); } get isAuth() { return this.status === 401; } }, api: { me: vi.fn(), wallet: vi.fn(), myLinks: vi.fn(), linkSummary: vi.fn(), createLink: vi.fn() } }));
import { api, ApiError } from "@/lib/api-client";
import HomePage from "./HomePage";
beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); vi.mocked(api.linkSummary).mockResolvedValue({ total_links: 0, total_clicks: 0 }); });
afterEach(cleanup);
it("giữ link khách và mở lời mời đăng ký", async () => {
  vi.mocked(api.me).mockRejectedValue(new ApiError(401, "unauthorized", "", null));
  render(<HomePage />);
  fireEvent.change(await screen.findByLabelText("Link sản phẩm Shopee"), { target: { value: "https://example.com/item" } });
  fireEvent.click(screen.getByRole("button", { name: "Tạo link hoàn tiền" }));
  expect(sessionStorage.getItem("cashback-home-link")).toBe("https://example.com/item");
  expect(screen.getByRole("dialog", { name: "Đăng ký để nhận hoàn tiền" })).toBeTruthy();
  expect(api.createLink).not.toHaveBeenCalled();
});
it("thành viên tạo link được giữ lại và xem trạng thái tiền", async () => {
  sessionStorage.setItem("cashback-home-link", "https://example.com/item");
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active" });
  vi.mocked(api.wallet).mockResolvedValue({ available_vnd: 100, pending_vnd: 20, held_vnd: 0, share_pct: 60 });
  vi.mocked(api.myLinks).mockResolvedValue([]);
  vi.mocked(api.createLink).mockResolvedValue({ code: "x", go_url: null, direct_url: "https://example.com/item", product: { shop_id: 1, item_id: 1, name: null } });
  render(<HomePage />);
  expect(await screen.findByText(/Link được giữ lại/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Vì sao tiền đang chờ? →" }));
  expect(screen.getByRole("dialog", { name: "Vì sao tiền đang chờ?" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
  fireEvent.click(screen.getByRole("button", { name: "Tạo link hoàn tiền" }));
  await waitFor(() => expect(api.createLink).toHaveBeenCalledWith("https://example.com/item"));
  expect(await screen.findByText("Link chuyển hướng chưa sẵn sàng")).toBeTruthy();
  expect(sessionStorage.getItem("cashback-home-link")).toBeNull();
});

it("dùng tổng API thay vì hai link gần đây và hiện tổng đã nhận bằng 0", async () => {
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active" });
  vi.mocked(api.wallet).mockResolvedValue({ available_vnd: 100, pending_vnd: 20, held_vnd: 1, share_pct: 60, paid_total_vnd: 0 });
  vi.mocked(api.myLinks).mockResolvedValue([1, 2].map((id) => ({ code: String(id), go_url: null, product: { shop_id: 1, item_id: id, name: `Sản phẩm ${id}` }, created_at: "2026-12-01T03:04:00Z", clicks: 1 })));
  vi.mocked(api.linkSummary).mockResolvedValue({ total_links: 120, total_clicks: 456 });
  render(<HomePage />);
  expect(await screen.findByText("120")).toBeTruthy();
  expect(screen.getByText("456")).toBeTruthy();
  expect(screen.getByText("0 ₫")).toBeTruthy();
  expect(screen.getByText("Tổng đã nhận")).toBeTruthy();
  expect(screen.getByText("Sản phẩm 1")).toBeTruthy();
  expect(screen.getByText("Sản phẩm 2")).toBeTruthy();
  expect(screen.queryByText(/Trong .* link gần nhất/)).toBeNull();
});
it("lỗi tổng link không ảnh hưởng số dư và danh sách, ẩn tổng đã nhận khi thiếu", async () => {
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active" });
  vi.mocked(api.wallet).mockResolvedValue({ available_vnd: 100, pending_vnd: 20, held_vnd: 0, share_pct: 60 });
  vi.mocked(api.myLinks).mockResolvedValue([]);
  vi.mocked(api.linkSummary).mockRejectedValue(new Error("offline"));
  render(<HomePage />);
  expect(within(await screen.findByRole("main")).getByText("100 ₫")).toBeTruthy();
  expect(screen.getByText("Link gần đây")).toBeTruthy();
  expect(screen.queryByText("Link đã tạo")).toBeNull();
  expect(screen.queryByText("Lượt click")).toBeNull();
  expect(screen.queryByText("Tổng đã nhận")).toBeNull();
});
it("QA-003: Đăng nhập là nút pill phụ tách khỏi menu, Đăng ký là nút chính", async () => {
  vi.mocked(api.me).mockRejectedValue(new ApiError(401, "unauthorized", "", null));
  render(<HomePage />);
  const menu = await screen.findByRole("navigation", { name: "Điều hướng chính" });
  expect(menu.textContent).toBe("Trang chủCách nhận hoàn tiềnCâu hỏi thường gặp");
  expect(menu.contains(within(screen.getAllByRole("banner")[0]).getByRole("link", { name: "Đăng nhập" }))).toBe(false);
  expect(within(screen.getAllByRole("banner")[0]).getByRole("link", { name: "Đăng nhập" }).className).toContain("border");
  expect(within(screen.getAllByRole("banner")[0]).getByRole("link", { name: "Đăng ký" }).className).toContain("bg-primary");
});
it("QA-005: Trang chủ thành viên dùng header thành viên (menu + số dư + tab bar), không dùng menu khách", async () => {
  vi.mocked(api.me).mockResolvedValue({ id: 1, email: "a@example.com", role: "member", status: "active" });
  vi.mocked(api.wallet).mockResolvedValue({ available_vnd: 100, pending_vnd: 0, held_vnd: 0, share_pct: 60 });
  vi.mocked(api.myLinks).mockResolvedValue([]);
  render(<HomePage />);
  const menu = await screen.findByRole("navigation", { name: "Khu vực thành viên" });
  expect(within(menu).getByRole("link", { name: "Ví" })).toBeTruthy();
  expect(within(menu).getByRole("link", { name: "Đơn hàng" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Có thể rút 100 ₫" })).toBeTruthy();
  expect(screen.getByRole("navigation", { name: "Điều hướng chính" })).toBeTruthy();
  expect(within(screen.getAllByRole("banner")[0]).queryByRole("link", { name: "Câu hỏi thường gặp" })).toBeNull();
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message); } get isAuth() { return this.status === 401; } }, api: { me: vi.fn(), wallet: vi.fn(), myLinks: vi.fn(), createLink: vi.fn() } }));
import { api, ApiError } from "@/lib/api-client";
import HomePage from "./HomePage";
beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); });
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

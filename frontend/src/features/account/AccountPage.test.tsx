// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ replace: vi.fn(), me: vi.fn(), logout: vi.fn(), banks: vi.fn(), rules: vi.fn() }));
const router = { replace: mocks.replace };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number) { super(); } get isAuth() { return this.status === 401; } }, api: { me: mocks.me, logout: mocks.logout, bankAccounts: mocks.banks, withdrawalRules: mocks.rules } }));
import { ApiError } from "@/lib/api-client";
import AccountPage from "./AccountPage";

beforeEach(() => { vi.clearAllMocks(); mocks.me.mockResolvedValue({ email: "member@example.com", status: "active" }); mocks.logout.mockResolvedValue(undefined); mocks.banks.mockResolvedValue([]); mocks.rules.mockResolvedValue({ bank_change_cooldown_hours: 48 }); });
afterEach(cleanup);
it("hiện email và đăng xuất", async () => {
  render(<AccountPage />);
  expect(await screen.findByText("member@example.com")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/login"));
  expect(mocks.logout).toHaveBeenCalledTimes(1);
});
it("chuyển đăng nhập khi hết phiên và báo lỗi đăng xuất", async () => {
  mocks.me.mockRejectedValueOnce(new ApiError(401, "session_expired", "expired", null));
  render(<AccountPage />);
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/login"));
  cleanup();
  mocks.logout.mockRejectedValueOnce(new Error());
  render(<AccountPage />);
  await screen.findByText("member@example.com");
  fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
  expect(await screen.findByText("Không thể đăng xuất. Vui lòng thử lại.")).toBeTruthy();
});
it("hiện trạng thái, tài khoản ngân hàng (che số, nhãn chờ 48 giờ) và liên kết thêm tài khoản", async () => {
  mocks.banks.mockResolvedValue([{ id: 1, bank_code: "VCB", account_name: "NGUYEN VAN A", last4: "6789", usable_now: true, usable_from: "x", created_at: "x" }, { id: 2, bank_code: "TCB", account_name: "NGUYEN VAN A", last4: "1234", usable_now: false, usable_from: "x", created_at: "x" }]);
  render(<AccountPage />);
  expect(await screen.findByText("Hoạt động")).toBeTruthy();
  expect(await screen.findByText("VCB · •••• 6789")).toBeTruthy();
  expect(screen.getByText("Chờ 48 giờ")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Thêm tài khoản ngân hàng" }).getAttribute("href")).toBe("/withdraw");
});
it("lỗi tải tài khoản ngân hàng không chặn phần thông tin đăng nhập", async () => {
  mocks.banks.mockRejectedValue(new Error("x"));
  render(<AccountPage />);
  expect(await screen.findByText("member@example.com")).toBeTruthy();
  expect(await screen.findByText("Không thể tải tài khoản ngân hàng.")).toBeTruthy();
});

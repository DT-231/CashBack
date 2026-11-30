// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ replace: vi.fn(), me: vi.fn(), logout: vi.fn() }));
const router = { replace: mocks.replace };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number) { super(); } get isAuth() { return this.status === 401; } }, api: { me: mocks.me, logout: mocks.logout } }));
import { ApiError } from "@/lib/api-client";
import AccountPage from "./AccountPage";

beforeEach(() => { vi.clearAllMocks(); mocks.me.mockResolvedValue({ email: "member@example.com" }); mocks.logout.mockResolvedValue(undefined); });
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

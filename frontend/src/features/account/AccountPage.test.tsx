// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ replace: vi.fn(), me: vi.fn(), logout: vi.fn(), logoutAll: vi.fn(), changePassword: vi.fn(), setDefault: vi.fn(), deleteBank: vi.fn(), banks: vi.fn(), rules: vi.fn() }));
const router = { replace: mocks.replace };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number, public code = "", message = "", public requestId: string | null = null) { super(message); } get isAuth() { return this.status === 401; } }, api: { me: mocks.me, logout: mocks.logout, logoutAll: mocks.logoutAll, changePassword: mocks.changePassword, setDefaultBankAccount: mocks.setDefault, deleteBankAccount: mocks.deleteBank, bankAccounts: mocks.banks, withdrawalRules: mocks.rules } }));
import { ApiError } from "@/lib/api-client";
import AccountPage from "./AccountPage";

beforeEach(() => { vi.clearAllMocks(); mocks.me.mockResolvedValue({ email: "member@example.com", status: "active" }); mocks.logout.mockResolvedValue(undefined); mocks.logoutAll.mockResolvedValue(undefined); mocks.changePassword.mockResolvedValue({ ok: true }); mocks.setDefault.mockResolvedValue({}); mocks.deleteBank.mockResolvedValue(undefined); mocks.banks.mockResolvedValue([]); mocks.rules.mockResolvedValue({ bank_change_cooldown_hours: 48 }); });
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

const bank = { id: 1, bank_code: "VCB", account_name: "NGUYEN VAN A", last4: "6789", usable_now: true, is_default: false };
function fillPassword(value = "newpassword123") {
  fireEvent.change(screen.getByLabelText("Mật khẩu hiện tại"), { target: { value: "oldpassword" } });
  fireEvent.change(screen.getByLabelText("Mật khẩu mới"), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }));
}
it("đổi mật khẩu thành công và xóa các ô", async () => {
  render(<AccountPage />); await screen.findByText("member@example.com"); fillPassword();
  expect(await screen.findByText("Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.")).toBeTruthy();
  expect(mocks.changePassword).toHaveBeenCalledWith({ current_password: "oldpassword", new_password: "newpassword123" });
  expect((screen.getByLabelText("Mật khẩu hiện tại") as HTMLInputElement).value).toBe(""); expect((screen.getByLabelText("Mật khẩu mới") as HTMLInputElement).value).toBe("");
});
it.each([["wrong_password", 400, "Mật khẩu hiện tại không đúng", "Mật khẩu hiện tại"], ["password_unchanged", 400, "Mật khẩu mới phải khác mật khẩu hiện tại", "Mật khẩu mới"], ["rate_limited", 429, "Bạn thử quá nhiều lần. Vui lòng thử lại sau.", ""]])("báo lỗi đổi mật khẩu %s", async (code, status, message, field) => {
  mocks.changePassword.mockRejectedValueOnce(new ApiError(status, code, "", null)); render(<AccountPage />); await screen.findByText("member@example.com"); fillPassword();
  expect(await screen.findByText(message)).toBeTruthy(); if (field) expect(screen.getByLabelText(field).getAttribute("aria-invalid")).toBe("true");
});
it("kiểm tra mật khẩu ngắn và chống gửi hai lần", async () => {
  render(<AccountPage />); await screen.findByText("member@example.com"); fillPassword("short");
  expect(screen.getByText("Mật khẩu mới tối thiểu 10 ký tự")).toBeTruthy(); expect(mocks.changePassword).not.toHaveBeenCalled();
  let resolve!: (value: { ok: boolean }) => void; mocks.changePassword.mockReturnValueOnce(new Promise((r) => { resolve = r; }));
  fillPassword(); fireEvent.submit(screen.getByRole("button", { name: "Đổi mật khẩu" }).closest("form")!);
  expect(mocks.changePassword).toHaveBeenCalledTimes(1); expect(screen.getByRole("button", { name: "Đổi mật khẩu" }).getAttribute("aria-busy")).toBe("true"); resolve({ ok: true }); await screen.findByText("Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.");
});
it("hủy hoặc xác nhận đăng xuất mọi thiết bị", async () => {
  render(<AccountPage />); await screen.findByText("member@example.com"); fireEvent.click(screen.getByRole("button", { name: "Đăng xuất mọi thiết bị" }));
  expect(screen.getByRole("dialog", { name: "Đăng xuất mọi thiết bị?" })).toBeTruthy(); fireEvent.click(screen.getByRole("button", { name: "Hủy" })); expect(mocks.logoutAll).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Đăng xuất mọi thiết bị" })); fireEvent.click(screen.getByRole("button", { name: "Đăng xuất tất cả" }));
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/login")); expect(mocks.logoutAll).toHaveBeenCalledTimes(1);
});
it("lỗi đăng xuất mọi thiết bị giữ dialog", async () => {
  mocks.logoutAll.mockRejectedValueOnce(new Error()); render(<AccountPage />); await screen.findByText("member@example.com");
  fireEvent.click(screen.getByRole("button", { name: "Đăng xuất mọi thiết bị" })); fireEvent.click(screen.getByRole("button", { name: "Đăng xuất tất cả" }));
  expect(await screen.findByText("Không thể đăng xuất mọi thiết bị. Vui lòng thử lại.")).toBeTruthy(); expect(screen.getByRole("dialog")).toBeTruthy(); expect(mocks.replace).not.toHaveBeenCalled();
});
it.each([[true, "Email đã xác minh"], [false, "Email chưa xác minh"], [undefined, ""]])("hiển thị xác minh email %s", async (verified, label) => {
  mocks.me.mockResolvedValueOnce({ email: "member@example.com", status: "active", email_verified: verified }); render(<AccountPage />); await screen.findByText("member@example.com");
  if (label) expect(screen.getByText(label)).toBeTruthy(); else expect(screen.queryByText(/Email (đã|chưa) xác minh/)).toBeNull(); expect(Boolean(screen.queryByText("Xác minh email để có thể khôi phục tài khoản khi quên mật khẩu."))).toBe(verified === false);
});
it("đặt mặc định, xóa và tải lại danh sách", async () => {
  mocks.banks.mockResolvedValue([bank]); render(<AccountPage />); await screen.findByText("VCB · •••• 6789");
  fireEvent.click(screen.getByRole("button", { name: "Đặt làm mặc định" })); await waitFor(() => expect(mocks.banks).toHaveBeenCalledTimes(2)); expect(mocks.setDefault).toHaveBeenCalledWith(1);
  fireEvent.click(screen.getByRole("button", { name: "Xóa" })); expect(screen.getByRole("dialog", { name: "Xóa tài khoản VCB · •••• 6789?" })).toBeTruthy();
  fireEvent.click(screen.getAllByRole("button", { name: "Xóa" }).at(-1)!); await waitFor(() => expect(mocks.banks).toHaveBeenCalledTimes(3)); expect(mocks.deleteBank).toHaveBeenCalledWith(1);
});
it("tài khoản mặc định và lỗi xóa 409, 404", async () => {
  mocks.banks.mockResolvedValue([{ ...bank, is_default: true, last4: "123456789" }]); mocks.deleteBank.mockRejectedValueOnce(new ApiError(409, "bank_account_in_use", "", null)).mockRejectedValueOnce(new ApiError(404, "not_found", "", null));
  render(<AccountPage />); await screen.findByText("VCB · •••• 6789"); expect(screen.queryByText("123456789")).toBeNull(); expect(screen.getByText("Mặc định")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Đặt làm mặc định" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Xóa" })); fireEvent.click(screen.getAllByRole("button", { name: "Xóa" }).at(-1)!);
  expect(await screen.findByText("Tài khoản đang gắn với yêu cầu rút chưa xong")).toBeTruthy(); expect(screen.getByRole("dialog")).toBeTruthy(); fireEvent.click(screen.getAllByRole("button", { name: "Xóa" }).at(-1)!); await waitFor(() => expect(mocks.banks).toHaveBeenCalledTimes(2)); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

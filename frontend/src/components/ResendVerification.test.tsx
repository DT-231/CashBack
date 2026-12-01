// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/lib/api-client", () => {
  class ApiError extends Error { constructor(public status: number, public code: string, message: string, public requestId: string | null = null, public retryAfter: number | null = null) { super(message); } get isAuth() { return this.status === 401 && this.code === "unauthorized"; } }
  return { ApiError, api: { resendMyVerification: vi.fn() } };
});
import { ApiError, api } from "@/lib/api-client";
import { ResendVerification } from "./ResendVerification";

const button = () => screen.getByRole("button", { name: /^(Gửi|Đang gửi)/ });   // thông báo lỗi (Toast) cũng có nút Đóng
beforeEach(() => { vi.clearAllMocks(); vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

it("gửi xong: báo thành công, nút khóa và đếm ngược từ 60 giây tới khi bấm lại được", async () => {
  vi.mocked(api.resendMyVerification).mockResolvedValue({ ok: true });
  render(<ResendVerification />);
  expect(button().textContent).toBe("Gửi lại email xác minh");
  await act(async () => { fireEvent.click(button()); });
  expect(screen.getByRole("status").textContent).toContain("Đã gửi email xác minh");
  expect(button().textContent).toBe("Gửi lại sau 60 giây");
  expect((button() as HTMLButtonElement).disabled).toBe(true);
  await act(async () => { vi.advanceTimersByTime(1000); });
  expect(button().textContent).toBe("Gửi lại sau 59 giây");
  for (let i = 0; i < 59; i++) await act(async () => { vi.advanceTimersByTime(1000); });     // mỗi giây một lần render
  expect(button().textContent).toBe("Gửi lại email xác minh");
  expect((button() as HTMLButtonElement).disabled).toBe(false);
});

it("đang gửi: nút báo bận và bấm đúp chỉ gọi API một lần", async () => {
  let done!: () => void;
  vi.mocked(api.resendMyVerification).mockReturnValue(new Promise((r) => { done = () => r({ ok: true }); }));
  render(<ResendVerification />);
  await act(async () => { fireEvent.click(button()); fireEvent.click(button()); });
  expect(button().textContent).toBe("Đang gửi…");
  expect(button().getAttribute("aria-busy")).toBe("true");
  expect(api.resendMyVerification).toHaveBeenCalledTimes(1);
  await act(async () => { done(); });
});

it("bị từ chối 429 theo giây: báo đợi bao lâu và đếm ngược theo Retry-After", async () => {
  vi.mocked(api.resendMyVerification).mockRejectedValue(new ApiError(429, "rate_limited", "x", null, 42));
  render(<ResendVerification />);
  await act(async () => { fireEvent.click(button()); });
  expect(screen.getByRole("alert").textContent).toBe("Bạn gửi quá nhanh. Hãy đợi 42 giây rồi gửi lại." + "✕");
  expect(button().textContent).toBe("Gửi lại sau 42 giây");
});

it("hết 5 lần trong ngày (Retry-After lớn): báo giới hạn ngày, không đếm ngược 60 giây", async () => {
  vi.mocked(api.resendMyVerification).mockRejectedValue(new ApiError(429, "rate_limited", "x", null, 7200));
  render(<ResendVerification />);
  await act(async () => { fireEvent.click(button()); });
  expect(screen.getByRole("alert").textContent).toBe("Bạn đã gửi tối đa 5 email xác minh trong 24 giờ. Hãy thử lại sau." + "✕");
  expect(button().textContent).toBe("Gửi lại email xác minh");
});

it("lỗi mạng và lỗi khác có câu tiếng Việt riêng, nút bấm lại được; hết phiên thì về đăng nhập", async () => {
  render(<ResendVerification />);
  vi.mocked(api.resendMyVerification).mockRejectedValueOnce(new ApiError(0, "network", "x", null));
  await act(async () => { fireEvent.click(button()); });
  expect(screen.getByRole("alert").textContent).toBe("Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại." + "✕");
  vi.mocked(api.resendMyVerification).mockRejectedValueOnce(new ApiError(500, "server_error", "x", null));
  await act(async () => { fireEvent.click(button()); });
  expect(screen.getByRole("alert").textContent).toBe("Không gửi được email xác minh. Vui lòng thử lại." + "✕");
  vi.mocked(api.resendMyVerification).mockRejectedValueOnce(new ApiError(401, "unauthorized", "x", null));
  await act(async () => { fireEvent.click(button()); });
  expect(replace).toHaveBeenCalledWith("/login");
});

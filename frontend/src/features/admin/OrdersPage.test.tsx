// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { within, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import OrdersPage from "./OrdersPage";

const { adminOrders, replace, router } = vi.hoisted(() => { const replace = vi.fn(); return { adminOrders: vi.fn(), replace, router: { replace } }; });
vi.mock("@/lib/api-client", () => ({ ApiError: class ApiError extends Error { constructor(public status: number, public code: string, message: string, public requestId: string | null = null) { super(message); } get isAuth() { return this.status === 401 && ["session_expired", "unauthorized"].includes(this.code); } get isMfaRequired() { return this.status === 403 && this.code === "mfa_required"; } }, api: { adminOrders } }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
const order = (id: number, status = "PENDING", source_type = "user") => ({ id, order_sn: `order-${id}`, status, source_type, user_id: null, post_id: null, commission_micro: 123456, commission_vnd: 1234, purchase_time: null, completed_at: null });
describe("OrdersPage", () => {
  beforeEach(() => { adminOrders.mockReset(); replace.mockReset(); adminOrders.mockResolvedValue([order(1)]); }); afterEach(cleanup);
  it("passes selected filters to first and next pages and appends results", async () => {
    adminOrders.mockResolvedValueOnce([order(1)]).mockResolvedValueOnce(Array.from({ length: 50 }, (_, i) => order(i + 1))).mockResolvedValueOnce(Array.from({ length: 50 }, (_, i) => order(i + 1))).mockResolvedValueOnce([order(51)]); render(<OrdersPage />); await screen.findByText(/^#1 · order-1$/);
    fireEvent.change(screen.getByLabelText("Lọc trạng thái"), { target: { value: "COMPLETED" } }); await waitFor(() => expect(adminOrders).toHaveBeenLastCalledWith({ status: "COMPLETED", limit: 50, offset: 0 }));
    fireEvent.change(screen.getByLabelText("Lọc nguồn"), { target: { value: "post" } }); await waitFor(() => expect(adminOrders).toHaveBeenLastCalledWith({ status: "COMPLETED", source: "post", limit: 50, offset: 0 }));
    fireEvent.click(await screen.findByRole("button", { name: "Xem thêm" })); await screen.findByText(/^#51 · order-51$/); expect(adminOrders).toHaveBeenLastCalledWith({ status: "COMPLETED", source: "post", limit: 50, offset: 50 }); expect(screen.getByText(/^#1 · order-1$/)).toBeTruthy();
  });
  it("renders known status/source labels, null fields safely, and VND values", async () => {
    adminOrders.mockResolvedValue([order(1), order(2, "COMPLETED", "post"), order(3, "CANCELLED", "legacy"), order(4, "RETURNED", "unknown"), order(5, "FUTURE", "mystery")]); render(<OrdersPage />);
    await screen.findByText(/^#1 · order-1$/); for (const label of ["Đang chờ", "Hoàn thành", "Đã hủy", "Đã hoàn trả", "Người dùng", "Bài đăng", "Cũ", "Không rõ"]) expect(screen.getAllByText(new RegExp(label)).length).toBeGreaterThan(0);
    const rows = [...document.querySelectorAll("li")].slice(1).map((item) => item.textContent ?? "");
    expect(rows).toHaveLength(5);
    for (const expected of ["Đang chờ", "Hoàn thành", "Đã hủy", "Đã hoàn trả", "FUTURE"]) expect(rows.some((row) => row.includes(expected))).toBe(true);
    for (const expected of ["Người dùng", "Bài đăng", "Cũ", "Không rõ", "mystery"]) expect(rows.some((row) => row.includes(expected))).toBe(true);
    expect(rows.every((row) => row.includes("—") && row.includes("1.234 ₫"))).toBe(true);
    expect(document.body.textContent).not.toContain("123456"); expect(screen.queryByText(/Ngày mua:/)).toBeNull(); expect(screen.queryByText(/Ngày hoàn tất:/)).toBeNull();
  });
  it("hides pagination when the first page has fewer than 50 orders", async () => {
    adminOrders.mockResolvedValue([order(1), order(2)]);
    render(<OrdersPage />);
    await screen.findByText(/^#1 · order-1$/);
    expect(screen.queryByRole("button", { name: "Xem thêm" })).toBeNull();
  });
  it("shows empty state and redirects auth/MFA while displaying network errors", async () => {
    adminOrders.mockResolvedValueOnce([]); render(<OrdersPage />); expect(await screen.findByText("Không có đơn hàng.")).toBeTruthy();
    const ApiError = (await import("@/lib/api-client")).ApiError; cleanup(); adminOrders.mockRejectedValueOnce(new ApiError(401, "session_expired", "expired", null)); render(<OrdersPage />); await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
    cleanup(); replace.mockClear(); adminOrders.mockRejectedValueOnce(new ApiError(403, "mfa_required", "mfa", null)); render(<OrdersPage />); await waitFor(() => expect(replace).toHaveBeenCalledWith("/admin/mfa"));
    cleanup(); adminOrders.mockRejectedValueOnce(new ApiError(0, "network", "network", null)); render(<OrdersPage />); expect((await screen.findByRole("alert")).textContent).toContain("Không kết nối được máy chủ");
  });

  it("kiểm tra độ dài tìm kiếm và giữ bộ lọc khi tìm, phân trang và xóa", async () => {
    render(<OrdersPage />); await screen.findByText(/^#1 · order-1$/);
    const field = screen.getByRole("textbox", { name: "Tìm theo mã đơn" });
    fireEvent.change(field, { target: { value: "ab" } }); fireEvent.submit(field.closest("form")!);
    expect(screen.getByText("Nhập ít nhất 3 ký tự")).toBeTruthy(); expect(field.getAttribute("aria-invalid")).toBe("true"); expect(adminOrders).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByLabelText("Lọc trạng thái"), { target: { value: "COMPLETED" } });
    await waitFor(() => expect(adminOrders).toHaveBeenCalledTimes(2));
    fireEvent.change(screen.getByLabelText("Lọc nguồn"), { target: { value: "post" } });
    await waitFor(() => expect(adminOrders).toHaveBeenCalledTimes(3));
    adminOrders.mockResolvedValueOnce(Array.from({ length: 50 }, (_, i) => order(i + 1))).mockResolvedValueOnce([]).mockResolvedValueOnce([]);
    fireEvent.change(field, { target: { value: "abc" } }); fireEvent.submit(field.closest("form")!);
    await screen.findByRole("button", { name: "Xem thêm" });
    expect(adminOrders).toHaveBeenLastCalledWith({ status: "COMPLETED", source: "post", q: "abc", limit: 50, offset: 0 });
    fireEvent.click(screen.getByRole("button", { name: "Xem thêm" }));
    await waitFor(() => expect(adminOrders).toHaveBeenLastCalledWith({ status: "COMPLETED", source: "post", q: "abc", limit: 50, offset: 50 }));
    fireEvent.click(screen.getByRole("button", { name: "Xóa tìm kiếm" }));
    await screen.findByText("Không có đơn hàng.");
    expect(adminOrders).toHaveBeenLastCalledWith({ status: "COMPLETED", source: "post", limit: 50, offset: 0 });
  });

  it("hiện kết quả rỗng và chặn gửi tìm kiếm hai lần", async () => {
    render(<OrdersPage />); await screen.findByText(/^#1 · order-1$/);
    let resolve!: (value: ReturnType<typeof order>[]) => void;
    adminOrders.mockReturnValueOnce(new Promise((done) => { resolve = done; }));
    const field = screen.getByRole("textbox", { name: "Tìm theo mã đơn" });
    fireEvent.change(field, { target: { value: "abc" } });
    fireEvent.submit(field.closest("form")!); fireEvent.submit(field.closest("form")!);
    expect(adminOrders).toHaveBeenCalledTimes(2);
    resolve([]); expect(await screen.findByText("Không có đơn nào khớp")).toBeTruthy();
  });

  it("bảng có vai trò table, tiêu đề cột đọc được và mỗi dòng có đủ ô", async () => {
    adminOrders.mockResolvedValue([order(1)]); render(<OrdersPage />);
    const table = await screen.findByRole("table", { name: "Danh sách đơn hàng" });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Đơn", "Trạng thái", "Nguồn", "Người dùng", "Hoa hồng của người dùng"]);
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    expect(within(within(table).getAllByRole("row")[1]).getAllByRole("cell")).toHaveLength(5);
  });
});

import { expect, it } from "vitest";
import { ERROR_MESSAGES, friendlyMessage } from "./error-messages";

it("422 pydantic tiếng Anh không lộ ra người dùng", () => {
  for (const raw of ["email: value is not a valid email address", "password: String should have at least 10 characters", "url: Field required", "account_name: Value error, tên chủ tài khoản chỉ gồm chữ"]) {
    const m = friendlyMessage(422, "validation_error", raw);
    expect(m).toBe(ERROR_MESSAGES.validation_error);
  }
});
it("giữ câu tiếng Việt cụ thể của backend cho invalid_input/below_minimum", () => {
  expect(friendlyMessage(400, "invalid_input", "Chỉ nhận link sản phẩm shopee.vn")).toBe("Chỉ nhận link sản phẩm shopee.vn");
  expect(friendlyMessage(400, "invalid_input", "invalid url")).toBe(ERROR_MESSAGES.invalid_input);
});
it("mã lạ và lỗi máy chủ có câu tiếng Việt, không có mã thô", () => {
  expect(friendlyMessage(500, "error", undefined)).toMatch(/Hệ thống đang gặp sự cố/);
  expect(friendlyMessage(502, "internal_error", "Internal Server Error")).toMatch(/Hệ thống đang gặp sự cố/);
  expect(friendlyMessage(404, "weird", "Not Found")).toBe(ERROR_MESSAGES.not_found);
  for (const m of Object.values(ERROR_MESSAGES)) expect(m).not.toMatch(/INVALID|undefined|null|NaN|\[object|\b422\b|detail/);
});
it("mã lỗi của backend đều có câu", () => {
  for (const c of ["email_taken", "wrong_password", "insufficient_funds", "bank_account_cooling_down", "mfa_invalid", "too_many_bank_accounts"]) expect(ERROR_MESSAGES[c]).toBeTruthy();
});
it("QA-011: 500 internal_error của backend không hiện nguyên văn", () => { expect(friendlyMessage(500, "internal_error", "lỗi không xác định")).toMatch(/Hệ thống đang gặp sự cố/); });

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { PasswordField } from "./PasswordField";
afterEach(cleanup);
it("cho phép hiện và ẩn mật khẩu", () => {
  render(<PasswordField id="password" label="Mật khẩu" />);
  const input = screen.getByLabelText("Mật khẩu") as HTMLInputElement;
  expect(input.type).toBe("password");
  fireEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
  expect(input.type).toBe("text");
  fireEvent.click(screen.getByRole("button", { name: "Ẩn mật khẩu" }));
  expect(input.type).toBe("password");
});

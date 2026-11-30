// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { NetworkBanner } from "./NetworkBanner";

afterEach(cleanup);
describe("NetworkBanner", () => {
  it("hiện khi mất mạng và ẩn khi có lại", () => {
    render(<NetworkBanner />);
    expect(screen.queryByRole("status")).toBeNull();
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    act(() => { window.dispatchEvent(new Event("offline")); });
    expect(screen.getByRole("status").textContent).toContain("offline");
    Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
    act(() => { window.dispatchEvent(new Event("online")); });
    expect(screen.queryByRole("status")).toBeNull();
  });
});

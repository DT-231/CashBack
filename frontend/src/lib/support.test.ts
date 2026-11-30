import { afterEach, describe, expect, it, vi } from "vitest";
import { supportEmail } from "./support";
afterEach(() => vi.unstubAllEnvs());
describe("supportEmail", () => {
  it("chưa cấu hình hoặc sai định dạng → null", () => { vi.stubEnv("NEXT_PUBLIC_SUPPORT_EMAIL", ""); expect(supportEmail()).toBeNull(); vi.stubEnv("NEXT_PUBLIC_SUPPORT_EMAIL", "khong-hop-le"); expect(supportEmail()).toBeNull(); });
  it("trả email hợp lệ", () => { vi.stubEnv("NEXT_PUBLIC_SUPPORT_EMAIL", " help@example.com "); expect(supportEmail()).toBe("help@example.com"); });
});

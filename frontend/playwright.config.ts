import { defineConfig } from "@playwright/test";

// Chạy qua `make e2e` (khởi động API + web, seed, chạy, dọn). Dùng Google Chrome có sẵn, không tải trình duyệt.
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  workers: 1, // dữ liệu seed và giới hạn tốc độ dùng chung
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100", channel: "chrome", locale: "vi-VN", trace: "off" },
});

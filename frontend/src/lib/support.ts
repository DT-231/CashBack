/** Kênh hỗ trợ: MỘT chỗ cấu hình duy nhất (Q-76). Chưa cấu hình → null, UI hiện câu trung tính. */
export function supportEmail(): string | null {
  const v = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  return v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : null;
}

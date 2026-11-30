/** Kiểm tra form phía client (mọi <form> dùng noValidate, không dùng bong bóng của trình duyệt). Trả câu tiếng Việt hoặc "". */
export function emailProblem(value: string): string {
  const v = value.trim();
  if (!v) return "Hãy nhập email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Email chưa đúng định dạng, ví dụ ten@gmail.com.";
}
export function requiredProblem(value: string, what: string): string { return value.trim() ? "" : `Hãy nhập ${what}.`; }

/** Đưa focus vào ô lỗi đầu tiên theo thứ tự `fields` ([id, thông báo]); trả true nếu có lỗi. Gọi sau khi đã set state lỗi. */
export function focusFirstProblem(fields: ReadonlyArray<readonly [string, string]>): boolean {
  const first = fields.find(([, problem]) => problem);
  if (first) setTimeout(() => document.getElementById(first[0])?.focus(), 0);
  return Boolean(first);
}

/** Số tiền VND nguyên: "150000", "150.000", "1 250 000"; từ chối âm, thập phân, chữ. null = không hợp lệ. */
export function parseVnd(raw: string): number | null {
  const v = raw.trim();
  if (/^\d+$/.test(v)) return Number(v);
  if (/^\d{1,3}([.,\s]\d{3})+$/.test(v)) return Number(v.replace(/[.,\s]/g, ""));
  return null;
}

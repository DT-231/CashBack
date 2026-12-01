"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Alert, Button } from "@/components/ui";

/** Kiểm tra phía client; trả câu tiếng Việt hoặc "" nếu ổn. Tên miền Shopee do backend quyết định. */
export function validatePastedLink(value: string): string {
  const v = value.trim();
  if (!v) return "Hãy dán link sản phẩm Shopee vào ô trên.";
  try { const u = new URL(v); if (u.protocol === "http:" || u.protocol === "https:") return ""; } catch { /* rơi xuống lỗi */ }
  return "Link chưa đúng. Hãy dán đầy đủ link sản phẩm, bắt đầu bằng https://";
}

type Props = { value: string; onChange: (v: string) => void; onSubmit: () => void; busy?: boolean; serverError?: string; hint?: string; label?: string; bordered?: boolean; className?: string; children?: ReactNode };

/** Cụm dán link: noValidate (không dùng bong bóng của trình duyệt), một vòng focus cho cả cụm, lỗi hiện dưới ô. */
export function PasteLinkForm({ value, onChange, onSubmit, busy, serverError, hint, label = "Link sản phẩm Shopee", bordered, className = "", children }: Props) {
  const [error, setError] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validatePastedLink(value);
    setError(problem);
    if (problem) { ref.current?.focus(); return; }
    onSubmit();
  }
  const shown = error || serverError || "";
  return <form noValidate onSubmit={submit} className={`grid gap-2 ${className}`}>
    <label htmlFor="paste-link" className="sr-only">{label}</label>
    <div className={`flex flex-col gap-2 rounded-xl bg-surface p-2 sm:flex-row sm:items-center sm:rounded-full has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-0 ${error ? "has-[input:focus-visible]:outline-error-icon" : "has-[input:focus-visible]:outline-primary"} ${error ? "border-2 border-error-icon" : bordered ? "border-2 border-border" : "border-2 border-transparent"}`}>
      <input ref={ref} id="paste-link" type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} value={value} onChange={(e) => { onChange(e.target.value); if (error) setError(""); }}
        aria-invalid={error ? true : undefined} aria-describedby={shown ? "paste-link-note" : hint ? "paste-link-hint" : undefined} placeholder="Dán link sản phẩm Shopee vào đây"
        className="min-h-12 min-w-0 flex-1 rounded-full border-0 bg-surface px-4 text-heading focus-visible:outline-none" />
      <Button type="submit" loading={busy}>{busy ? "Đang tạo link…" : "Tạo link hoàn tiền"}</Button>
    </div>
    {shown ? <Alert id="paste-link-note" compact>{shown}</Alert> : hint ? <p id="paste-link-hint" className={`text-body-sm ${bordered ? "text-muted" : ""}`}>{hint}</p> : null}
    {children}
  </form>;
}

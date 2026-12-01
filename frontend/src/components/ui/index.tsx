"use client";

import { useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | "on-dark";
  size?: "md" | "sm";
  loading?: boolean;
  locked?: boolean;   // khoá tạm (đếm ngược, đang xử lý): aria-disabled + chặn bấm, KHÔNG dùng disabled để focus không rơi về body
  block?: boolean;
};
const BUTTON_BASE = "inline-flex items-center justify-center gap-2 rounded-full border border-transparent font-bold no-underline cursor-pointer transition active:scale-[.98] motion-safe:enabled:hover:-translate-y-px disabled:cursor-not-allowed disabled:border-transparent disabled:bg-border disabled:text-disabled disabled:active:scale-100 aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-border aria-disabled:text-disabled aria-disabled:active:scale-100 aria-busy:cursor-progress";
const VARIANT_CLASS = {
  primary: "bg-primary text-on-primary hover:bg-primary-text",
  secondary: "bg-surface border-border-strong text-heading hover:bg-primary-subtle",
  ghost: "bg-transparent text-primary-text hover:bg-primary-subtle",
  danger: "bg-error-icon text-on-primary hover:bg-error-text",
  "danger-ghost": "bg-transparent text-error-text hover:bg-error-bg",
  "on-dark": "bg-surface text-primary-text hover:bg-accent-subtle",
} as const;
const SIZE_CLASS = { md: "min-h-12 px-6 py-2.5", sm: "min-h-10 px-4 py-1.5 text-body-sm" } as const;

/** Nút pill (Q-66). `loading` và `locked` là khoá TẠM: aria-disabled (trình đọc màn hình đọc "không khả dụng" kèm nhãn, ví dụ "Gửi lại sau 42 giây"),
 * chặn mọi cú bấm/Enter/Space nhưng nút vẫn nhận focus (không mất vị trí bàn phím). `disabled` thật chỉ dành cho trạng thái KHÔNG đổi (thiếu dữ liệu, bị tắt). */
export function Button({ variant = "primary", size = "md", loading = false, locked = false, block = false, className, disabled, onClick, ...props }: ButtonProps) {
  const cls = [BUTTON_BASE, VARIANT_CLASS[variant], SIZE_CLASS[size], block ? "w-full" : "", className ?? ""].filter(Boolean).join(" ");
  const soft = loading || locked;
  return <button {...props} className={cls} disabled={disabled} aria-disabled={soft || undefined} aria-busy={loading || undefined} onClick={(e) => { if (soft) { e.preventDefault(); return; } onClick?.(e); }} />;
}

/** `trailing`: nút/icon đặt trong ô, căn giữa theo chiều dọc của CHÍNH ô nhập (không bị dòng lỗi/gợi ý bên dưới kéo lệch). */
export function TextField({ label, id, error, hint, trailing, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; trailing?: ReactNode }) {
  const note = error ?? hint;
  const input = <input id={id} aria-invalid={error ? true : undefined} aria-describedby={note && id ? `${id}-note` : undefined} {...props} />;
  return <label className="grid gap-2 font-semibold text-heading" htmlFor={id}>{label}
    {trailing ? <span className="relative grid">{input}<span className="absolute inset-y-0 right-0 flex items-center">{trailing}</span></span> : input}
    {note && <span id={id ? `${id}-note` : undefined} className={error ? "text-body-sm font-medium text-error-text" : "text-body-sm font-normal text-muted"}>{note}</span>}</label>;
}

const ALERT_CLASS = {
  error: "bg-error-bg text-error-text border-error-icon",
  warning: "bg-warning-bg text-warning-text border-warning-icon",
  info: "bg-primary-subtle text-primary-text border-primary",
  success: "bg-success-bg text-success-text border-success",
} as const;
/** `compact`: một dòng gọn (body-sm) dùng ngay dưới ô nhập; mặc định là hộp đầy đủ. */
export function Alert({ children, tone = "error", id, compact = false }: { children: ReactNode; tone?: "error" | "warning" | "info" | "success"; id?: string; compact?: boolean }) {
  return <p id={id} role={tone === "error" ? "alert" : "status"} className={`rounded-md border ${compact ? "px-3 py-2 text-body-sm" : "px-4 py-3"} ${ALERT_CLASS[tone]}`}>{children}</p>;
}

export function CopyButton({ value, variant = "secondary", size = "sm" }: { value: string; variant?: ButtonProps["variant"]; size?: ButtonProps["size"] }) {
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const close = useCallback(() => setCopied(null), []);
  return <><Button type="button" variant={variant} size={size} onClick={async () => { try { await navigator.clipboard.writeText(value); setCopied("ok"); } catch { setCopied("fail"); } }}><span key={String(copied)} className="inline-flex animate-pop items-center gap-1.5">{copied === "ok" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied === "ok" ? "Đã sao chép" : "Sao chép"}</span></Button>
    {copied && <Toast tone={copied === "ok" ? "success" : "error"} onClose={close}>{copied === "ok" ? "Đã sao chép link" : "Không sao chép được, hãy chép thủ công"}</Toast>}</>;
}

/** Màu theo Q-42/Q-47: nền nhạt + chấm 6px. */
export type BadgeTone = "success" | "warning" | "error" | "info" | "neutral";
const BADGE_CLASS = {
  success: "bg-success-bg text-success-text",
  warning: "bg-warning-bg text-warning-text",
  error: "bg-error-bg text-error-text",
  info: "bg-primary-subtle text-primary-text",
  neutral: "bg-border text-body",
} as const;
export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-0.5 text-body-sm font-semibold transition-colors ${BADGE_CLASS[tone]}`}><span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{children}</span>;
}

/** Money Track (Q-68): 4 bước; `step` do backend/ánh xạ trạng thái đơn quyết định, UI không tự tính. */
export const MONEY_STEPS = ["Đang chờ", "Đã xác nhận", "Có thể rút", "Đã chi trả"] as const;
export function MoneyTrack({ step, showAllLabels = true }: { step: 0 | 1 | 2 | 3; showAllLabels?: boolean }) {
  return <ol className="m-0 flex list-none gap-2 p-0 text-body-sm text-muted" aria-label="Tiến trình hoàn tiền">{MONEY_STEPS.map((label, i) => <li key={label} className={`grid flex-1 gap-1.5 ${i === step ? "font-bold text-heading" : ""}`} aria-current={i === step ? "step" : undefined}>
    <span className={`h-1.5 rounded-full ${i <= step ? "bg-success" : "bg-border"}`} aria-hidden="true" /><span className={showAllLabels || i === step ? "" : "sr-only"}>{label}</span></li>)}</ol>;
}

export function Skeleton({ width = "100%", height = 16 }: { width?: string | number; height?: number }) {
  return <span data-loop className="inline-block max-w-full animate-shimmer rounded-sm bg-[length:200%_100%] bg-gradient-to-r from-border via-background to-border" aria-hidden="true" style={{ width, height }} />;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="grid justify-items-center gap-2 px-4 py-8 text-center"><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>;
}

/** Dialog và Bottom Sheet có vùng chứa `children` (Q-69). Esc và bấm nền đóng; focus vào hộp khi mở. */
function useOverlay(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      // Bẫy focus: Tab/Shift+Tab xoay vòng trong hộp (aria-modal), không thoát ra trang bên dưới.
      const items = [...ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')];
      if (items.length === 0) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || active === ref.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      else if (!ref.current.contains(active)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [open, onClose]);
  return ref;
}
type OverlayProps = { open: boolean; title: string; description?: string; onClose: () => void; children?: ReactNode; actions?: ReactNode };
function Overlay({ kind, open, title, description, onClose, children, actions }: OverlayProps & { kind: "dialog" | "sheet" }) {
  const ref = useOverlay(open, onClose);
  if (!open) return null;
  return <div className={`fixed inset-0 z-50 grid animate-fade bg-scrim ${kind === "sheet" ? "place-items-end p-0" : "place-items-center p-4"}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} role="presentation">
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={`grid gap-4 overflow-auto bg-surface shadow-raised ${kind === "dialog" ? "max-h-[90vh] w-full max-w-[560px] animate-pop rounded-xl p-6" : "max-h-[80vh] w-full animate-slide-up rounded-t-xl px-4 py-6"}`}>
      <header className="flex items-start justify-between gap-3"><div><h2 className="m-0 text-h3">{title}</h2>{description && <p>{description}</p>}</div>
        <Button type="button" variant="ghost" size="sm" aria-label="Đóng" onClick={onClose}>✕</Button></header>
      <div className="grid gap-3">{children}</div>
      {actions && <footer className="flex flex-wrap justify-end gap-3">{actions}</footer>}
    </div></div>;
}
export function Dialog(props: OverlayProps) { return <Overlay kind="dialog" {...props} />; }
export function BottomSheet(props: OverlayProps) { return <Overlay kind="sheet" {...props} />; }

export { StateCard } from "./StateCard";

/** Toast (Motion Spec): hiện 200ms, tự ẩn sau `ms`; role=status để trình đọc màn hình đọc. */
export function Toast({ children, ms = 4000, onClose, tone = "success" }: { children: ReactNode; ms?: number; onClose: () => void; tone?: "success" | "info" | "error" }) {
  // Lỗi đóng bằng tay (Motion Spec); các loại khác tự ẩn sau `ms`. Ra đi bằng hiệu ứng trượt lên, xong (animationend) mới gỡ.
  const [leaving, setLeaving] = useState(false);
  const leave = useCallback(() => setLeaving(true), []);
  useEffect(() => { if (tone === "error") return; const id = setTimeout(leave, ms); return () => clearTimeout(id); }, [ms, leave, tone]);
  const cls = { success: "bg-success-bg text-success-text", info: "bg-primary-subtle text-primary-text", error: "bg-error-bg text-error-text" }[tone];
  return <div role={tone === "error" ? "alert" : "status"} onAnimationEnd={() => { if (leaving) onClose(); }} className={`fixed left-1/2 top-4 z-50 flex w-[min(100%-2rem,420px)] -translate-x-1/2 ${leaving ? "animate-drop-out" : "animate-drop"} items-start justify-between gap-3 rounded-md px-4 py-3 shadow-md ${cls}`}>{children}{tone === "error" && <button type="button" aria-label="Đóng thông báo" onClick={leave} className="cursor-pointer border-0 bg-transparent font-bold text-current">✕</button>}</div>;
}

/** S-09: banner đồng bộ. `stale` khi dữ liệu chưa mới; mặc định đang đồng bộ. */
export function SyncBanner({ state = "syncing", ageHours }: { state?: "syncing" | "stale"; ageHours?: number }) {
  return <Alert tone={state === "stale" ? "warning" : "info"}>{state === "stale" ? `Đồng bộ đơn hàng đang chậm${ageHours !== undefined ? ` (lần cuối cách đây ${ageHours} giờ)` : ""}. Số liệu có thể chưa mới.` : "Đang đồng bộ đơn hàng từ Shopee. Số liệu có thể thay đổi trong vài phút."}</Alert>;
}

/** Lỗi tải/mất mạng kèm nút "Thử lại" (Figma: trạng thái Lỗi tải / Mất mạng). */
export function ErrorRetry({ children, onRetry }: { children: ReactNode; onRetry: () => void }) {
  return <div className="grid justify-items-start gap-3"><Alert>{children}</Alert><Button type="button" variant="secondary" size="sm" onClick={onRetry}>Thử lại</Button></div>;
}

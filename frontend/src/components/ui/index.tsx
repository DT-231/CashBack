"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | "on-dark";
  size?: "md" | "sm";
  loading?: boolean;
  block?: boolean;
};
const VARIANT_CLASS = { primary: "", secondary: "secondary", ghost: "ghost", danger: "danger", "danger-ghost": "danger-ghost", "on-dark": "on-dark" } as const;

/** Nút pill (Q-66). Loading chặn bấm đúp và báo aria-busy. */
export function Button({ variant = "primary", size = "md", loading = false, block = false, className, disabled, ...props }: ButtonProps) {
  const cls = ["button", VARIANT_CLASS[variant], size === "sm" ? "sm" : "", block ? "block" : "", className ?? ""].filter(Boolean).join(" ");
  return <button {...props} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} />;
}

export function TextField({ label, id, error, hint, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const note = error ?? hint;
  return <label className="field" htmlFor={id}>{label}<input id={id} aria-invalid={error ? true : undefined} aria-describedby={note && id ? `${id}-note` : undefined} {...props} />
    {note && <span id={id ? `${id}-note` : undefined} className={error ? "field-error" : "field-hint"}>{note}</span>}</label>;
}

export function Alert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "warning" | "info" | "success" }) {
  return <p role={tone === "error" ? "alert" : "status"} className={`alert ${tone === "error" ? "" : tone}`}>{children}</p>;
}

export function CopyButton({ value, variant = "secondary", size = "sm" }: { value: string; variant?: ButtonProps["variant"]; size?: ButtonProps["size"] }) {
  const [copied, setCopied] = useState(false);
  return <Button type="button" variant={variant} size={size} onClick={async () => { try { await navigator.clipboard.writeText(value); setCopied(true); } catch { setCopied(false); } }}>{copied ? "Đã sao chép" : "Sao chép"}</Button>;
}

/** Màu theo Q-42/Q-47: nền nhạt + chấm 6px. */
export type BadgeTone = "success" | "warning" | "error" | "info" | "neutral";
export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}><span className="badge-dot" aria-hidden="true" />{children}</span>;
}

/** Money Track (Q-68): 4 bước; `step` do backend/ánh xạ trạng thái đơn quyết định, UI không tự tính. */
export const MONEY_STEPS = ["Đang chờ", "Đã xác nhận", "Có thể rút", "Đã chi trả"] as const;
export function MoneyTrack({ step, showAllLabels = true }: { step: 0 | 1 | 2 | 3; showAllLabels?: boolean }) {
  return <ol className="money-track" aria-label="Tiến trình hoàn tiền">{MONEY_STEPS.map((label, i) => <li key={label} className={i < step ? "done" : i === step ? "current" : ""} aria-current={i === step ? "step" : undefined}>
    <span className="money-track-dot" aria-hidden="true" /><span className={showAllLabels || i === step ? "" : "sr-only"}>{label}</span></li>)}</ol>;
}

export function Skeleton({ width = "100%", height = 16 }: { width?: string | number; height?: number }) {
  return <span className="skeleton" aria-hidden="true" style={{ width, height }} />;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="empty-state"><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>;
}

/** Dialog và Bottom Sheet có vùng chứa `children` (Q-69). Esc và bấm nền đóng; focus vào hộp khi mở. */
function useOverlay(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [open, onClose]);
  return ref;
}
type OverlayProps = { open: boolean; title: string; description?: string; onClose: () => void; children?: ReactNode; actions?: ReactNode };
function Overlay({ kind, open, title, description, onClose, children, actions }: OverlayProps & { kind: "dialog" | "sheet" }) {
  const ref = useOverlay(open, onClose);
  if (!open) return null;
  return <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={kind === "dialog" ? "dialog" : "bottom-sheet"}>
      <header className="overlay-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>
        <Button type="button" variant="ghost" size="sm" aria-label="Đóng" onClick={onClose}>✕</Button></header>
      <div className="overlay-body">{children}</div>
      {actions && <footer className="overlay-actions">{actions}</footer>}
    </div></div>;
}
export function Dialog(props: OverlayProps) { return <Overlay kind="dialog" {...props} />; }
export function BottomSheet(props: OverlayProps) { return <Overlay kind="sheet" {...props} />; }

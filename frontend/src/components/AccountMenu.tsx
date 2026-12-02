"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatVnd } from "@/lib/format";
import { AnimatedNumber } from "@/components/motion";

/** Số dư "Có thể rút" + avatar chữ cái + menu tài khoản (Esc, bấm ngoài để đóng). `balance` null khi chưa tải được. */
export function AccountMenu({ email, balance, onLogout }: { email: string; balance: number | null; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const click = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key); document.addEventListener("mousedown", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", click); };
  }, [open]);
  const initial = (email.trim()[0] ?? "").toUpperCase(); // chưa có email: ô tròn trống, không nháy "?"
  return <div ref={box} className="relative flex items-center gap-2">
    {balance === null ? <span aria-hidden="true" className="hidden h-11 w-24 md:block" /> : <Link href="/wallet" aria-label={`Có thể rút ${formatVnd(balance)}`} className="inline-flex min-h-11 items-center font-bold tabular-nums text-heading no-underline"><AnimatedNumber value={balance} format={formatVnd} /></Link>}
    <button type="button" aria-label="Menu tài khoản" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-11 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-heading">
      <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-primary-subtle font-bold text-primary-text">{initial}</span><ChevronDown size={18} aria-hidden="true" className="hidden md:block" /></button>
    {open && <div className="absolute right-0 top-full z-40 mt-2 grid min-w-56 animate-fade gap-1 rounded-md border border-border bg-surface p-2 shadow-md">
      <p className="m-0 break-all px-3 py-2 text-body-sm text-muted">{email}</p>
      <Link href="/account" className="flex min-h-11 items-center rounded-sm px-3 font-medium text-heading no-underline hover:bg-primary-subtle">Tài khoản</Link>
      <button type="button" onClick={onLogout} className="flex min-h-11 cursor-pointer items-center rounded-sm border-0 bg-transparent px-3 text-left font-medium text-error-text hover:bg-error-bg">Đăng xuất</button></div>}
  </div>;
}

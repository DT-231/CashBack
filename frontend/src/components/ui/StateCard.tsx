import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

const TONE = { info: "bg-primary-subtle text-primary-text", warning: "bg-warning-bg text-warning-icon", error: "bg-error-bg text-error-icon" } as const;

/** Khung trạng thái hệ thống S-01…S-08: thẻ giữa trang, icon tròn 72px, tiêu đề, mô tả, một hành động. */
export function StateCard({ icon, tone = "info", title, children, action }: { icon: ReactNode; tone?: keyof typeof TONE; title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="min-h-screen bg-background">
    <header className="flex min-h-16 items-center bg-surface px-6"><Link href="/" aria-label="CashBack, trang chủ"><Logo /></Link></header>
    <main className="mx-auto grid w-[min(100%-2rem,560px)] justify-items-center gap-3 rounded-lg border border-border bg-surface px-6 py-10 text-center mt-12 sm:mt-24">
      <span className={`grid size-[72px] place-items-center rounded-full ${TONE[tone]}`} aria-hidden="true">{icon}</span>
      <h1 className="m-0 text-h2">{title}</h1>
      {children && <div className="text-body-md text-body">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </main></div>;
}

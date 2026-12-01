import Link from "next/link";
import type { ReactNode } from "react";
import { GuestHeader } from "@/components/GuestHeader";
import { MoneyTrack } from "@/components/ui";

export function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col">
    <GuestHeader />
    <main className="grid flex-1 lg:grid-cols-2">
    <section className="flex min-w-0 flex-col items-center justify-start gap-6 bg-background px-4 py-10 sm:px-8 lg:py-16">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">{children}</div>
      <p className="m-0 text-body-sm text-muted">Cần giúp đỡ? <Link href="/support" className="inline-flex min-h-11 items-center underline">Hỗ trợ</Link></p>
    </section>
    <aside className="hidden items-center justify-center bg-secondary p-16 lg:flex">
      <div className="grid max-w-md gap-8"><h2 className="text-h2 font-bold text-on-dark">Mỗi con số trong ví đều có lý do</h2><p className="text-body-lg text-on-dark-muted">Chờ xác nhận, có thể rút hay đang chờ chi trả: bạn luôn biết tiền đang ở bước nào.</p>
        <div className="rounded-xl bg-surface p-6 text-heading shadow-raised" aria-label="Ví minh họa"><p className="mb-4 text-body-sm font-semibold text-muted">Ví minh họa</p><MoneyTrack step={2} /></div></div>
    </aside>
  </main></div>;
}

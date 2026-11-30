import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { MoneyTrack } from "@/components/ui";

export function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="grid min-h-screen bg-surface lg:grid-cols-2">
    <section className="flex min-w-0 flex-col px-6 py-8 sm:px-12 lg:px-16">
      <a href="/" aria-label="CashBack - Trang chủ" className="self-start"><Logo /></a>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</div>
      <footer className="text-body-sm text-muted">Cần giúp đỡ? <a href="/support">Hỗ trợ</a></footer>
    </section>
    <aside className="hidden items-center justify-center bg-secondary p-16 lg:flex">
      <div className="grid max-w-md gap-8"><h2 className="text-h2 font-bold text-on-dark">Mỗi con số trong ví đều có lý do</h2><p className="text-body-lg text-on-dark-muted">Chờ xác nhận, có thể rút hay đang chờ chi trả: bạn luôn biết tiền đang ở bước nào.</p>
        <div className="rounded-xl bg-surface p-6 text-heading shadow-raised" aria-label="Ví minh họa"><p className="mb-4 text-body-sm font-semibold text-muted">Ví minh họa</p><MoneyTrack step={2} /></div></div>
    </aside>
  </main>;
}

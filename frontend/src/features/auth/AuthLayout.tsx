import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="grid min-h-screen bg-surface lg:grid-cols-2">
    <section className="flex min-w-0 flex-col px-6 py-8 sm:px-12 lg:px-16">
      <a href="/" aria-label="CashBack - Trang chủ" className="self-start"><Logo /></a>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</div>
      <footer className="text-body-sm text-muted">Cần giúp đỡ? <a href="/support">Hỗ trợ</a></footer>
    </section>
    <aside className="hidden items-center justify-center bg-secondary p-16 lg:flex">
      <div className="max-w-md"><h2 className="text-h1 font-bold text-on-dark">Mua sắm thông minh hơn mỗi ngày</h2><p className="text-body-lg text-on-dark-muted">Nhận lại hoa hồng của đơn hàng khi mua sắm qua CashBack.</p></div>
    </aside>
  </main>;
}

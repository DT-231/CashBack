"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import { Button } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { Home, Link as LinkIcon, ReceiptText, User, Wallet } from "lucide-react";

export default function MemberLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { let active = true; api.me().then(() => { if (active) setReady(true); }).catch((cause) => {
    if (!active) return;
    if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
    else { setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải tài khoản. Vui lòng thử lại."); setReady(true); }
  }); return () => { active = false; }; }, [router]);
  async function logout() { try { await api.logout(); } catch { /* Về đăng nhập kể cả khi phiên đã hết hạn. */ } finally { router.replace("/login"); } }
  const here = (href: string) => (pathname === href ? "page" : undefined);
  const nav = [["/", "Trang chủ"], ["/links", "Link của tôi"], ["/orders", "Đơn hàng"], ["/wallet", "Ví"], ["/withdraw", "Rút tiền"]] as const;
  const tabs = [["/", "Trang chủ", Home], ["/links", "Link", LinkIcon], ["/orders", "Đơn", ReceiptText], ["/wallet", "Ví", Wallet], ["/account", "Tài khoản", User]] as const;
  if (!ready) return <main className="mx-auto my-8 grid w-[min(100%-2rem,760px)] gap-5"><p role="status">Đang tải tài khoản…</p></main>;
  return <><header className="flex min-h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 md:px-6">
    <a href="/links" aria-label="CashBack, về Link của tôi"><Logo /></a>
    <nav aria-label="Khu vực thành viên" className="hidden gap-1 md:flex">{nav.map(([href, label]) => <a key={href} href={href} aria-current={here(href)} className="inline-flex min-h-10 items-center rounded-full px-4 font-medium text-body no-underline hover:bg-primary-subtle aria-[current=page]:bg-primary-subtle aria-[current=page]:font-bold aria-[current=page]:text-primary-text">{label}</a>)}</nav>
    <div className="flex items-center gap-2"><a href="/account" aria-label="Tài khoản" className="hidden size-10 place-items-center rounded-full bg-primary-subtle font-bold text-primary-text no-underline md:grid"><User size={18} aria-hidden="true" /></a><Button type="button" variant="secondary" size="sm" onClick={logout}>Đăng xuất</Button></div></header>
  <div className="pb-20 md:pb-0">{error ? <main className="mx-auto my-8 grid w-[min(100%-2rem,760px)] gap-5"><p role="alert">{error}</p></main> : children}</div>
  <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface md:hidden">{tabs.map(([href, label, Icon]) => <a key={href} href={href} aria-current={here(href)} className="m-1 grid min-h-12 place-items-center content-center gap-0.5 rounded-full text-caption font-semibold text-muted no-underline aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary-text"><Icon size={20} aria-hidden="true" />{label}</a>)}</nav></>;
}

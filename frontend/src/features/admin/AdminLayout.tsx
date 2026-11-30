"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import { Button } from "@/components/ui";
import { Logo } from "@/components/Logo";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mfa, setMfa] = useState<"unknown" | "verified" | "unverified">("unknown");
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api.me().then((user) => {
      if (!active) return;
      setAllowed(user.role === "admin");
      if (user.role === "admin") api.mfaStatus().then((s) => { if (active) setMfa(s.verified ? "verified" : "unverified"); }).catch(() => {});
      setReady(true);
    }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else { setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải tài khoản. Vui lòng thử lại."); setReady(true); }
    });
    return () => { active = false; };
  }, [router]);
  async function logout() {
    try { await api.logout(); } catch { /* Về đăng nhập kể cả khi phiên đã hết hạn. */ }
    finally { router.replace("/login"); }
  }
  const wrap = "mx-auto my-8 grid w-[min(100%-2rem,760px)] gap-5";
  if (!ready) return <main className={wrap}><p role="status">Đang tải tài khoản…</p></main>;
  if (error) return <main className={wrap}><p role="alert">{error}</p></main>;
  if (!allowed) return <main className={wrap}><p role="alert">Bạn không có quyền truy cập</p></main>;
  const links = [["/admin", "Tổng quan"], ["/admin/users", "Người dùng"], ["/admin/orders", "Đơn hàng"], ["/admin/withdrawals", "Rút tiền"], ["/admin/orphans", "Đơn mồ côi"], ["/admin/session", "Cookie Shopee"], ["/admin/fraud-flags", "Cờ gian lận"], ["/admin/health", "Sức khỏe"], ["/admin/reconciliation", "Đối soát"], ["/admin/mfa", "Đăng nhập hai lớp"]] as const;
  return <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
    <aside className="flex flex-col gap-4 border-b border-border bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-auto lg:border-b-0 lg:border-r">
      <a href="/admin/withdrawals" aria-label="CashBack, quản trị"><Logo /></a>
      <nav aria-label="Khu vực quản trị" className="flex gap-1 overflow-x-auto lg:flex-col">{links.map(([href, label]) => <a key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 font-semibold text-body no-underline hover:bg-primary-subtle aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary-text">{label}</a>)}</nav>
      <div className="mt-auto grid gap-2 border-t border-border pt-4">
        <p role="status" className="text-body-sm text-muted">{mfa === "verified" ? "Phiên 2FA đã xác minh" : mfa === "unverified" ? "Phiên 2FA chưa xác minh" : "Đang kiểm tra phiên 2FA…"}</p>
        <Button type="button" variant="secondary" size="sm" onClick={logout}>Đăng xuất</Button></div>
    </aside>
    <div className="min-w-0 overflow-x-hidden">{children}</div></div>;
}

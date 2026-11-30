"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import { Button } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { Activity, Banknote, Flag, Inbox, KeyRound, LayoutGrid, Receipt, Scale, Users } from "lucide-react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [mfa, setMfa] = useState<"unknown" | "verified" | "unverified">("unknown");
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api.me().then((user) => {
      if (!active) return;
      setAllowed(user.role === "admin");
      setEmail(user.email ?? "");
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
  if (ready && error) return <main className={wrap}><p role="alert">{error}</p></main>;
  if (ready && !allowed) return <main className={wrap}><p role="alert">Bạn không có quyền truy cập</p></main>;
  const links = [["/admin", "Tổng quan", LayoutGrid], ["/admin/users", "Người dùng", Users], ["/admin/orders", "Đơn hàng", Receipt], ["/admin/orphans", "Đơn mồ côi", Inbox], ["/admin/withdrawals", "Rút tiền", Banknote], ["/admin/fraud-flags", "Cờ gian lận", Flag], ["/admin/reconciliation", "Đối soát", Scale], ["/admin/health", "Sức khỏe", Activity], ["/admin/session", "Cookie Shopee", KeyRound]] as const;
  return <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
    <aside className="flex flex-col gap-4 border-b border-border bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-auto lg:border-b-0 lg:border-r lg:p-6">
      <Link href="/admin/withdrawals" aria-label="CashBack, quản trị"><Logo /></Link>
      <nav aria-label="Khu vực quản trị" className="flex gap-1 overflow-x-auto lg:flex-col">{links.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 font-medium text-body no-underline hover:bg-primary-subtle aria-[current=page]:bg-primary-subtle aria-[current=page]:font-bold aria-[current=page]:text-primary-text"><Icon size={20} aria-hidden="true" />{label}</Link>)}</nav>
      <div className="grid gap-1 border-t border-border pt-4 lg:mt-auto">
        <p className="m-0 text-body-sm font-semibold text-muted">Quản trị viên</p>
        <p className="m-0 break-all text-body-sm font-medium text-heading">{email}</p>
        <p role="status" className="m-0 flex items-center gap-1.5 text-caption text-muted"><span aria-hidden="true" className={`size-1.5 rounded-full ${mfa === "verified" ? "bg-success" : "bg-warning-icon"}`} />{mfa === "verified" ? "Phiên 2FA còn hiệu lực" : mfa === "unverified" ? "Phiên 2FA chưa xác minh" : "Đang kiểm tra phiên 2FA…"}</p>
        <Link href="/admin/mfa" className="text-body-sm font-semibold no-underline">Đăng nhập hai lớp</Link>
        <Button type="button" variant="ghost" size="sm" className="justify-start px-0" onClick={logout}>Đăng xuất</Button></div>
    </aside>
    <div className="min-w-0 overflow-x-hidden">{ready ? children : <main className={`${wrap} min-h-[60vh] content-start`}><p role="status">Đang tải tài khoản…</p></main>}</div></div>;
}

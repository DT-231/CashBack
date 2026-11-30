"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus } from "lucide-react";
import { Alert, Button, Skeleton, StatusBadge } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { BankAccountOut } from "@/lib/types";

const STATUS: Record<string, [string, "success" | "error" | "warning" | "neutral"]> = { active: ["Hoạt động", "success"], locked: ["Bị khóa", "error"], unverified: ["Chưa xác minh", "warning"] };

export default function AccountPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [accounts, setAccounts] = useState<BankAccountOut[] | null>(null);
  const [accountsError, setAccountsError] = useState("");
  const [cooldown, setCooldown] = useState(48);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    api.me().then((user) => { if (active) { setEmail(user.email); setStatus(user.status); } }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else setError("Không thể tải thông tin tài khoản. Vui lòng thử lại.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => Promise.all([api.bankAccounts(), api.withdrawalRules().catch(() => null)])).then(([list, rules]) => {
      if (!active) return; setAccounts(list); if (rules) setCooldown(rules.bank_change_cooldown_hours);
    }).catch((cause: unknown) => { if (active && !(cause instanceof ApiError && cause.isAuth)) setAccountsError("Không thể tải tài khoản ngân hàng."); });
    return () => { active = false; };
  }, []);

  async function logout() {
    if (lock.current) return;
    lock.current = true;
    setLoggingOut(true);
    setError("");
    try { await api.logout(); router.replace("/login"); }
    catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else setError("Không thể đăng xuất. Vui lòng thử lại.");
    } finally { lock.current = false; setLoggingOut(false); }
  }

  const [statusLabel, statusTone] = STATUS[status] ?? [status, "neutral" as const];
  return <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 md:px-8 md:py-16">
    <header><h1 className="text-h2 font-bold text-heading">Tài khoản</h1><p className="text-body">Thông tin đăng nhập và tài khoản nhận tiền.</p></header>
    {error && <Alert>{error}</Alert>}
    <div className="grid items-start gap-6 md:grid-cols-2">
      <section className="grid gap-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="m-0 text-h3 font-bold text-heading">Thông tin đăng nhập</h2>
        {loading ? <p role="status">Đang tải… <Skeleton width={180} /></p> : <dl className="m-0 grid gap-3">
          <div className="flex items-baseline gap-2"><dt className="text-body-sm text-muted">Email</dt><dd className="m-0 break-all font-semibold text-heading">{email}</dd></div>
          {status && <div className="flex items-center justify-between gap-2"><dt className="text-body text-muted">Trạng thái</dt><dd className="m-0"><StatusBadge tone={statusTone}>{statusLabel}</StatusBadge></dd></div>}
        </dl>}
        <div><Button type="button" variant="ghost" className="px-0" loading={loggingOut} onClick={logout}><LogOut size={18} aria-hidden="true" />{loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}</Button></div>
      </section>
      <section className="overflow-hidden rounded-lg border border-border bg-surface">
        <h2 className="m-0 border-b border-border px-6 py-4 text-h3 font-bold text-heading">Tài khoản ngân hàng</h2>
        {accountsError ? <div className="p-6"><Alert>{accountsError}</Alert></div> : accounts === null ? <p role="status" className="m-0 p-6">Đang tải… <Skeleton width={180} /></p>
          : accounts.length === 0 ? <p className="m-0 px-6 py-4 text-muted">Chưa có tài khoản ngân hàng.</p>
          : <ul className="m-0 list-none p-0">{accounts.map((a) => <li key={a.id} className="flex items-center justify-between gap-3 border-b border-border px-6 py-4"><div><p className="m-0 font-semibold text-heading">{a.bank_code} · •••• {a.last4}</p><p className="m-0 text-body-sm text-muted">{a.account_name}</p></div>{!a.usable_now && <StatusBadge tone="warning">Chờ {cooldown} giờ</StatusBadge>}</li>)}</ul>}
        <a href="/withdraw" className="flex min-h-14 items-center gap-2 px-6 font-semibold no-underline"><Plus size={18} aria-hidden="true" />Thêm tài khoản ngân hàng</a>
      </section>
    </div>
  </main>;
}

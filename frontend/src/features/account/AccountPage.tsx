"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogOut, Plus } from "lucide-react";
import { ResendVerification } from "@/components/ResendVerification";
import { Alert, Button, Dialog, Skeleton, StatusBadge, TextField } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import { focusFirstProblem } from "@/lib/form";
import type { BankAccountOut } from "@/lib/types";

const STATUS: Record<string, [string, "success" | "error" | "warning" | "neutral"]> = { active: ["Hoạt động", "success"], locked: ["Bị khóa", "error"], unverified: ["Chưa xác minh", "warning"] };

export default function AccountPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [verified, setVerified] = useState<boolean | undefined>();
  const [status, setStatus] = useState("");
  const [accounts, setAccounts] = useState<BankAccountOut[] | null>(null);
  const [accountsError, setAccountsError] = useState("");
  const [cooldown, setCooldown] = useState(48);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const actionLock = useRef(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [currentError, setCurrentError] = useState("");
  const [newError, setNewError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<"logout" | BankAccountOut | null>(null);
  const [dialogError, setDialogError] = useState("");
  const [bankError, setBankError] = useState("");

  useEffect(() => {
    let active = true;
    api.me().then((user) => { if (active) { setEmail(user.email); setStatus(user.status); setVerified(user.email_verified); } }).catch((cause: unknown) => {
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

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actionLock.current) return;
    setCurrentError(""); setNewError(""); setPasswordMessage(""); setPasswordSuccess(false);
    const e1 = currentPassword ? "" : "Hãy nhập mật khẩu hiện tại.";
    const e2 = newPassword.length >= 10 ? "" : newPassword ? "Mật khẩu mới tối thiểu 10 ký tự" : "Hãy nhập mật khẩu mới (tối thiểu 10 ký tự).";
    setCurrentError(e1); setNewError(e2);
    if (focusFirstProblem([["current-password", e1], ["new-password", e2]])) return;
    actionLock.current = true; setBusy(true);
    try {
      await api.changePassword({ current_password: currentPassword, new_password: newPassword });
      setCurrentPassword(""); setNewPassword(""); setPasswordSuccess(true);
      setPasswordMessage("Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.");
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else if (cause instanceof ApiError && cause.code === "wrong_password") setCurrentError("Mật khẩu hiện tại không đúng");
      else if (cause instanceof ApiError && cause.code === "password_unchanged") setNewError("Mật khẩu mới phải khác mật khẩu hiện tại");
      else if (cause instanceof ApiError && cause.status === 429) setPasswordMessage("Bạn thử quá nhiều lần. Vui lòng thử lại sau.");
      else setPasswordMessage("Không thể đổi mật khẩu. Vui lòng thử lại.");
    } finally { actionLock.current = false; setBusy(false); }
  }

  async function bankAction(id: number, remove: boolean) {
    if (actionLock.current) return;
    actionLock.current = true; setBusy(true); setDialogError(""); setBankError("");
    try {
      if (remove) await api.deleteBankAccount(id); else await api.setDefaultBankAccount(id);
      setAccounts(await api.bankAccounts()); setDialog(null);
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else if (cause instanceof ApiError && cause.status === 404) {
        try { setAccounts(await api.bankAccounts()); setDialog(null); }
        catch { if (remove) setDialogError("Không thể tải tài khoản ngân hàng."); else setBankError("Không thể tải tài khoản ngân hàng."); }
      } else if (remove) setDialogError(cause instanceof ApiError && cause.status === 409 && cause.code === "bank_account_in_use" ? "Tài khoản đang gắn với yêu cầu rút chưa xong" : "Không thể xóa tài khoản ngân hàng. Vui lòng thử lại.");
      else setBankError("Không thể đặt tài khoản mặc định. Vui lòng thử lại.");
    } finally { actionLock.current = false; setBusy(false); }
  }

  async function logoutAll() {
    if (actionLock.current) return;
    actionLock.current = true; setBusy(true); setDialogError("");
    try { await api.logoutAll(); router.replace("/login"); }
    catch { setDialogError("Không thể đăng xuất mọi thiết bị. Vui lòng thử lại."); }
    finally { actionLock.current = false; setBusy(false); }
  }

  function closeDialog() { if (!actionLock.current) { setDialog(null); setDialogError(""); } }

  const [statusLabel, statusTone] = STATUS[status] ?? [status, "neutral" as const];
  return <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 md:px-8 md:py-16">
    <header><h1 className="text-h2 font-bold text-heading">Tài khoản</h1><p className="text-body">Thông tin đăng nhập và tài khoản nhận tiền.</p></header>
    {error && <Alert>{error}</Alert>}
    <div className="grid items-start gap-6 md:grid-cols-2">
      <div className="grid gap-6">
      <section className="grid gap-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="m-0 text-h3 font-bold text-heading">Bảo mật</h2>
        <form noValidate className="grid gap-4" onSubmit={changePassword}>
          <TextField id="current-password" label="Mật khẩu hiện tại" aria-label="Mật khẩu hiện tại" type={showCurrent ? "text" : "password"} autoComplete="current-password" className="pr-12" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} error={currentError} required trailing={<Button type="button" variant="ghost" size="sm" aria-label={showCurrent ? "Ẩn mật khẩu hiện tại" : "Hiện mật khẩu hiện tại"} onClick={() => setShowCurrent(!showCurrent)}>{showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}</Button>} />
          <TextField id="new-password" label="Mật khẩu mới" aria-label="Mật khẩu mới" type={showNew ? "text" : "password"} autoComplete="new-password" className="pr-12" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} error={newError} required trailing={<Button type="button" variant="ghost" size="sm" aria-label={showNew ? "Ẩn mật khẩu mới" : "Hiện mật khẩu mới"} onClick={() => setShowNew(!showNew)}>{showNew ? <EyeOff size={18} /> : <Eye size={18} />}</Button>} />
          {passwordMessage && <Alert tone={passwordSuccess ? "success" : "error"}>{passwordMessage}</Alert>}
          <div><Button type="submit" loading={busy}>Đổi mật khẩu</Button></div>
        </form>
        <div><Button type="button" variant="ghost" onClick={() => { setDialogError(""); setDialog("logout"); }}>Đăng xuất mọi thiết bị</Button></div>
      </section>
      <section className="grid gap-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="m-0 text-h3 font-bold text-heading">Thông tin đăng nhập</h2>
        {loading ? <p role="status">Đang tải… <Skeleton width={180} /></p> : <dl className="m-0 grid gap-3">
          <div className="flex items-baseline gap-2"><dt className="text-body-sm text-muted">Email</dt><dd className="m-0 break-all font-semibold text-heading">{email}</dd></div>
          {verified !== undefined && <div><dt className="sr-only">Xác minh email</dt><dd className="m-0"><StatusBadge tone={verified ? "success" : "warning"}>{verified ? "Email đã xác minh" : "Email chưa xác minh"}</StatusBadge>{!verified && <><p>Xác minh email để có thể khôi phục tài khoản khi quên mật khẩu.</p><ResendVerification /></>}</dd></div>}
          {status && <div className="flex items-center justify-between gap-2"><dt className="text-body text-muted">Trạng thái</dt><dd className="m-0"><StatusBadge tone={statusTone}>{statusLabel}</StatusBadge></dd></div>}
        </dl>}
        <div><Button type="button" variant="ghost" className="px-0" loading={loggingOut} onClick={logout}><LogOut size={18} aria-hidden="true" />{loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}</Button></div>
      </section>
      </div>
      <section className="overflow-hidden rounded-lg border border-border bg-surface">
        <h2 className="m-0 border-b border-border px-6 py-4 text-h3 font-bold text-heading">Tài khoản ngân hàng</h2>
        {bankError && <div className="p-6"><Alert>{bankError}</Alert></div>}
        {accountsError ? <div className="p-6"><Alert>{accountsError}</Alert></div> : accounts === null ? <p role="status" className="m-0 p-6">Đang tải… <Skeleton width={180} /></p>
          : accounts.length === 0 ? <p className="m-0 px-6 py-4 text-muted">Chưa có tài khoản ngân hàng.</p>
          : <ul className="m-0 list-none p-0">{accounts.map((a) => <li key={a.id} className="grid gap-3 border-b border-border px-6 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="m-0 font-semibold text-heading">{a.bank_code} · •••• {a.last4.slice(-4)}</p><p className="m-0 text-body-sm text-muted">{a.account_name}</p></div><div className="flex flex-wrap gap-2">{a.is_default && <StatusBadge tone="success">Mặc định</StatusBadge>}{!a.usable_now && <StatusBadge tone="warning">Chờ {cooldown} giờ</StatusBadge>}</div></div><div className="flex flex-wrap gap-2">{!a.is_default && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => bankAction(a.id, false)}>Đặt làm mặc định</Button>}<Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => { setDialogError(""); setDialog(a); }}>Xóa</Button></div></li>)}</ul>}
        <Link href="/withdraw" className="flex min-h-14 items-center gap-2 px-6 font-semibold no-underline"><Plus size={18} aria-hidden="true" />Thêm tài khoản ngân hàng</Link>
      </section>
    </div>
    <Dialog open={dialog !== null} title={dialog === "logout" ? "Đăng xuất mọi thiết bị?" : dialog ? `Xóa tài khoản ${dialog.bank_code} · •••• ${dialog.last4.slice(-4)}?` : ""} description={dialog === "logout" ? "Mọi thiết bị, kể cả thiết bị này, sẽ phải đăng nhập lại." : undefined} onClose={closeDialog} actions={<><Button type="button" variant="secondary" disabled={busy} onClick={closeDialog}>Hủy</Button><Button type="button" variant="danger" loading={busy} onClick={() => { if (dialog === "logout") void logoutAll(); else if (dialog) void bankAction(dialog.id, true); }}>{dialog === "logout" ? "Đăng xuất tất cả" : "Xóa"}</Button></>}>
      {dialogError && <Alert>{dialogError}</Alert>}
    </Dialog>
  </main>;
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import type { BankAccountOut, WalletOut, WithdrawalOut, WithdrawalRules } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";
import { Alert, Button, Skeleton, TextField } from "@/components/ui";

const LIMIT = 50;
const statusLabels: Record<string, string> = {
  requested: "Đang chờ duyệt", approved: "Đã duyệt", rejected: "Bị từ chối",
  processing: "Đang xử lý", paid: "Đã chi trả", failed: "Chuyển khoản lỗi",
};
const errorLabels: Record<string, string> = {
  below_minimum: "Số tiền thấp hơn mức tối thiểu", insufficient_funds: "Số dư rút được không đủ",
  withdrawal_open_exists: "Bạn đang có một yêu cầu rút chưa xử lý xong",
  idempotency_conflict: "Yêu cầu này đã được gửi với nội dung khác; vui lòng tải lại trang",
  bank_account_cooling_down: "Tài khoản này chưa dùng được để rút", invalid_bank_account: "Tài khoản ngân hàng không hợp lệ",
  too_many_bank_accounts: "Đã đạt số tài khoản tối đa", withdrawals_disabled: "Tính năng rút tiền chưa mở",
  rate_limited: "Bạn thao tác quá nhanh, vui lòng thử lại sau",
  validation_error: "Thông tin chưa hợp lệ, vui lòng kiểm tra lại",
};

export default function WithdrawPage() {
  const router = useRouter();
  const [rules, setRules] = useState<WithdrawalRules | null>(null);
  const [wallet, setWallet] = useState<WalletOut | null>(null);
  const [accounts, setAccounts] = useState<BankAccountOut[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [adding, setAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const submissionLock = useRef(false);
  const pageLock = useRef(false);
  const idempotencyKey = useRef("");

  function authError(cause: unknown) {
    if (cause instanceof ApiError && cause.isAuth) { router.replace("/login"); return true; }
    return false;
  }
  function errorMessage(cause: unknown) {
    if (cause instanceof ApiError && cause.status === 0) return "Không kết nối được máy chủ";
    if (cause instanceof ApiError) return errorLabels[cause.code] ?? cause.message;
    return "Không thể hoàn tất yêu cầu. Vui lòng thử lại.";
  }
  async function refreshAccounts() { setAccounts(await api.bankAccounts()); }
  async function refreshWalletAndHistory() {
    const [nextWallet, first] = await Promise.all([api.wallet(), api.myWithdrawals({ limit: LIMIT, offset: 0 })]);
    setWallet(nextWallet);
    setWithdrawals(first);
    setHasMore(first.length === LIMIT);
  }

  useEffect(() => {
    let active = true;
    Promise.all([api.withdrawalRules(), api.bankAccounts(), api.wallet(), api.myWithdrawals({ limit: LIMIT, offset: 0 })])
      .then(([nextRules, nextAccounts, nextWallet, first]) => {
        if (!active) return;
        setRules(nextRules); setAccounts(nextAccounts); setWallet(nextWallet); setWithdrawals(first); setHasMore(first.length === LIMIT);
      }).catch((cause: unknown) => {
        if (!active) return;
        if (!authError(cause)) setLoadError(errorMessage(cause));
      }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  async function addAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (adding) return;
    setAdding(true); setFormError(""); setSuccess("");
    try {
      await api.addBankAccount({ bank_code: bankCode, account_no: accountNo, account_name: accountName });
      setAccountNo(""); setBankCode(""); setAccountName("");
      await refreshAccounts();
      setSuccess("Đã thêm tài khoản ngân hàng");
    } catch (cause) {
      if (!authError(cause)) setFormError(errorMessage(cause));
    } finally { setAdding(false); }
  }

  async function requestWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;
    submissionLock.current = true; setSubmitting(true); setFormError(""); setSuccess("");
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
    try {
      await api.requestWithdrawal({ amount_vnd: Number(amount), bank_account_id: Number(selectedAccount) }, idempotencyKey.current);
      idempotencyKey.current = ""; setAmount(""); setSuccess("Đã gửi yêu cầu rút");
      await refreshWalletAndHistory();
    } catch (cause) {
      if (!authError(cause)) setFormError(errorMessage(cause));
    } finally { submissionLock.current = false; setSubmitting(false); }
  }

  async function loadMore() {
    if (pageLock.current) return;
    pageLock.current = true; setLoadingMore(true); setHistoryError("");
    try {
      const more = await api.myWithdrawals({ limit: LIMIT, offset: withdrawals.length });
      setWithdrawals((current) => [...current, ...more]); setHasMore(more.length === LIMIT);
    } catch (cause) {
      if (!authError(cause)) setHistoryError(errorMessage(cause));
    } finally { pageLock.current = false; setLoadingMore(false); }
  }

  if (loading) return <main className="mx-auto max-w-7xl px-4 py-10"><p role="status">Đang tải thông tin rút tiền…</p><Skeleton width={240} height={40} /></main>;
  return <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 md:px-8 md:py-16">
    <header><h1 className="text-h2 font-bold text-heading">Rút tiền</h1><p className="text-body">Gửi yêu cầu rút về tài khoản ngân hàng của bạn.</p></header>
    {loadError && <Alert>{loadError}</Alert>}
    {rules?.withdrawals_enabled === false ? <Alert tone="info">Tính năng rút tiền chưa mở</Alert> : rules && <div className="grid items-start gap-8 md:grid-cols-2">
      <div className="grid gap-6">
        {wallet && <section className="grid gap-3 rounded-lg bg-primary p-6 text-on-primary"><p>Rút được:</p><p className="text-h1 font-bold tabular-nums">{formatVnd(wallet.available_vnd)}</p></section>}
        <section className="grid gap-5 rounded-lg border border-border bg-surface p-6">
          <p className="tabular-nums text-body-sm text-muted">Tối thiểu mỗi lần: {formatVnd(rules.min_withdraw_vnd)}</p>
          <p className="text-body-sm text-muted">Tài khoản mới dùng được sau {rules.bank_change_cooldown_hours} giờ kể từ khi thêm</p>
          <h2 className="text-h3 font-bold text-heading">Tài khoản ngân hàng</h2>
          {accounts.length === 0 ? <p>Chưa có tài khoản ngân hàng.</p> : <ul className="grid gap-2">{accounts.map((account) => <li key={account.id} className="rounded-md border border-border p-4">
            <p>{account.bank_code} · {account.account_name} · •••• {account.last4}</p>
            {!account.usable_now && <p className="text-body-sm text-muted">Chưa dùng được để rút. Dùng được từ {formatDateTime(account.usable_from)}</p>}
          </li>)}</ul>}
          <form onSubmit={addAccount} className="grid gap-4">
            <TextField label="Mã ngân hàng" value={bankCode} onChange={(event) => setBankCode(event.target.value)} required />
            <TextField label="Số tài khoản" inputMode="numeric" autoComplete="off" value={accountNo} onChange={(event) => setAccountNo(event.target.value)} required />
            <TextField label="Tên chủ tài khoản" value={accountName} onChange={(event) => setAccountName(event.target.value)} required />
            <div><Button type="submit" variant="secondary" disabled={adding}>{adding ? "Đang thêm…" : "Thêm tài khoản"}</Button></div>
          </form>
          <form onSubmit={requestWithdrawal} className="grid gap-4">
            <label className="grid gap-2 font-semibold text-heading">Tài khoản nhận<select className="min-h-12 rounded-md border border-border-strong bg-surface px-3" required value={selectedAccount} onChange={(event) => { setSelectedAccount(event.target.value); idempotencyKey.current = ""; }}>
              <option value="">Chọn tài khoản</option>{accounts.filter((account) => account.usable_now).map((account) => <option key={account.id} value={account.id}>{account.bank_code} · •••• {account.last4}</option>)}
            </select></label>
            <TextField label="Số tiền" inputMode="numeric" pattern="[0-9]+" value={amount} onChange={(event) => { setAmount(event.target.value); idempotencyKey.current = ""; }} required className="tabular-nums" />
            {formError && <Alert>{formError}</Alert>}{success && <p role="status">{success}</p>}
            <Button type="submit" block disabled={submitting}>{submitting ? "Đang gửi…" : "Rút tiền"}</Button>
          </form>
        </section>
      </div>
      <section className="grid gap-4 rounded-lg border border-border bg-surface p-6"><h2 className="text-h3 font-bold text-heading">Lịch sử yêu cầu rút</h2>
        {historyError && <Alert>{historyError}</Alert>}
        {withdrawals.length === 0 ? <p>Chưa có yêu cầu rút tiền nào.</p> : <ul className="grid divide-y divide-border">{withdrawals.map((withdrawal) => <li key={withdrawal.id} className="grid gap-1 py-4">
          <p className="font-bold tabular-nums text-heading">Số tiền: {formatVnd(withdrawal.amount_vnd)}</p>
          <p>{withdrawal.bank_code ?? ""} · •••• {withdrawal.last4 ?? ""}</p>
          <p>Trạng thái: {statusLabels[withdrawal.status] ?? withdrawal.status}</p>
          <p className="text-body-sm text-muted">Ngày: {formatDateTime(withdrawal.created_at)}</p>
          {withdrawal.provider_ref && <p>Mã giao dịch: {withdrawal.provider_ref}</p>}
          {withdrawal.decided_reason && <p>Lý do: {withdrawal.decided_reason}</p>}
        </li>)}</ul>}
        {hasMore && <div><Button type="button" variant="secondary" disabled={loadingMore} onClick={loadMore}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button></div>}
      </section>
    </div>}
  </main>;
}

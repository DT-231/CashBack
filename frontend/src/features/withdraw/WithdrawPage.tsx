"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import type { BankAccountOut, WalletOut, WithdrawalOut, WithdrawalRules } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";
import { WALLET_CHANGED } from "@/lib/events";
import { focusFirstProblem, parseVnd, requiredProblem } from "@/lib/form";
import { Alert, Button, ErrorRetry, Skeleton, StatusBadge, TextField, type BadgeTone } from "@/components/ui";
import { Info, TriangleAlert, CircleCheck } from "lucide-react";

const LIMIT = 50;
const statusLabels: Record<string, string> = {
  requested: "Đang chờ duyệt", approved: "Đã duyệt", rejected: "Bị từ chối",
  processing: "Đang xử lý", paid: "Đã chi trả", failed: "Chuyển khoản lỗi",
};
const TONE: Record<string, BadgeTone> = { requested: "warning", approved: "info", processing: "info", paid: "neutral", rejected: "error", failed: "error" };
const OPEN = ["requested", "approved", "processing"];

function Banner({ tone, title, children }: { tone: "info" | "warning" | "success"; title: string; children?: React.ReactNode }) {
  const cls = { info: "bg-primary-subtle text-primary-text", warning: "bg-warning-bg text-warning-text", success: "bg-success-bg text-success-text" }[tone];
  const Icon = { info: Info, warning: TriangleAlert, success: CircleCheck }[tone];
  return <div role="status" className={`flex items-start gap-3 rounded-md px-4 py-3 ${cls}`}><Icon size={20} aria-hidden="true" className="mt-0.5 shrink-0" /><div><p className="m-0 font-bold">{title}</p>{children && <p className="m-0 text-body-sm">{children}</p>}</div></div>;
}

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
  const [amountEmpty, setAmountEmpty] = useState("");
  const [accountErr, setAccountErr] = useState("");
  const [addErr, setAddErr] = useState<Record<string, string>>({});
  const [bankCode, setBankCode] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [sentId, setSentId] = useState<number | null>(null);
  const [stale, setStale] = useState(false); // đã gửi nhưng chưa tải lại được lịch sử: chặn gửi tiếp để khỏi tạo yêu cầu thứ hai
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

  // Tải dữ liệu trang. Gọi lại được (nút Thử lại) và KHÔNG đụng tới ô đã nhập (amount, tài khoản chọn).
  const alive = useRef(true);
  const load = useCallback(() => {
    setLoadError("");
    return Promise.all([api.withdrawalRules(), api.bankAccounts(), api.wallet(), api.myWithdrawals({ limit: LIMIT, offset: 0 })])
      .then(([nextRules, nextAccounts, nextWallet, first]) => {
        if (!alive.current) return;
        setRules(nextRules); setAccounts(nextAccounts); setWallet(nextWallet); setWithdrawals(first); setHasMore(first.length === LIMIT); setStale(false);
      }).catch((cause: unknown) => {
        if (!alive.current) return;
        if (!authError(cause)) setLoadError(errorMessage(cause));
      }).finally(() => { if (alive.current) setLoading(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- authError chỉ phụ thuộc router
  }, [router]);
  useEffect(() => { alive.current = true; void load(); return () => { alive.current = false; }; }, [load]);

  async function addAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (adding) return;
    const trimmed = accountNo.replace(/\s/g, "");
    const errs = { "add-bank-code": requiredProblem(bankCode, "mã ngân hàng"), "add-account-no": !trimmed ? "Hãy nhập số tài khoản." : /^\d+$/.test(trimmed) ? "" : "Số tài khoản chỉ gồm chữ số.", "add-account-name": requiredProblem(accountName, "tên chủ tài khoản") };
    setAddErr(errs);
    if (focusFirstProblem(Object.entries(errs))) return;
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
    const e1 = amountError || requiredProblem(amount, "số tiền");
    const e2 = selectedAccount ? "" : "Hãy chọn tài khoản nhận tiền.";
    setAmountEmpty(e1); setAccountErr(e2);
    if (focusFirstProblem([["withdraw-amount", e1], ["withdraw-account", e2]])) return;
    submissionLock.current = true; setSubmitting(true); setFormError(""); setSuccess(""); setSentId(null);
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
    try {
      const created = await api.requestWithdrawal({ amount_vnd: amountNumber, bank_account_id: Number(selectedAccount) }, idempotencyKey.current);
      idempotencyKey.current = ""; setAmount(""); setSuccess("Đã gửi yêu cầu rút"); setSentId(created?.id ?? null);
      window.dispatchEvent(new Event(WALLET_CHANGED)); // header tải lại số dư, trước bước tải lịch sử
      try { await refreshWalletAndHistory(); setStale(false); } catch (reloadCause) { if (!authError(reloadCause)) setStale(true); }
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
  const openRequest = withdrawals.find((w) => OPEN.includes(w.status));
  const disabled = rules?.withdrawals_enabled === false;
  const typed = amount.trim() !== "";
  const amountNumber = parseVnd(amount) ?? NaN;
  const amountError = !typed || !rules || !wallet ? "" : Number.isNaN(amountNumber) ? "Số tiền chỉ gồm chữ số, không có phần thập phân, ví dụ 150000." : amountNumber < rules.min_withdraw_vnd ? `Số tiền tối thiểu là ${formatVnd(rules.min_withdraw_vnd)}.` : amountNumber > wallet.available_vnd ? "Số tiền vượt quá số dư có thể rút." : "";
  const waiting = accounts.filter((account) => !account.usable_now);
  const cannotSubmit = submitting || disabled || stale || !!openRequest || !!amountError;
  return <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-10 md:px-8 md:py-16">
    <header><h1 className="text-h2 font-bold text-heading">Rút tiền</h1><p className="text-body">Gửi yêu cầu rút về tài khoản ngân hàng của bạn.</p></header>
    {stale && !loadError && <ErrorRetry onRetry={() => void load()}>Yêu cầu đã được gửi nhưng chưa tải lại được lịch sử. Bấm Thử lại trước khi gửi thêm.</ErrorRetry>}
    {loadError && <ErrorRetry onRetry={() => void load()}>{loadError}</ErrorRetry>}
    {disabled && <Banner tone="warning" title="Tính năng rút tiền tạm thời tắt">Bạn vẫn xem được số dư và lịch sử. Vui lòng quay lại sau.</Banner>}
    {!disabled && openRequest && <Banner tone="warning" title="Bạn đang có một yêu cầu rút chưa hoàn tất">Yêu cầu #{openRequest.id} {(statusLabels[openRequest.status] ?? openRequest.status).toLowerCase()}. Bạn có thể gửi yêu cầu mới sau khi yêu cầu này hoàn tất.</Banner>}
    {!disabled && waiting.length > 0 && <Banner tone="info" title={`Tài khoản mới dùng được sau ${rules?.bank_change_cooldown_hours ?? 48} giờ`}>Bạn có thể chọn tài khoản khác hoặc chờ tài khoản này sẵn sàng.</Banner>}
    {success && <Banner tone="success" title={success}>{sentId ? `Yêu cầu #${sentId}. ` : ""}Quản trị viên sẽ duyệt và chuyển khoản cho bạn.</Banner>}
    {rules && <div className="grid items-start gap-6 md:grid-cols-2">
      <div className="grid gap-4">
        {wallet && <section className="grid gap-2 rounded-lg bg-primary p-6 text-on-primary"><p className="m-0">Có thể rút</p><p className="m-0 text-h1 font-bold tabular-nums">{formatVnd(wallet.available_vnd)}</p></section>}
        <section className="grid gap-5 rounded-lg border border-border bg-surface p-6">
          <form noValidate onSubmit={requestWithdrawal} className="grid gap-4">
            <TextField label="Số tiền rút" placeholder="Nhập số tiền" inputMode="numeric" value={amount} onChange={(event) => { setAmount(event.target.value); setAmountEmpty(""); idempotencyKey.current = ""; }} required disabled={disabled} id="withdraw-amount" error={amountError || amountEmpty || undefined} hint={`Tối thiểu mỗi lần: ${formatVnd(rules.min_withdraw_vnd)}`} className="tabular-nums" />
            <label className="grid gap-2 font-semibold text-heading">Tài khoản nhận<select id="withdraw-account" aria-invalid={accountErr ? true : undefined} aria-describedby={accountErr ? "withdraw-account-note" : undefined} className="min-h-12 rounded-md border border-border-strong bg-surface px-3" required disabled={disabled} value={selectedAccount} onChange={(event) => { setSelectedAccount(event.target.value); setAccountErr(""); idempotencyKey.current = ""; }}>
              <option value="">Chọn tài khoản</option>{accounts.filter((account) => account.usable_now).map((account) => <option key={account.id} value={account.id}>{account.bank_code} · •••• {account.last4}</option>)}
            </select>{accountErr && <span id="withdraw-account-note" className="text-body-sm font-medium text-error-text">{accountErr}</span>}</label>
            {formError && <Alert>{formError}</Alert>}
            <Button type="submit" block disabled={cannotSubmit} aria-busy={submitting || undefined}>{submitting ? "Đang gửi…" : "Gửi yêu cầu rút"}</Button>
          </form>
          <div className="grid gap-2 border-t border-border pt-4"><h2 className="m-0 text-h3 font-bold text-heading">Tài khoản ngân hàng</h2>
            <p className="m-0 text-body-sm text-muted">Tài khoản mới dùng được sau {rules.bank_change_cooldown_hours} giờ kể từ khi thêm</p>
            {accounts.length === 0 ? <p>Chưa có tài khoản ngân hàng.</p> : <ul className="m-0 grid list-none gap-2 p-0">{accounts.map((account) => <li key={account.id} className="rounded-md border border-border p-4">
              <p className="m-0 font-semibold">{account.bank_code} · {account.account_name} · •••• {account.last4}</p>
              {!account.usable_now && <><p className="m-0 mt-1"><StatusBadge tone="warning">Chờ {rules.bank_change_cooldown_hours} giờ</StatusBadge></p><p className="m-0 mt-1 text-body-sm text-muted">Chưa dùng được để rút. Dùng được từ {formatDateTime(account.usable_from)}</p></>}
            </li>)}</ul>}
            <details className="group"><summary className="cursor-pointer font-semibold text-primary-text">Thêm tài khoản ngân hàng</summary>
              <form noValidate onSubmit={addAccount} className="mt-3 grid gap-4">
                <TextField label="Mã ngân hàng" id="add-bank-code" error={addErr["add-bank-code"] || undefined} value={bankCode} onChange={(event) => { setBankCode(event.target.value); setAddErr({}); }} required />
                <TextField label="Số tài khoản" id="add-account-no" inputMode="numeric" autoComplete="off" error={addErr["add-account-no"] || undefined} value={accountNo} onChange={(event) => { setAccountNo(event.target.value); setAddErr({}); }} required />
                <TextField label="Tên chủ tài khoản" id="add-account-name" error={addErr["add-account-name"] || undefined} value={accountName} onChange={(event) => { setAccountName(event.target.value); setAddErr({}); }} required />
                <div><Button type="submit" variant="secondary" disabled={adding}>{adding ? "Đang thêm…" : "Thêm tài khoản"}</Button></div>
              </form></details>
          </div>
        </section>
      </div>
      <section className="grid gap-4 rounded-lg border border-border bg-surface p-6"><h2 className="m-0 text-h3 font-bold text-heading">Lịch sử rút tiền</h2>
        {historyError && <Alert>{historyError}</Alert>}
        {withdrawals.length === 0 ? <p className="m-0 text-muted">Chưa có yêu cầu rút tiền nào.</p> : <ul className="m-0 grid list-none divide-y divide-border p-0">{withdrawals.map((withdrawal) => <li key={withdrawal.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div><p className="m-0 font-semibold text-heading">Yêu cầu rút #{withdrawal.id}</p><p className="m-0 text-body-sm text-muted">{formatDateTime(withdrawal.created_at)} · {withdrawal.bank_code ?? ""} · •••• {withdrawal.last4 ?? ""}</p>
            {withdrawal.provider_ref && <p className="m-0 text-body-sm">Mã giao dịch: {withdrawal.provider_ref}</p>}{withdrawal.decided_reason && <p className="m-0 text-body-sm">Lý do: {withdrawal.decided_reason}</p>}</div>
          <div className="flex items-center gap-3"><span className="font-bold tabular-nums text-heading">{formatVnd(withdrawal.amount_vnd)}</span><StatusBadge tone={TONE[withdrawal.status] ?? "neutral"}>{statusLabels[withdrawal.status] ?? withdrawal.status}</StatusBadge></div>
        </li>)}</ul>}
        {hasMore && <div><Button type="button" variant="secondary" disabled={loadingMore} onClick={loadMore}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button></div>}
      </section>
    </div>}
  </main>;
}

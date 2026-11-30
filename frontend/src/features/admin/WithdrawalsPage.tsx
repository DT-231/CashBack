"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Download, MoreHorizontal } from "lucide-react";
import { Alert, Button, StatusBadge, type BadgeTone } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { AdminWithdrawalOut, PayoutAccountOut, WithdrawalStatus } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";

const LIMIT = 50;
const TONE: Record<string, BadgeTone> = { requested: "warning", approved: "info", processing: "info", paid: "neutral", rejected: "error", failed: "error" };
const statuses: { value: WithdrawalStatus | "all"; label: string }[] = [
  { value: "all", label: "Tất cả" }, { value: "requested", label: "Đang chờ duyệt" }, { value: "approved", label: "Đã duyệt" },
  { value: "rejected", label: "Bị từ chối" }, { value: "paid", label: "Đã chi trả" }, { value: "failed", label: "Chuyển khoản lỗi" },
];
const labels: Record<string, string> = { requested: "Đang chờ duyệt", approved: "Đã duyệt", rejected: "Bị từ chối", processing: "Đang xử lý", paid: "Đã chi trả", failed: "Chuyển khoản lỗi" };

function errorText(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.isAuth) return "__auth__";
    if (cause.isMfaRequired) return "__mfa__";
    if (cause.status === 0) return "Không kết nối được máy chủ";
    const messages: Record<string, string> = {
      invalid_transition: "Yêu cầu đã được xử lý ở nơi khác, đã tải lại danh sách",
      duplicate_provider_ref: "Mã giao dịch này đã dùng cho yêu cầu khác",
      forbidden: "Chỉ admin được thực hiện",
      withdrawals_disabled: "Tính năng rút tiền chưa mở",
      insufficient_funds: "Số dư đang khóa không khớp, hãy kiểm tra sổ cái",
    };
    return messages[cause.code] ?? cause.message;
  }
  return "Không thể hoàn tất yêu cầu. Vui lòng thử lại.";
}

export default function WithdrawalsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<WithdrawalStatus | "all">("all");
  const [rows, setRows] = useState<AdminWithdrawalOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [account, setAccount] = useState<PayoutAccountOut | null>(null);
  const [accountNote, setAccountNote] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({});
  const [failReasons, setFailReasons] = useState<Record<number, string>>({});
  const [providerRefs, setProviderRefs] = useState<Record<number, string>>({});
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const lock = useRef(false);
  const pageLock = useRef(false);
  const accountRequest = useRef(0);

  function clearAccount() {
    accountRequest.current += 1;
    setAccount(null); setAccountNote("");
  }

  function handleError(cause: unknown) {
    const text = errorText(cause);
    if (text === "__auth__") router.replace("/login");
    else if (text === "__mfa__") router.replace("/admin/mfa");
    else setError(text);
  }
  async function loadFirst(nextFilter = filter) {
    setLoading(true); setError(""); clearAccount();
    try {
      const page = await api.adminWithdrawals({ status: nextFilter === "all" ? undefined : nextFilter, limit: LIMIT, offset: 0 });
      setRows(page); setHasMore(page.length === LIMIT);
    } catch (cause) { handleError(cause); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi mount; hàm đóng trên setter/router ổn định
  useEffect(() => { void loadFirst("all"); return () => { accountRequest.current += 1; }; }, []);

  async function changeFilter(value: WithdrawalStatus | "all") {
    setFilter(value); setRows([]); setHasMore(false); clearAccount();
    await loadFirst(value);
  }
  async function loadMore() {
    if (pageLock.current) return;
    pageLock.current = true; setLoadingMore(true); setError("");
    try {
      const page = await api.adminWithdrawals({ status: filter === "all" ? undefined : filter, limit: LIMIT, offset: rows.length });
      setRows((current) => [...current, ...page]); setHasMore(page.length === LIMIT);
    } catch (cause) { handleError(cause); }
    finally { pageLock.current = false; setLoadingMore(false); }
  }
  async function act(id: number, action: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true; setBusyId(id); setError(""); clearAccount();
    try { await action(); await loadFirst(); }
    catch (cause) {
      const text = errorText(cause);
      if (text === "Yêu cầu đã được xử lý ở nơi khác, đã tải lại danh sách") {
        await loadFirst(); setError(text);
      } else handleError(cause);
    } finally { lock.current = false; setBusyId(null); }
  }
  async function submitReason(event: FormEvent<HTMLFormElement>, row: AdminWithdrawalOut, kind: "reject" | "fail") {
    event.preventDefault();
    const reason = (kind === "reject" ? rejectReasons : failReasons)[row.id] ?? "";
    if (reason.trim().length < 3 || lock.current) return;
    await act(row.id, () => kind === "reject" ? api.adminReject(row.id, reason) : api.adminFail(row.id, reason));
    if (kind === "reject") setRejectReasons((current) => ({ ...current, [row.id]: "" }));
    else setFailReasons((current) => ({ ...current, [row.id]: "" }));
  }
  async function submitPaid(event: FormEvent<HTMLFormElement>, row: AdminWithdrawalOut) {
    event.preventDefault();
    const ref = providerRefs[row.id] ?? "";
    if (!ref.trim() || lock.current) return;
    await act(row.id, () => api.adminMarkPaid(row.id, ref));
    setProviderRefs((current) => ({ ...current, [row.id]: "" }));
  }
  async function viewAccount(row: AdminWithdrawalOut) {
    if (lock.current) return;
    lock.current = true; setBusyId(row.id); setError(""); clearAccount();
    const requestId = ++accountRequest.current;
    try { const result = await api.adminPayoutAccount(row.id); if (accountRequest.current === requestId) { setAccount(result); setAccountNote(row.transfer_note); } }
    catch (cause) { handleError(cause); }
    finally { lock.current = false; setBusyId(null); }
  }
  async function exportCsv() {
    if (lock.current) return;
    lock.current = true; setExporting(true); setError(""); setExportMessage("");
    try {
      const blob = await api.adminExportCsv();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = "cashback-payouts.csv"; link.click();
      URL.revokeObjectURL(url);
      setExportMessage("Tệp chứa số tài khoản đầy đủ: lưu an toàn và xóa sau khi chuyển khoản");
    } catch (cause) { handleError(cause); }
    finally { lock.current = false; setExporting(false); }
  }

  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid gap-5"><header><h1 className="m-0">Rút tiền</h1><p className="m-0 text-body">Duyệt, từ chối và đánh dấu đã chuyển khoản.</p></header>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Lọc nhanh theo trạng thái" className="hidden flex-wrap gap-2 md:flex">{statuses.map((item) => <button key={item.value} type="button" aria-pressed={filter === item.value} onClick={() => void changeFilter(item.value)} className="min-h-10 cursor-pointer rounded-full border-0 bg-surface px-4 text-body-sm font-medium text-body transition hover:bg-primary-subtle aria-pressed:bg-primary-subtle aria-pressed:font-bold aria-pressed:text-primary-text">{item.label}</button>)}</div>
      <label className="grid gap-2 font-semibold text-heading md:hidden">Lọc trạng thái<select value={filter} onChange={(event) => void changeFilter(event.target.value as WithdrawalStatus | "all")}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <Button type="button" variant="secondary" disabled={exporting} onClick={exportCsv}><Download size={18} aria-hidden="true" />{exporting ? "Đang xuất…" : "Tải CSV chuyển khoản (các yêu cầu đã duyệt)"}</Button></div>
    {exportMessage && <p role="status">{exportMessage}</p>}{error && <Alert>{error}</Alert>}
    {loading ? <p role="status">Đang tải yêu cầu…</p> : rows.length === 0 ? <p>Không có yêu cầu rút tiền.</p> : <div className="overflow-x-auto rounded-lg border border-border bg-surface"><ul role="table" aria-label="Danh sách yêu cầu rút tiền" className="m-0 min-w-[720px] list-none p-0">
      <li role="row" className="grid grid-cols-[1.3fr_1.5fr_1fr_1.2fr_1.5fr] gap-3 px-4 py-3 text-body-sm font-semibold text-heading"><span role="columnheader">Yêu cầu</span><span role="columnheader">Người dùng</span><span role="columnheader" className="text-right">Số tiền</span><span role="columnheader">Trạng thái</span><span role="columnheader">Thao tác</span></li>
      {rows.map((row) => <li role="rowgroup" key={row.id} className="border-t border-border px-4 py-4">
      <div role="row" className="grid grid-cols-[1.3fr_1.5fr_1fr_1.2fr_1.5fr] items-center gap-3">
        <div role="cell"><h2 className="m-0 text-body-sm font-bold">Yêu cầu #{row.id}</h2><p className="m-0 whitespace-nowrap text-body-sm text-muted">{formatDateTime(row.created_at)}</p></div>
        <div role="cell" className="min-w-0 break-words text-body-sm"><p className="m-0">Người dùng #{row.user_id}</p><p className="m-0 text-muted">{row.bank_code ?? ""} · •••• {row.last4 ?? ""}</p></div>
        <p role="cell" className="m-0 text-right font-semibold tabular-nums text-heading">{formatVnd(row.amount_vnd)}</p>
        <div role="cell"><StatusBadge tone={TONE[row.status] ?? "neutral"}>{labels[row.status] ?? row.status}</StatusBadge></div>
        <div role="cell" className="flex flex-wrap items-center gap-2">
          {row.status === "requested" && <Button type="button" size="sm" disabled={busyId === row.id} onClick={() => void act(row.id, () => api.adminApprove(row.id))}>{busyId === row.id ? "Đang xử lý…" : "Duyệt"}</Button>}
          {row.status === "approved" && <Button type="button" size="sm" disabled={busyId === row.id} onClick={() => void viewAccount(row)}>{busyId === row.id ? "Đang tải…" : "Xem số tài khoản"}</Button>}
          {(row.status === "requested" || row.status === "approved") && <details className="w-full" onKeyDown={(event) => { if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); } }}><summary aria-label={`Thao tác khác cho yêu cầu #${row.id}`} className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-border-strong text-heading marker:hidden hover:bg-primary-subtle"><MoreHorizontal size={20} aria-hidden="true" /></summary>
            <div className="mt-2 grid max-w-sm gap-3 rounded-md border border-border bg-background p-4 [&_form]:gap-2">
              {row.status === "approved" && <><form noValidate onSubmit={(event) => void submitPaid(event, row)}><label className="grid gap-2 font-semibold text-heading">Mã giao dịch ngân hàng<input value={providerRefs[row.id] ?? ""} onChange={(event) => setProviderRefs((current) => ({ ...current, [row.id]: event.target.value }))} required /></label><Button type="submit" disabled={busyId === row.id || !(providerRefs[row.id] ?? "").trim()}>Đánh dấu đã chi trả</Button></form><form noValidate onSubmit={(event) => void submitReason(event, row, "fail")}><label className="grid gap-2 font-semibold text-heading">Lý do chuyển khoản lỗi<input minLength={3} value={failReasons[row.id] ?? ""} onChange={(event) => setFailReasons((current) => ({ ...current, [row.id]: event.target.value }))} required /></label><Button type="submit" disabled={busyId === row.id || (failReasons[row.id] ?? "").trim().length < 3}>Chuyển khoản lỗi</Button></form></>}
              <form noValidate onSubmit={(event) => void submitReason(event, row, "reject")}><label className="grid gap-2 font-semibold text-heading">Lý do từ chối<input minLength={3} value={rejectReasons[row.id] ?? ""} onChange={(event) => setRejectReasons((current) => ({ ...current, [row.id]: event.target.value }))} required /></label><Button type="submit" disabled={busyId === row.id || (rejectReasons[row.id] ?? "").trim().length < 3}>Từ chối</Button></form>
            </div></details>}
        </div>
      </div>
      <div role="row"><div role="cell" aria-colspan={5} className="mt-2 grid gap-1 text-body-sm text-muted">
        <p className="m-0">Nội dung chuyển khoản: <span className="break-words">{row.transfer_note}</span></p>
        {row.provider_ref && <p className="m-0">Mã giao dịch: {row.provider_ref}</p>}{row.decided_reason && <p className="m-0">Lý do: {row.decided_reason}</p>}
      </div></div>
      {account?.withdrawal_id === row.id && <div role="row"><div role="cell" aria-colspan={5}><section className="mt-5 rounded-sm border border-border bg-background p-4"><h3>Thông tin tài khoản nhận</h3><p className="rounded-md bg-warning-bg p-3 text-warning-text">Thông tin nhạy cảm, mỗi lần xem đều được ghi nhật ký</p>
        <p>Ngân hàng: {account.bank_code}</p><p>Số tài khoản: <span className="break-words">{account.account_no}</span></p><p>Tên chủ tài khoản: {account.account_name}</p><p>Số tiền: {formatVnd(account.amount_vnd)}</p><p>Nội dung chuyển khoản: <span className="break-words">{accountNote}</span></p>
        <Button type="button" onClick={clearAccount}>Ẩn</Button>
      </section></div></div>}
    </li>)}</ul></div>}
    <div className="flex items-center justify-between gap-3">{hasMore ? <Button type="button" variant="secondary" disabled={loadingMore} onClick={loadMore}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button> : <span />}{!loading && <p className="m-0 text-body-sm">Hiển thị {rows.length} yêu cầu</p>}</div>
  </section></main>;
}

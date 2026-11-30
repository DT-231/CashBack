"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, StatusBadge, type BadgeTone } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { AdminOrphan } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";

const LIMIT = 50;
const TONE: Record<string, BadgeTone> = { PENDING: "warning", COMPLETED: "info", CANCELLED: "error", RETURNED: "error" };
const statusLabels: Record<string, string> = { PENDING: "Đang chờ", COMPLETED: "Hoàn thành", CANCELLED: "Đã hủy", RETURNED: "Đã hoàn trả" };
const validUserId = (value: string) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0;

export default function OrphansPage() {
  const router = useRouter();
  const [rows, setRows] = useState<AdminOrphan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [userIds, setUserIds] = useState<Record<number, string>>({});
  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const pageLock = useRef(false);
  const actionLock = useRef(false);

  const handleError = useCallback((cause: unknown, fallback: string) => {
    if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
    else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa");
    else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : fallback);
  }, [router]);

  const loadFirst = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const page = await api.adminOrphans({ limit: LIMIT, offset: 0 });
      setRows(page); setHasMore(page.length === LIMIT);
    } catch (cause) { handleError(cause, "Không thể tải đơn mồ côi."); }
    finally { setLoading(false); }
  }, [handleError]);

  useEffect(() => { void loadFirst(); }, [loadFirst]);

  async function loadMore() {
    if (pageLock.current) return;
    pageLock.current = true; setLoadingMore(true); setError("");
    try {
      const page = await api.adminOrphans({ limit: LIMIT, offset: rows.length });
      setRows((current) => [...current, ...page]); setHasMore(page.length === LIMIT);
    } catch (cause) { handleError(cause, "Không thể tải đơn mồ côi."); }
    finally { pageLock.current = false; setLoadingMore(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>, row: AdminOrphan) {
    event.preventDefault();
    const rawId = userIds[row.id] ?? "";
    const reason = reasons[row.id] ?? "";
    if (!validUserId(rawId) || reason.trim().length < 3 || actionLock.current) return;
    setError(""); setNotice(""); setConfirmId(row.id);
  }

  async function assign(row: AdminOrphan) {
    if (actionLock.current) return;
    const userId = Number(userIds[row.id]);
    const reason = reasons[row.id] ?? "";
    actionLock.current = true; setBusy(true); setError(""); setNotice(""); setConfirmId(null);
    try {
      await api.adminAssignOrphan(row.id, userId, reason);
      await loadFirst();
      setNotice(`Đã gán đơn #${row.id} cho người dùng ${userId}`);
    } catch (cause) {
      if (cause instanceof ApiError && ["order_not_found", "not_an_orphan"].includes(cause.code)) {
        const message = cause.code === "order_not_found" ? "Không tìm thấy đơn, đã tải lại danh sách" : "Đơn này đã được xử lý ở nơi khác, đã tải lại danh sách";
        await loadFirst(); setError(message);
      } else if (cause instanceof ApiError && cause.code === "invalid_assignee") setError("Người dùng không hợp lệ (không tồn tại, bị khóa, hoặc là chính bạn)");
      else if (cause instanceof ApiError && cause.code === "forbidden") setError("Chỉ admin được thực hiện");
      else handleError(cause, "Không thể gán đơn.");
    } finally { actionLock.current = false; setBusy(false); }
  }

  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid content-start gap-4"><header><h1 className="m-0">Đơn mồ côi</h1><p className="m-0 text-body">Đơn chưa gắn người dùng, cần gán thủ công.</p></header>
    {error && <Alert>{error}</Alert>}{notice && <p role="status">{notice}</p>}
    {loading ? <p role="status">Đang tải đơn mồ côi…</p> : rows.length === 0 ? <p>Không có đơn mồ côi.</p> : <div className="overflow-x-auto rounded-lg border border-border bg-surface"><ul role="table" aria-label="Danh sách đơn mồ côi" className="m-0 min-w-[760px] list-none p-0">
      <li role="row" className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1.6fr] gap-3 px-4 py-3 text-body-sm font-semibold text-heading"><span role="columnheader">Đơn</span><span role="columnheader">Trạng thái</span><span role="columnheader">Ngày mua</span><span role="columnheader" className="text-right">Hoa hồng</span><span role="columnheader">Thao tác</span></li>
      {rows.map((row) => <li role="row" key={row.id} className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1.6fr] items-start gap-3 break-words border-t border-border px-4 py-4">
      <div role="cell" className="min-w-0"><h2 className="m-0 text-body font-semibold">#{row.id} · {row.order_sn}</h2><p className="m-0 text-body-sm text-muted">Lý do mồ côi: {row.reason}</p></div>
      <span role="cell"><StatusBadge tone={TONE[row.status] ?? "neutral"}>{statusLabels[row.status] ?? row.status}</StatusBadge></span>
      <span role="cell" className="text-body-sm">{row.purchase_time !== null ? formatDateTime(row.purchase_time) : "—"}</span>
      <span role="cell" className="text-right font-semibold tabular-nums text-heading">{formatVnd(row.commission_vnd)}</span>
      <div role="cell"><form noValidate className="grid min-w-52 gap-2 [&_input]:min-h-10" onSubmit={(event) => submit(event, row)} aria-label={`Gán đơn #${row.id}`}>
        <label className="grid gap-2 font-semibold text-heading" htmlFor={`orphan-user-${row.id}`}>ID người dùng<input id={`orphan-user-${row.id}`} inputMode="numeric" value={userIds[row.id] ?? ""} onChange={(event) => setUserIds((current) => ({ ...current, [row.id]: event.target.value }))} /></label>
        <label className="grid gap-2 font-semibold text-heading" htmlFor={`orphan-reason-${row.id}`}>Lý do<input id={`orphan-reason-${row.id}`} value={reasons[row.id] ?? ""} onChange={(event) => setReasons((current) => ({ ...current, [row.id]: event.target.value }))} /></label>
        <Button type="submit" disabled={busy || !validUserId(userIds[row.id] ?? "") || (reasons[row.id] ?? "").trim().length < 3}>{busy ? "Đang gán…" : "Gán"}</Button>
      </form></div>
      {confirmId === row.id && <div role="cell" className="col-span-full"><div className="grid justify-items-start gap-2.5 rounded-sm border border-border bg-background p-4" role="group" aria-label="Xác nhận gán">
        <p>Gán đơn #{row.id} cho người dùng {Number(userIds[row.id])}? Người này sẽ nhận hoàn tiền của đơn.</p>
        <Button type="button" disabled={busy} onClick={() => void assign(row)}>Xác nhận gán</Button><Button type="button" className="secondary" disabled={busy} onClick={() => setConfirmId(null)}>Hủy</Button>
      </div></div>}
    </li>)}</ul></div>}
    {hasMore && <Button type="button" disabled={loadingMore} onClick={() => void loadMore()}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button>}
  </section></main>;
}

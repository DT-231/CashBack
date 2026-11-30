"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, StatusBadge, TextField, type BadgeTone } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { AdminOrder } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";

const LIMIT = 50;
const orderStatuses = [["all", "Tất cả"], ["PENDING", "Đang chờ"], ["COMPLETED", "Hoàn thành"], ["CANCELLED", "Đã hủy"], ["RETURNED", "Đã hoàn trả"]];
const sources = [["all", "Tất cả"], ["user", "Người dùng"], ["post", "Bài đăng"], ["legacy", "Cũ"], ["unknown", "Không rõ"]];
const TONE: Record<string, BadgeTone> = { PENDING: "warning", COMPLETED: "success", CANCELLED: "error", RETURNED: "error" };
const statusLabels: Record<string, string> = { PENDING: "Đang chờ", COMPLETED: "Hoàn thành", CANCELLED: "Đã hủy", RETURNED: "Đã hoàn trả" };
const sourceLabels: Record<string, string> = { user: "Người dùng", post: "Bài đăng", legacy: "Cũ", unknown: "Không rõ" };

export default function OrdersPage() {
  const router = useRouter(); const [status, setStatus] = useState("all"); const [source, setSource] = useState("all");
  const [input, setInput] = useState(""); const [query, setQuery] = useState(""); const [searchError, setSearchError] = useState(""); const searchLock = useRef(false);
  const [rows, setRows] = useState<AdminOrder[]>([]); const [loading, setLoading] = useState(true); const [loadingMore, setLoadingMore] = useState(false); const [hasMore, setHasMore] = useState(false); const [error, setError] = useState(""); const pageLock = useRef(false);
  const loadFirst = useCallback(async (nextStatus: string, nextSource: string, nextQuery = "") => {
    setLoading(true); setError("");
    try { const page = await api.adminOrders({ status: nextStatus === "all" ? undefined : nextStatus, source: nextSource === "all" ? undefined : nextSource, ...(nextQuery ? { q: nextQuery } : {}), limit: LIMIT, offset: 0 }); setRows(page); setHasMore(page.length === LIMIT); }
    catch (cause) { if (cause instanceof ApiError && cause.isAuth) router.replace("/login"); else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa"); else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : "Không thể tải đơn hàng."); }
    finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void loadFirst("all", "all"); }, [loadFirst]);
  async function changeStatus(value: string) { setStatus(value); setRows([]); setHasMore(false); await loadFirst(value, source, query); }
  async function changeSource(value: string) { setSource(value); setRows([]); setHasMore(false); await loadFirst(status, value, query); }
  async function search(value: string) {
    if (searchLock.current) return;
    const next = value.trim();
    if (next.length < 3 && value !== "") { setSearchError("Nhập ít nhất 3 ký tự"); return; }
    searchLock.current = true; setSearchError(""); setQuery(next); setInput(next); setRows([]); setHasMore(false);
    try { await loadFirst(status, source, next); } finally { searchLock.current = false; }
  }
  async function loadMore() {
    if (pageLock.current) return; pageLock.current = true; setLoadingMore(true); setError("");
    try { const page = await api.adminOrders({ status: status === "all" ? undefined : status, source: source === "all" ? undefined : source, ...(query ? { q: query } : {}), limit: LIMIT, offset: rows.length }); setRows((current) => [...current, ...page]); setHasMore(page.length === LIMIT); }
    catch (cause) { if (cause instanceof ApiError && cause.isAuth) router.replace("/login"); else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa"); else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : "Không thể tải đơn hàng."); }
    finally { pageLock.current = false; setLoadingMore(false); }
  }
  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid content-start gap-4"><header><h1 className="m-0">Đơn hàng</h1><p className="m-0 text-body">Đơn Shopee đã ghi nhận theo trạng thái.</p></header>
    <div className="my-4 flex flex-wrap items-end gap-3 [&>label]:flex-[1_1_220px]"><label className="grid gap-2 font-semibold text-heading" htmlFor="order-status">Lọc trạng thái<select id="order-status" value={status} onChange={(event) => void changeStatus(event.target.value)}>{orderStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="grid gap-2 font-semibold text-heading" htmlFor="order-source">Lọc nguồn<select id="order-source" value={source} onChange={(event) => void changeSource(event.target.value)}>{sources.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
    <form noValidate className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); void search(input || " "); }}><TextField id="order-search" label="Tìm theo mã đơn" value={input} maxLength={64} error={searchError} onChange={(event) => { setInput(event.target.value); setSearchError(""); }} /><Button type="submit" loading={loading}>Tìm</Button>{query && <Button type="button" variant="secondary" disabled={loading} onClick={() => void search("")}>Xóa tìm kiếm</Button>}</form>
    {error && <Alert>{error}</Alert>}{loading ? <p role="status">Đang tải đơn hàng…</p> : rows.length === 0 ? <p>{query ? "Không có đơn nào khớp" : "Không có đơn hàng."}</p> : <div className="overflow-x-auto rounded-lg border border-border bg-surface"><ul role="table" aria-label="Danh sách đơn hàng" className="m-0 min-w-[640px] list-none p-0">
      <li role="row" className="grid grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 text-body-sm font-semibold text-heading"><span role="columnheader">Đơn</span><span role="columnheader">Trạng thái</span><span role="columnheader">Nguồn</span><span role="columnheader">Người dùng</span><span role="columnheader" className="text-right">Hoa hồng của người dùng</span></li>
      {rows.map((row) => <li role="row" key={row.id} className="grid grid-cols-[1.6fr_1fr_1fr_1fr_1fr] items-center gap-3 break-words border-t border-border px-4 py-4">
      <div role="cell" className="min-w-0"><h2 className="m-0 text-body font-semibold">#{row.id} · {row.order_sn}</h2>
        {row.purchase_time && <p className="m-0 text-body-sm text-muted">Ngày mua: {formatDateTime(row.purchase_time)}</p>}{row.completed_at && <p className="m-0 text-body-sm text-muted">Ngày hoàn tất: {formatDateTime(row.completed_at)}</p>}</div>
      <span role="cell"><StatusBadge tone={TONE[row.status] ?? "neutral"}>{statusLabels[row.status] ?? row.status}</StatusBadge></span>
      <span role="cell">{sourceLabels[row.source_type] ?? row.source_type}</span><span role="cell">{row.user_id ?? "—"}</span><span role="cell" className="text-right font-semibold tabular-nums text-heading">{formatVnd(row.commission_vnd)}</span>
    </li>)}</ul></div>}
    {hasMore && <Button type="button" disabled={loadingMore} onClick={() => void loadMore()}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button>}
  </section></main>;
}

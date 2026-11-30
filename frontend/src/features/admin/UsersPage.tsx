"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, StatusBadge, type BadgeTone } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { AdminUser } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";

const LIMIT = 50;
const TONE: Record<string, BadgeTone> = { active: "success", unverified: "warning", locked: "error" };
const roles: Record<string, string> = { member: "Thành viên", staff: "Nhân viên", admin: "Quản trị" };
const statuses: Record<string, string> = { unverified: "Chưa xác minh", active: "Hoạt động", locked: "Đã khóa" };

export default function UsersPage() {
  const router = useRouter();
  const [query, setQuery] = useState(""); const [submittedQuery, setSubmittedQuery] = useState("");
  const [rows, setRows] = useState<AdminUser[]>([]); const [reason, setReason] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true); const [loadingMore, setLoadingMore] = useState(false); const [hasMore, setHasMore] = useState(false); const [busyId, setBusyId] = useState<number | null>(null); const [error, setError] = useState("");
  const pageLock = useRef(false); const actionLock = useRef(false);
  const loadFirst = useCallback(async (q: string) => {
    setLoading(true); setError("");
    try { const page = await api.adminUsers({ q: q || undefined, limit: LIMIT, offset: 0 }); setRows(page); setHasMore(page.length === LIMIT); }
    catch (cause) { if (cause instanceof ApiError && cause.isAuth) router.replace("/login"); else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa"); else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : "Không thể tải người dùng."); }
    finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void loadFirst(""); }, [loadFirst]);
  function search(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmittedQuery(query); void loadFirst(query); }
  async function loadMore() {
    if (pageLock.current) return; pageLock.current = true; setLoadingMore(true); setError("");
    try { const page = await api.adminUsers({ q: submittedQuery || undefined, limit: LIMIT, offset: rows.length }); setRows((current) => [...current, ...page]); setHasMore(page.length === LIMIT); }
    catch (cause) { if (cause instanceof ApiError && cause.isAuth) router.replace("/login"); else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa"); else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : "Không thể tải người dùng."); }
    finally { pageLock.current = false; setLoadingMore(false); }
  }
  async function updateStatus(event: FormEvent<HTMLFormElement>, user: AdminUser) {
    event.preventDefault(); const value = reason[user.id] ?? ""; if (value.trim().length < 3 || actionLock.current) return;
    actionLock.current = true; setBusyId(user.id); setError("");
    try { await api.adminSetUserStatus(user.id, user.status === "locked" ? "active" : "locked", value); setReason((current) => ({ ...current, [user.id]: "" })); await loadFirst(submittedQuery); }
    catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa");
      else if (cause instanceof ApiError && cause.code === "invalid_target") setError("Không được đổi trạng thái tài khoản này");
      else if (cause instanceof ApiError && cause.code === "user_not_found") { await loadFirst(submittedQuery); setError("Không tìm thấy người dùng, đã tải lại danh sách"); }
      else if (cause instanceof ApiError && cause.code === "forbidden") setError("Chỉ admin được thực hiện");
      else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : "Không thể cập nhật người dùng.");
    } finally { actionLock.current = false; setBusyId(null); }
  }
  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid content-start gap-4"><header><h1 className="m-0">Người dùng</h1><p className="m-0 text-body">Tìm, xem và khóa hoặc mở khóa tài khoản.</p></header>
    <form noValidate className="my-4 flex flex-wrap items-end gap-3 [&>label]:flex-[1_1_220px]" onSubmit={search}><label className="grid gap-2 font-semibold text-heading" htmlFor="user-query">Tìm theo email<input id="user-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label><Button type="submit" disabled={loading}>Tìm</Button></form>
    {error && <Alert>{error}</Alert>}{loading ? <p role="status">Đang tải người dùng…</p> : rows.length === 0 ? <p>Không tìm thấy người dùng.</p> : <div className="overflow-x-auto rounded-lg border border-border bg-surface"><ul role="table" aria-label="Danh sách người dùng" className="m-0 min-w-[760px] list-none p-0">
      <li role="row" className="grid grid-cols-[2fr_1fr_1fr_1fr_1.4fr] gap-3 px-4 py-3 text-body-sm font-semibold text-heading"><span role="columnheader">Email</span><span role="columnheader">Trạng thái</span><span role="columnheader">Ngày đăng ký</span><span role="columnheader" className="text-right">Số dư có thể rút</span><span role="columnheader">Thao tác</span></li>
      {rows.map((user) => <li role="row" key={user.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_1.4fr] items-start gap-3 break-words border-t border-border px-4 py-4">
      <div role="cell" className="min-w-0"><h2 className="m-0 break-words text-body font-semibold">#{user.id} · {user.email}</h2><p className="m-0 text-body-sm text-muted">Vai trò: {roles[user.role] ?? user.role}</p>
        <p className="m-0 text-caption text-muted">Ví: Chờ {formatVnd(user.pending_vnd)} · Rút được {formatVnd(user.available_vnd)} · Đang khóa {formatVnd(user.held_vnd)}</p></div>
      <span role="cell"><StatusBadge tone={TONE[user.status] ?? "neutral"}>{statuses[user.status] ?? user.status}</StatusBadge></span>
      <span role="cell" className="text-body-sm">{formatDateTime(user.created_at)}</span>
      <span role="cell" className="text-right font-semibold tabular-nums text-heading">{formatVnd(user.available_vnd)}</span>
      <div role="cell">{user.role !== "admin" && <form noValidate className="grid min-w-52 gap-2" onSubmit={(event) => void updateStatus(event, user)}><label className="grid gap-2 font-semibold text-heading" htmlFor={`user-reason-${user.id}`}>Lý do {user.status === "locked" ? "mở khóa" : "khóa"}<input id={`user-reason-${user.id}`} minLength={3} value={reason[user.id] ?? ""} onChange={(event) => setReason((current) => ({ ...current, [user.id]: event.target.value }))} required /></label><Button type="submit" disabled={busyId === user.id || (reason[user.id] ?? "").trim().length < 3}>{busyId === user.id ? "Đang lưu…" : user.status === "locked" ? "Mở khóa" : "Khóa"}</Button></form>}</div>
    </li>)}</ul></div>}
    {hasMore && <Button type="button" disabled={loadingMore} onClick={() => void loadMore()}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button>}
  </section></main>;
}

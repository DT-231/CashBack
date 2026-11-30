"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Alert, SyncBanner } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { AdminHealth, AdminOverview } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";

const orderStatuses = [["PENDING", "Đang chờ"], ["COMPLETED", "Hoàn thành"], ["CANCELLED", "Đã hủy"], ["RETURNED", "Đã hoàn trả"]] as const;
const withdrawalStatuses = [["requested", "Đang chờ duyệt"], ["approved", "Đã duyệt"], ["rejected", "Bị từ chối"], ["processing", "Đang xử lý"], ["paid", "Đã chi trả"], ["failed", "Chuyển khoản lỗi"]] as const;
const syncLabels: Record<string, string> = { ok: "Thành công", partial: "Một phần", failed: "Thất bại" };

export default function OverviewPage() {
  const router = useRouter();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flags, setFlags] = useState<number | null>(null);
  const [sync, setSync] = useState<AdminHealth["sync"] | null>(null);
  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    api.adminOverview(days).then((value) => { if (active) setData(value); }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa");
      else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : cause instanceof ApiError ? cause.message : "Không thể tải tổng quan.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [days, router]);
  useEffect(() => {
    let active = true;
    // Thẻ "Việc cần xử lý": lỗi lấy cờ gian lận không chặn trang (hiện "—").
    Promise.resolve().then(() => api.adminFraudFlags({ status: "open", limit: 100 })).then((rows) => { if (active) setFlags(rows.length); }).catch(() => {});
    // Cảnh báo đồng bộ (Figma A-02): lấy từ health admin; lỗi lấy health thì không hiện banner.
    Promise.resolve().then(() => api.adminHealth()).then((h) => { if (active) setSync(h.sync); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid content-start gap-4"><header><h1 className="m-0">Tổng quan</h1><p className="m-0 text-body">Tình hình hệ thống và số liệu chính.</p></header>
    <label className="grid gap-2 font-semibold text-heading" htmlFor="overview-days">Khoảng ngày<select id="overview-days" value={days} onChange={(event) => setDays(Number(event.target.value))}>{[7, 30, 90, 365].map((value) => <option key={value} value={value}>{value} ngày</option>)}</select></label>
    {sync && (sync.status === "warn" || sync.status === "down") && <SyncBanner state="stale" ageHours={sync.age_hours} />}
    {error && <Alert>{error}</Alert>}{loading && <p role="status">Đang tải tổng quan…</p>}
    {data && <>
      <section aria-label="Việc cần xử lý" className="grid gap-4 rounded-lg border-2 border-primary bg-surface p-5">
        <h2 className="m-0 text-body-lg">Việc cần xử lý</h2>
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">{[
          ["/admin/withdrawals", "bg-warning-icon", "Chờ duyệt rút", String(data.withdrawals.requested?.count ?? 0), data.withdrawals.requested ? `Tổng ${formatVnd(data.withdrawals.requested.amount_vnd)}` : "Không có yêu cầu"],
          ["/admin/orphans", "bg-primary", "Đơn mồ côi", String(data.orphans_open), "Cần gán thủ công"],
          ["/admin/fraud-flags", "bg-error-icon", "Cờ gian lận mở", flags === null ? "—" : flags >= 100 ? "100+" : String(flags), "Cần xem xét"],
        ].map(([href, dot, label, count, note]) => <li key={href}><Link href={href} aria-label={`${label}: ${count}`} className="flex items-center justify-between gap-3 rounded-md px-3 py-2 text-heading no-underline hover:bg-primary-subtle">
          <span className="grid gap-1"><span className="flex items-center gap-2 text-body-sm font-semibold"><span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />{label}</span><span className="text-h2 font-bold tabular-nums">{count}</span><span className="text-caption text-muted">{note}</span></span>
          <ChevronRight size={20} aria-hidden="true" className="text-muted" /></Link></li>)}</ul>
      </section>
      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3" aria-label="Chỉ số tổng quan">
        <article className="min-w-0 break-words rounded-md border border-border bg-surface p-4 [&_h2]:mt-0 [&_h2]:text-h3 [&_h3]:mt-0 [&_h3]:text-body-lg"><h2>Người dùng</h2><p>Tổng: {data.users.total}</p><p>Mới trong kỳ: {data.users.new}</p><p>Bị khóa: {data.users.locked}</p></article>
        <article className="min-w-0 break-words rounded-md border border-border bg-surface p-4 [&_h2]:mt-0 [&_h2]:text-h3 [&_h3]:mt-0 [&_h3]:text-body-lg"><h2>Hoạt động</h2><p>Lượt nhấp: {data.clicks}</p><p>Liên kết: {data.links}</p></article>
        <article className="min-w-0 break-words rounded-md border border-border bg-surface p-4 [&_h2]:mt-0 [&_h2]:text-h3 [&_h3]:mt-0 [&_h3]:text-body-lg"><h2>Đơn mồ côi chưa gán</h2><p>{data.orphans_open}</p><Link href="/admin/orphans" className="underline">Xem đơn mồ côi</Link></article>
        <article className="min-w-0 break-words rounded-md border border-border bg-surface p-4 [&_h2]:mt-0 [&_h2]:text-h3 [&_h3]:mt-0 [&_h3]:text-body-lg"><h2>Tổng ví</h2><p>Chờ xác nhận: {formatVnd(data.wallet_totals_vnd.pending)}</p><p>Rút được: {formatVnd(data.wallet_totals_vnd.available)}</p><p>Đang khóa: {formatVnd(data.wallet_totals_vnd.held)}</p></article>
      </section>
      <section><h2>Đơn hàng theo trạng thái</h2><div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3">{[...orderStatuses, ...Object.keys(data.orders).filter((key) => !orderStatuses.some(([known]) => known === key)).map((key) => [key, key] as const)].map(([key, label]) => { const row = data.orders[key]; return <article className="min-w-0 break-words rounded-md border border-border bg-surface p-4 [&_h2]:mt-0 [&_h2]:text-h3 [&_h3]:mt-0 [&_h3]:text-body-lg" key={key}><h3>{label}</h3><p>Số đơn: {row?.count ?? 0}</p><p>Hoa hồng: {formatVnd(row?.commission_vnd ?? 0)}</p></article>; })}</div></section>
      <section><h2>Yêu cầu rút tiền</h2><div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3">{[...withdrawalStatuses, ...Object.keys(data.withdrawals).filter((key) => !withdrawalStatuses.some(([known]) => known === key)).map((key) => [key, key] as const)].map(([key, label]) => { const row = data.withdrawals[key]; return <article className="min-w-0 break-words rounded-md border border-border bg-surface p-4 [&_h2]:mt-0 [&_h2]:text-h3 [&_h3]:mt-0 [&_h3]:text-body-lg" key={key}><h3>{label}</h3><p>Số yêu cầu: {row?.count ?? 0}</p><p>Số tiền: {formatVnd(row?.amount_vnd ?? 0)}</p></article>; })}</div></section>
      <section><h2>Đồng bộ gần nhất</h2>{data.last_sync ? <p>{syncLabels[data.last_sync.result] ?? data.last_sync.result} · {formatDateTime(data.last_sync.finished_at)}</p> : <p>Chưa từng đồng bộ</p>}</section>
    </>}
  </section></main>;
}

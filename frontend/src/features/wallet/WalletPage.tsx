"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import type { EntryOut, WalletOut } from "@/lib/types";
import { AnimatedNumber } from "@/components/motion";
import { formatDateTime, formatPercent, formatVnd } from "@/lib/format";
import { Alert, BottomSheet, Button, Dialog, ErrorRetry, Skeleton } from "@/components/ui";

const LIMIT = 50;
const kindLabels: Record<string, string> = {
  accrual: "Hoàn tiền", release: "Mở khóa", cancel: "Hủy hoàn tiền", reverse: "Thu hồi",
  hold: "Tạm khóa", payout: "Rút tiền", refund_hold: "Khóa hoàn tiền", adjust: "Điều chỉnh",
};
const stateLabels: Record<string, string> = {
  pending: "Chờ xác nhận", available: "Rút được", cancelled: "Đã hủy", reversed: "Đã thu hồi",
  held: "Đang khóa", paid_out: "Đã thanh toán",
};

export default function WalletPage() {
  const router = useRouter();
  const [helpOpen, setHelpOpen] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia?.("(max-width: 767px)");
    if (!query) return;
    const update = () => setMobile(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [wallet, setWallet] = useState<WalletOut | null>(null);
  const [entries, setEntries] = useState<EntryOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [entriesError, setEntriesError] = useState("");
  const [attempt, setAttempt] = useState(0); // Thử lại = chạy lại effect tải, không reload trang

  useEffect(() => {
    let active = true;
    setError(""); setLoading(true);
    Promise.all([api.wallet(), api.walletEntries({ limit: LIMIT, offset: 0 })]).then(([summary, first]) => {
      if (!active) return;
      setWallet(summary);
      setEntries(first);
      setHasMore(first.length === LIMIT);
    }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.isAuth) { router.replace("/login"); return; }
      setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải thông tin ví. Vui lòng thử lại.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router, attempt]);

  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true);
    setEntriesError("");
    try {
      const more = await api.walletEntries({ limit: LIMIT, offset: entries.length });
      setEntries((current) => [...current, ...more]);
      setHasMore(more.length === LIMIT);
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else setEntriesError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải lịch sử ví. Vui lòng thử lại.");
    } finally { setLoadingMore(false); }
  }

  const explanation = <ul className="grid gap-3 text-body-sm text-body"><li><strong>Đang chờ:</strong> Đơn hàng đang được xác nhận.</li><li><strong>Đã xác nhận:</strong> Đơn đã hoàn tất và đang trong thời gian giữ.</li><li><strong>Có thể rút:</strong> Tiền đã sẵn sàng để rút.</li><li><strong>Đã chi trả:</strong> Tiền đã được chuyển.</li><li><strong>Đã hủy:</strong> Đơn không đủ điều kiện hoàn tiền.</li></ul>;
  return <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 md:px-8 md:py-16">
    <header><h1 className="text-h2 font-bold text-heading">Ví</h1><p className="text-body">Số dư và lịch sử giao dịch của bạn.</p></header>
    {error && <ErrorRetry onRetry={() => setAttempt((n) => n + 1)}>{error}</ErrorRetry>}
    {(wallet || loading) && <div className="grid gap-4 md:grid-cols-2">
      <section className="flex min-h-64 flex-col justify-start gap-4 rounded-lg bg-primary p-6 text-on-primary shadow-raised">
        <p>Có thể rút</p><p className="text-h1 font-bold tabular-nums">{loading ? <Skeleton width={180} height={40} /> : <AnimatedNumber value={wallet!.available_vnd} format={formatVnd} />}</p>
        <div><Link href="/withdraw" className="flex w-full min-h-12 sm:inline-flex sm:w-auto items-center justify-center rounded-full bg-surface px-6 py-2.5 font-bold text-primary-text no-underline hover:bg-accent-subtle">Rút tiền</Link></div>
        {wallet ? <><p className="text-body-sm">Tỷ lệ hoàn hiện tại: {formatPercent(wallet.share_pct)}</p><p className="text-body-sm">Đơn cũ giữ tỷ lệ tại thời điểm phát sinh.</p></> : <><Skeleton width={220} height={20} /><Skeleton width={260} height={20} /></>}
      </section>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 ">
        <section className="grid content-center gap-3 rounded-lg border border-border bg-surface p-6"><h2 className="m-0 flex items-center gap-2 text-h3 font-bold text-heading"><span aria-hidden="true" className="size-1.5 rounded-full bg-warning-icon" />Chờ xác nhận</h2><p className="text-h3 font-bold tabular-nums text-heading">{loading ? <Skeleton width={120} height={28} /> : <AnimatedNumber value={wallet!.pending_vnd} format={formatVnd} />}</p><button type="button" className="w-fit text-left text-primary-text underline" onClick={() => setHelpOpen(true)}>Vì sao tiền đang chờ?</button></section>
        <section className="grid content-center gap-3 rounded-lg border border-border bg-surface p-6"><h2 className="m-0 flex items-center gap-2 text-h3 font-bold text-heading"><span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />Đang chờ chi trả</h2><p className="text-h3 font-bold tabular-nums text-heading">{loading ? <Skeleton width={120} height={28} /> : <AnimatedNumber value={wallet!.held_vnd} format={formatVnd} />}</p><p className="text-body-sm text-muted">Đã trừ khỏi số dư có thể rút</p></section>
        {(loading || typeof wallet?.paid_total_vnd === "number") && <section className="grid content-center gap-3 rounded-lg border border-border bg-surface p-6"><h2 className="m-0 text-h3 font-bold text-heading">Tổng đã nhận</h2><p className="text-h3 font-bold tabular-nums text-heading">{loading ? <Skeleton width={120} height={28} /> : <AnimatedNumber value={wallet!.paid_total_vnd!} format={formatVnd} />}</p></section>}
      </div>
    </div>}
    {mobile ? <BottomSheet open={helpOpen} title="Vì sao tiền đang chờ?" onClose={() => setHelpOpen(false)}>{explanation}</BottomSheet> : <Dialog open={helpOpen} title="Vì sao tiền đang chờ?" onClose={() => setHelpOpen(false)}>{explanation}</Dialog>}
    <section className="grid gap-4"><h2 className="text-h3 font-bold text-heading">Lịch sử ví</h2>
      {entriesError && <ErrorRetry onRetry={() => void loadMore()}>{entriesError}</ErrorRetry>}
      {loading && <p role="status">Đang tải ví… <Skeleton width={200} /></p>}
      {entries.length === 0 && !loading && !entriesError ? <p>Chưa có giao dịch nào.</p> : null}
      {entries.length > 0 && <ul className="grid gap-2">{entries.map((entry) => <li key={entry.id} className="grid gap-2 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        <div><h3 className="font-bold text-heading">{kindLabels[entry.kind] ?? entry.kind}</h3><p className="text-body-sm text-muted">Ngày: {formatDateTime(entry.created_at)}</p></div>
        <div className="sm:text-right"><p className="font-bold tabular-nums text-heading">Số tiền: {formatVnd(entry.amount_vnd)}</p><p className="text-body-sm">Trạng thái: {stateLabels[entry.state] ?? entry.state}</p></div>
      </li>)}</ul>}
      {hasMore && <div><Button type="button" variant="secondary" disabled={loadingMore} onClick={loadMore}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button></div>}
    </section>
  </main>;
}

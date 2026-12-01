"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import type { OrderOut } from "@/lib/types";
import { formatDateTime, formatVnd } from "@/lib/format";
import { Alert, BottomSheet, Button, Dialog, EmptyState, ErrorRetry, MoneyTrack, Skeleton, StatusBadge } from "@/components/ui";

const LIMIT = 50;
const statusLabels: Record<OrderOut["status"], string> = {
  PENDING: "Đang chờ", COMPLETED: "Hoàn thành", CANCELLED: "Đã hủy", RETURNED: "Đã hoàn trả",
};
const refundLabels: Record<OrderOut["refund_state"], string> = {
  none: "Chưa có hoàn tiền", pending: "Chờ xác nhận", available: "Rút được", cancelled: "Đã hủy", reversed: "Đã thu hồi",
};

function orderState(order: OrderOut) {
  if (order.refund_state === "cancelled" || order.refund_state === "reversed" || order.status === "CANCELLED" || order.status === "RETURNED") return { label: "Đã hủy / trả hàng", tone: "error" as const, step: null };
  if (order.refund_state === "available") return { label: "Có thể rút", tone: "success" as const, step: 2 as const };
  if (order.status === "COMPLETED" && order.refund_state === "pending") return { label: "Đã xác nhận", tone: "info" as const, step: 1 as const };
  return { label: "Đang chờ", tone: "warning" as const, step: 0 as const };
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("Tất cả");
  const [selected, setSelected] = useState<OrderOut | null>(null);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const [attempt, setAttempt] = useState(0); // Thử lại = chạy lại effect tải, không reload trang
  useEffect(() => {
    let active = true;
    setError(""); setLoaded(false);
    api.myOrders({ limit: LIMIT, offset: 0 }).then((first) => {
      if (!active) return;
      setOrders(first);
      setHasMore(first.length === LIMIT);
    }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.isAuth) { router.replace("/login"); return; }
      setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải đơn hàng. Vui lòng thử lại.");
    }).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, [router, attempt]);

  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true);
    setError("");
    try {
      const more = await api.myOrders({ limit: LIMIT, offset: orders.length });
      setOrders((current) => [...current, ...more]);
      setHasMore(more.length === LIMIT);
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải đơn hàng. Vui lòng thử lại.");
    } finally { setLoadingMore(false); }
  }

  const visible = orders.filter((order) => filter === "Tất cả" || orderState(order).label === filter);
  const state = selected && orderState(selected);
  const Overlay = mobile ? BottomSheet : Dialog;
  return <main className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 text-body sm:px-6 sm:py-12"><section className="grid gap-5"><div><h1 className="text-h2 font-bold text-heading">Đơn hàng</h1><p>Theo dõi trạng thái hoàn tiền của từng đơn.</p></div>
    <div className="flex flex-wrap gap-2" aria-label="Lọc đơn hàng">{["Tất cả", "Đang chờ", "Đã xác nhận", "Có thể rút", "Đã hủy / trả hàng"].map((label) => <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)} className={`rounded-full border px-4 py-2 text-body-sm font-semibold ${filter === label ? "border-primary bg-primary-subtle text-primary-text" : "border-border bg-surface text-body"}`}>{label}</button>)}</div>
    {error && <ErrorRetry onRetry={() => setAttempt((n) => n + 1)}>{error}</ErrorRetry>}
    {!loaded && <div role="status">Đang tải đơn hàng… <Skeleton /></div>}
    {loaded && orders.length === 0 && !error && <EmptyState title="Bạn chưa có đơn hàng nào." />}
    {loaded && orders.length > 0 && visible.length === 0 && <EmptyState title="Không có đơn hàng phù hợp." />}
    {visible.length > 0 && <ul className="overflow-hidden rounded-lg border border-border bg-surface">{visible.map((order) => <li key={order.id} className="relative flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 last:border-b-0 hover:bg-background sm:flex-nowrap">
      <div className="min-w-0 flex-1"><h2 className="m-0 text-body-lg font-bold text-heading"><button type="button" className="text-left after:absolute after:inset-0" onClick={() => setSelected(order)}>Đơn hàng …{order.order_ref}</button></h2>
      {order.product_name && <p className="text-body-sm">Sản phẩm: {order.product_name}</p>}
      {order.link_code && <p className="text-body-sm text-muted">Từ link: <span className="font-semibold text-heading">{order.link_code}</span></p>}
      {order.purchased_at && <p className="text-body-sm text-muted">Ngày mua: {formatDateTime(order.purchased_at)}</p>}</div>
      <div className="grid gap-2 sm:justify-items-end"><StatusBadge tone={orderState(order).tone}>{orderState(order).label}</StatusBadge><p className="font-bold tabular-nums text-heading">{formatVnd(order.refund_vnd)}</p></div>
      <div className="sr-only"><p>Trạng thái đơn: {statusLabels[order.status]}</p><p>Hoàn tiền: {formatVnd(order.refund_vnd)} · {refundLabels[order.refund_state]}</p>{order.expected_release_at && <p>Dự kiến mở khóa: {formatDateTime(order.expected_release_at)}</p>}</div>
    </li>)}</ul>}
    {hasMore && <div><Button type="button" variant="secondary" loading={loadingMore} onClick={loadMore}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button></div>}
  </section>
  {selected && state && <Overlay open title={`Chi tiết đơn hàng …${selected.order_ref}`} onClose={() => setSelected(null)}>
    <div><StatusBadge tone={state.tone}>{state.label}</StatusBadge></div>
    {state.step === null ? <p>Đơn bị hủy hoặc trả hàng nên không được tính.</p> : <MoneyTrack step={state.step} showAllLabels={!mobile} />}
    <dl className="grid gap-3 border-t border-border pt-4"><div className="flex justify-between gap-4"><dt>Mua ngày</dt><dd>{selected.purchased_at ? formatDateTime(selected.purchased_at) : "—"}</dd></div><div className="flex justify-between gap-4"><dt>Phần của bạn</dt><dd className="font-bold tabular-nums text-heading">{formatVnd(selected.refund_vnd)}</dd></div>{selected.expected_release_at && <div className="flex justify-between gap-4"><dt>Ngày giữ dự kiến</dt><dd>{formatDateTime(selected.expected_release_at)}</dd></div>}</dl>
  </Overlay>}
  </main>;
}

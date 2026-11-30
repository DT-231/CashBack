"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import type { LinkOut, UserLinkOut } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { Alert, Button, CopyButton, EmptyState, ErrorRetry, Skeleton, StatusBadge, TextField } from "@/components/ui";

const LIMIT = 50;
function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return "Không kết nối được máy chủ";
    if (error.code === "invalid_input") return error.message;
    return error.message || "Có lỗi xảy ra. Vui lòng thử lại.";
  }
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}
function productName(product: { name: string | null; shop_id: number; item_id: number }) {
  return product.name || `Sản phẩm ${product.item_id} (shop ${product.shop_id})`;
}

export default function LinksPage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [created, setCreated] = useState<LinkOut | null>(null);
  const [links, setLinks] = useState<UserLinkOut[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [hasMore, setHasMore] = useState(false);

  function handleAuthError(cause: unknown) {
    if (cause instanceof ApiError && cause.isAuth) { router.replace("/login"); return true; }
    return false;
  }

  async function loadFirst() {
    setListError("");
    try { const first = await api.myLinks({ limit: LIMIT, offset: 0 }); setLinks(first); setHasMore(first.length === LIMIT); }
    catch (cause) { if (!handleAuthError(cause)) setListError(errorMessage(cause)); }
    finally { setLoaded(true); }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi mount; hàm đóng trên setter/router ổn định
  useEffect(() => { void loadFirst(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(""); setCreated(null);
    try { setCreated(await api.createLink(url)); setUrl(""); await loadFirst(); }
    catch (cause) { if (!handleAuthError(cause)) setError(errorMessage(cause)); }
    finally { setBusy(false); }
  }
  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true); setListError("");
    try { const more = await api.myLinks({ limit: LIMIT, offset: links.length }); setLinks((current) => [...current, ...more]); setHasMore(more.length === LIMIT); }
    catch (cause) { if (!handleAuthError(cause)) setListError(errorMessage(cause)); }
    finally { setLoadingMore(false); }
  }

  const createdLink = links.find((link) => link.code === created?.code);
  return <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 text-body sm:px-6 sm:py-12">
    <section className="grid gap-5"><div><h1 className="text-h2 font-bold text-heading">Link của tôi</h1><p>Dán link sản phẩm Shopee để tạo link hoàn tiền.</p></div>
      <form onSubmit={submit} className="grid gap-3"><div className="rounded-xl border border-border bg-surface p-3 sm:rounded-full sm:p-2"><div className="flex flex-col gap-2 sm:flex-row sm:items-end"><div className="min-w-0 flex-1"><TextField label="Link sản phẩm" id="shopee-url" type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Dán link sản phẩm Shopee vào đây" hint="Chỉ nhận link sản phẩm từ shopee.vn." className="w-full rounded-full border-0 bg-surface px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-primary" /></div><Button type="submit" loading={busy}>{busy ? "Đang tạo link…" : "Tạo link hoàn tiền"}</Button></div></div>
        {error && <Alert>{error}</Alert>}</form>
      {created && <section className="grid gap-4 rounded-lg border border-border bg-surface p-5 sm:p-6" aria-label="Link vừa tạo"><div className="flex flex-wrap items-center gap-3"><h2 className="text-h3 font-bold text-heading">{productName(created.product)}</h2><StatusBadge tone="success">Vừa tạo</StatusBadge></div>
        {created.go_url ? <div className="flex flex-wrap items-center justify-between gap-3"><a className="break-all text-body-lg font-bold text-primary-text" href={created.go_url}>{created.go_url}</a><CopyButton value={created.go_url} variant="primary" size="md" /></div> : <p role="status">Link chuyển hướng chưa sẵn sàng</p>}
        {createdLink && <p className="text-body-sm text-muted">{createdLink.clicks} lượt bấm · {formatDateTime(createdLink.created_at)}</p>}
        <div className="flex flex-wrap items-center gap-2 text-body-sm"><span>Link dự phòng:</span> <a className="break-all text-primary-text" href={created.direct_url}>{created.direct_url}</a> <CopyButton value={created.direct_url} /></div>
      </section>}
    </section>
    <section className="grid gap-4"><h2 className="text-h3 font-bold text-heading">Link của bạn</h2>
      {!loaded ? <div role="status">Đang tải danh sách… <Skeleton /></div> : links.length === 0 && !listError ? <EmptyState title="Bạn chưa tạo link nào" /> : null}
      {listError && <ErrorRetry onRetry={() => void loadFirst()}>{listError}</ErrorRetry>}
      {links.length > 0 && <ul className="overflow-hidden rounded-lg border border-border bg-surface">{links.map((link) => <li key={link.code} className="relative flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 last:border-b-0 hover:bg-background sm:flex-nowrap">
        <div className="min-w-0 flex-1"><h3 className="font-bold text-heading">{link.go_url ? <a className="after:absolute after:inset-0" href={link.go_url}>{productName(link.product)}</a> : productName(link.product)}</h3><p className="text-body-sm text-muted"><span className="tabular-nums">{link.clicks} lượt bấm</span> · {formatDateTime(link.created_at)}</p></div>
        {link.go_url && <div className="relative z-10"><CopyButton value={link.go_url} /></div>}
      </li>)}</ul>}
      {hasMore && <div><Button type="button" variant="secondary" loading={loadingMore} onClick={loadMore}>{loadingMore ? "Đang tải…" : "Xem thêm"}</Button></div>}
    </section>
  </main>;
}

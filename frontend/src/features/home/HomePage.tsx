"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Link as LinkIcon, ShieldCheck, Wallet } from "lucide-react";
import { Logo } from "@/components/Logo";
import { MemberHeader } from "@/components/MemberHeader";
import { MemberTabBar } from "@/components/MemberTabBar";
import { PasteLinkForm } from "@/components/PasteLinkForm";
import { SiteFooter } from "@/components/SiteFooter";
import { Alert, BottomSheet, Button, CopyButton, Dialog, EmptyState, MoneyTrack, Skeleton, StatusBadge } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import { SAVED_LINK } from "@/lib/saved-link";
import { formatDateTime, formatVnd } from "@/lib/format";
import type { LinkOut, LinkSummary, UserLinkOut, UserOut, WalletOut } from "@/lib/types";

const steps = ["Dán link Shopee", "Mua qua link của bạn", "Shopee xác nhận đơn", "Rút về ngân hàng"];
const statuses = [["Đang chờ", "warning"], ["Đã xác nhận", "info"], ["Có thể rút", "success"], ["Đã chi trả", "neutral"], ["Đã hủy / trả hàng", "error"]] as const;

export default function HomePage() {
  const [user, setUser] = useState<UserOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [wallet, setWallet] = useState<WalletOut | null>(null);
  const [links, setLinks] = useState<UserLinkOut[]>([]);
  const [summary, setSummary] = useState<LinkSummary | null>(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState(false);
  const [created, setCreated] = useState<LinkOut | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [overlay, setOverlay] = useState<"signup" | "pending" | null>(null);
  const [mobile, setMobile] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const close = useCallback(() => setOverlay(null), []);

  useEffect(() => {
    const update = () => setMobile(window.innerWidth < 768);
    update(); window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    api.me().then(async (me) => {
      if (!active) return;
      setUser(me);
      const retained = sessionStorage.getItem(SAVED_LINK);
      if (retained) { setUrl(retained); setSaved(true); }
      const [balance, recent, totals] = await Promise.all([api.wallet(), api.myLinks({ limit: 50, offset: 0 }), api.linkSummary().catch(() => null)]);
      if (active) { setWallet(balance); setLinks(recent); setSummary(totals); }
    }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) { setUser(null); return; }
      setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ. Vui lòng thử lại." : "Không thể tải dữ liệu. Vui lòng thử lại.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  async function submit() {
    if (submitting.current) return;
    setFormError("");
    if (!user) { sessionStorage.setItem(SAVED_LINK, url.trim()); setOverlay("signup"); return; }
    submitting.current = true; setBusy(true); setCreated(null);
    try {
      const result = await api.createLink(url.trim());
      setCreated(result); setUrl(""); setSaved(false); sessionStorage.removeItem(SAVED_LINK);
      try { setLinks(await api.myLinks({ limit: 50, offset: 0 })); } catch { /* Link đã tạo, danh sách sẽ tải lại sau. */ }
      setSummary(await api.linkSummary().catch(() => null));
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) { sessionStorage.setItem(SAVED_LINK, url.trim()); window.location.assign("/login"); }
      else setFormError(cause instanceof ApiError ? cause.message : "Có lỗi xảy ra. Vui lòng thử lại.");
    } finally { submitting.current = false; setBusy(false); }
  }
  const Overlay = mobile ? BottomSheet : Dialog;
  const field = <><PasteLinkForm value={url} onChange={setUrl} onSubmit={submit} busy={busy} serverError={formError} className="mt-6" />{saved && <p className="mt-3 font-semibold">Link được giữ lại. Bấm tạo link để tiếp tục.</p>}{created && <div className="mt-4 rounded-lg bg-surface p-4 text-heading"><p className="font-bold">Link vừa tạo</p>{created.go_url ? <p className="break-all">{created.go_url} <CopyButton value={created.go_url} /></p> : <p>Link chuyển hướng chưa sẵn sàng</p>}<p className="break-all">Link dự phòng: {created.direct_url} <CopyButton value={created.direct_url} /></p></div>}</>;

  async function logout() { try { await api.logout(); } catch { /* về đăng nhập kể cả khi phiên đã hết hạn */ } finally { window.location.assign("/login"); } }
  return <>{user ? <MemberHeader email={user.email} balance={wallet ? wallet.available_vnd : null} pathname="/" onLogout={() => void logout()} /> : <header className="bg-surface px-4 py-3 lg:px-5"><div className="mx-auto flex max-w-6xl items-center gap-6 lg:gap-8"><Link href="/" aria-label="CashBack - Trang chủ" className="inline-flex min-h-11 shrink-0 items-center"><Logo /></Link>
    <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 whitespace-nowrap text-body-sm font-semibold md:flex lg:gap-5 [&_a]:text-heading [&_a]:no-underline"><Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-primary-subtle px-2 text-primary-text lg:px-4" aria-current="page">Trang chủ</Link><Link href="/#how-it-works" className="inline-flex min-h-11 items-center px-1.5 lg:px-0">Cách nhận<span className="max-lg:sr-only"> hoàn tiền</span></Link><Link href="/#faq" className="inline-flex min-h-11 items-center px-1.5 lg:px-0">Câu hỏi<span className="max-lg:sr-only"> thường gặp</span></Link></nav>
    <div className="ml-auto flex items-center gap-2 whitespace-nowrap text-body-sm font-bold lg:gap-3 [&_a]:no-underline"><><Link href="/login" className="hidden min-h-11 items-center rounded-full border border-border-strong px-3 text-heading lg:px-5 hover:bg-primary-subtle sm:inline-flex">Đăng nhập</Link><Link href="/register" className="inline-flex min-h-11 items-center rounded-full bg-primary px-3 !text-on-primary lg:px-5 hover:bg-primary-text">Đăng ký</Link></></div></div></header>}
  <main>{loading ? <div role="status" className="mx-auto grid max-w-6xl gap-4 px-5 py-16">Đang tải…<Skeleton height={60} /><Skeleton height={100} /></div> : error && !user ? <section className="mx-auto max-w-6xl px-5 py-16"><Alert>{error}</Alert><Button className="mt-4" onClick={() => setAttempt(attempt + 1)}>Thử lại</Button></section> : user ? <>
    <section className="bg-secondary px-5 py-12 text-on-dark"><div className="mx-auto max-w-6xl"><h1 className="text-h1 font-bold text-on-dark">Chào mừng quay lại</h1><p className="mt-2 text-on-dark-muted">Dán link sản phẩm để bắt đầu nhận hoàn tiền.</p>{field}</div></section>
    <div className="px-5"><div className="mx-auto grid max-w-6xl gap-8 py-10">{error && <div><Alert>{error}</Alert><Button className="mt-3" onClick={() => setAttempt(attempt + 1)}>Thử lại</Button></div>}{wallet && <section className="grid gap-5 md:grid-cols-3"><div className="rounded-lg bg-primary p-6 text-on-primary shadow-raised"><p>Có thể rút</p><p className="mt-2 text-h1 font-bold tabular-nums">{formatVnd(wallet.available_vnd)}</p><Link href="/withdraw" className="mt-5 inline-flex rounded-full bg-surface px-6 py-3 font-bold text-primary-text">Rút tiền</Link></div><div className="rounded-lg border border-border bg-surface p-6"><p>Chờ xác nhận</p><p className="mt-2 text-h2 font-bold tabular-nums">{formatVnd(wallet.pending_vnd)}</p><button className="mt-2 min-h-11 cursor-pointer font-semibold text-primary-text" onClick={() => setOverlay("pending")}>Vì sao tiền đang chờ? →</button></div><div className="rounded-lg border border-border bg-surface p-6"><p>Đang chờ chi trả</p><p className="mt-2 text-h2 font-bold tabular-nums">{formatVnd(wallet.held_vnd)}</p><p className="mt-1 text-body-sm text-muted">Đã trừ khỏi số dư có thể rút</p></div></section>}
    {!error && <>{(summary || typeof wallet?.paid_total_vnd === "number") && <section><h2 className="text-h2 font-bold">Tổng quan của bạn</h2><div className="mt-4 grid gap-4 sm:grid-cols-3">{summary && <><div className="rounded-lg border border-border bg-surface p-6">Link đã tạo <strong className="block text-h2">{summary.total_links}</strong></div><div className="rounded-lg border border-border bg-surface p-6">Lượt click <strong className="block text-h2">{summary.total_clicks}</strong></div></>}{typeof wallet?.paid_total_vnd === "number" && <div className="rounded-lg border border-border bg-surface p-6">Tổng đã nhận <strong className="block text-h2 tabular-nums">{formatVnd(wallet.paid_total_vnd)}</strong></div>}</div></section>}<section><div className="flex justify-between gap-4"><h2 className="text-h2 font-bold">Link gần đây</h2><Link href="/links" className="font-semibold text-primary-text">Xem tất cả →</Link></div>{links.length ? <ul className="mt-4 grid gap-3">{links.slice(0, 5).map((link) => <li key={link.code} className="rounded-lg border border-border bg-surface p-4"><strong>{link.product.name || `Sản phẩm ${link.product.item_id}`}</strong><p className="text-body-sm text-muted">{formatDateTime(link.created_at)} · {link.clicks} lượt click</p>{link.go_url && <CopyButton value={link.go_url} />}</li>)}</ul> : <EmptyState title="Bạn chưa tạo link nào">Dán link sản phẩm để bắt đầu.</EmptyState>}</section></>}
    <section className="rounded-lg bg-primary-subtle p-6"><h2 className="text-h3 font-bold">Cách hoạt động</h2><p className="mt-2">Tạo link, mua sắm qua link và theo dõi hoàn tiền trong ví.</p><Link href="/#how-it-works" className="mt-1 inline-flex min-h-11 items-center font-semibold text-primary-text">Tìm hiểu thêm →</Link></section></div></div></> : <>
    <section className="bg-secondary px-5 py-16 text-on-dark"><div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2"><div><p className="mb-5 inline-block rounded-full bg-primary px-4 py-2 text-body-sm">Hiện hỗ trợ Shopee</p><h1 className="text-display-xl-m font-extrabold tracking-tight text-on-dark lg:text-display-xl">Nhận lại <span className="text-accent">60%</span> hoa hồng</h1><p className="mt-5 max-w-xl text-body-lg text-on-dark-muted">Dán link sản phẩm Shopee, mua qua link của bạn và theo dõi tiền hoàn trong ví.</p>{field}<a href="#how-it-works" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-on-dark">Cách hoạt động <ArrowRight size={20} /></a><p className="mt-5 flex items-center gap-2 text-on-dark-muted"><Check size={18} /> Theo dõi từng bước hoàn tiền</p></div><div className="relative grid min-h-[360px] place-items-center overflow-hidden" role="img" aria-label="Minh họa: ví nhận hoàn tiền">
        <span aria-hidden="true" className="absolute -right-24 -top-24 size-[420px] rounded-full bg-primary opacity-40" />
        <div aria-hidden="true" className="relative w-full max-w-sm -rotate-4 rounded-xl bg-surface p-6 text-heading shadow-raised motion-safe:animate-fade"><p className="flex items-center gap-2 text-body-sm text-muted"><Wallet size={18} />Có thể rút</p><p className="mt-2 text-h1 font-bold tabular-nums">250.000 ₫</p><span className="mt-3 block h-1.5 w-1/3 rounded-full bg-primary" /><p className="mt-3 text-caption text-muted">Ví dụ minh họa, không phải số dư của bạn</p></div>
        <div aria-hidden="true" className="absolute bottom-6 right-2 flex items-center gap-3 rounded-lg bg-surface px-4 py-3 text-heading shadow-raised motion-safe:animate-fade sm:right-6"><span className="grid size-10 place-items-center rounded-full bg-accent text-on-accent"><LinkIcon size={18} /></span><span><span className="block text-caption text-muted">Vừa về ví</span><span className="block font-bold tabular-nums text-success-text">+24.225 ₫</span></span></div>
      </div></div></section>
    <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-16"><h2 className="text-h2 font-bold">Nhận hoàn tiền trong 4 bước</h2><p className="mt-2 text-body">Từ dán link đến rút tiền về ngân hàng.</p><ol className="mt-8 grid gap-5 md:grid-cols-4">{steps.map((step, i) => <li key={step} className="rounded-lg border border-border bg-surface p-5"><span className="grid size-10 place-items-center rounded-full bg-primary-subtle font-bold text-primary-text">{i + 1}</span><h3 className="mt-4 text-h3 font-bold">{step}</h3><p className="mt-2 text-body">{["Dán link sản phẩm và tạo link hoàn tiền.", "Mở link của bạn và mua hàng như bình thường.", "Theo dõi trạng thái đơn trong tài khoản.", "Gửi yêu cầu rút khi tiền có thể rút."][i]}</p></li>)}</ol></section>
    <section className="bg-background px-5 py-16"><div className="mx-auto max-w-6xl"><h2 className="text-h2 font-bold">Vì sao bạn yên tâm</h2><div className="mt-8 grid gap-4 md:grid-cols-3">{[["60% hoa hồng thuộc về bạn", "Phần của bạn được làm tròn xuống theo từng đơn."], ["Mỗi link có mã theo dõi riêng", "Đơn mua qua link của bạn được theo dõi về ví của bạn."], ["Số dư không bao giờ âm", "Chỉ tiền có thể rút mới được dùng để yêu cầu rút."]].map(([title, desc], i) => <article key={title} className="rounded-lg border border-border bg-surface p-6">{i === 1 ? <LinkIcon className="text-primary" /> : <ShieldCheck className="text-primary" />}<h3 className="mt-4 text-h3 font-bold">{title}</h3><p className="mt-2 text-body">{desc}</p></article>)}</div></div></section>
    <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 md:grid-cols-2"><div><h2 className="text-h2 font-bold">Theo dõi hoàn tiền từng bước</h2><p className="mt-3 text-body">Mỗi đơn đi qua các trạng thái rõ ràng. Bạn luôn biết tiền đang ở đâu và khi nào rút được.</p><Link href="/register" className="mt-5 inline-flex rounded-full bg-primary px-6 py-3 font-bold text-on-primary">Đăng ký để mở ví</Link><button onClick={() => setOverlay("pending")} className="mt-4 block min-h-11 cursor-pointer font-semibold text-primary-text">Vì sao tiền đang chờ? →</button></div><div className="rounded-lg border border-border bg-surface p-6"><p className="mb-5 font-semibold text-muted">Ví dụ minh họa</p><MoneyTrack step={2} /><p className="mt-5 text-body-sm text-muted">Đây là ví minh họa, không phải số dư của bạn.</p></div></section>
    <section id="faq" className="bg-background px-5 py-16"><div className="mx-auto max-w-6xl"><h2 className="text-h2 font-bold">Câu hỏi nhanh</h2><div className="mt-6 grid gap-3">{[["Khi nào đơn hàng xuất hiện?", "Đơn thường xuất hiện sau 24–48 giờ kể từ khi mua qua link hoàn tiền."], ["Khi nào tiền có thể rút?", "Sau khi đơn được xác nhận và hết thời gian giữ, tiền có thể chuyển sang trạng thái có thể rút."], ["Tôi cần hỗ trợ ở đâu?", "Xem trang hỗ trợ để biết cách liên hệ."]].map(([q, a]) => <details key={q} className="group rounded-lg border border-border bg-surface"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between p-5 font-bold marker:hidden">{q}<ChevronDown size={20} aria-hidden="true" className="transition duration-200 group-open:rotate-180" /></summary><p className="px-5 pb-5 text-body">{a}</p></details>)}</div></div></section></>}</main>{user && <MemberTabBar pathname="/" />}<div className={user ? "pb-20 md:pb-0" : undefined}><SiteFooter /></div>
    <Overlay open={overlay === "signup"} title="Đăng ký để nhận hoàn tiền" onClose={close}><p>Link của bạn đã được giữ lại trong phiên này. Đăng ký hoặc đăng nhập để tạo link hoàn tiền.</p><div className="flex flex-wrap gap-3"><Link href="/register" className="rounded-full bg-primary px-6 py-3 font-bold text-on-primary">Đăng ký</Link><Link href="/login" className="rounded-full border border-border-strong px-6 py-3 font-bold">Đăng nhập</Link></div></Overlay>
    <Overlay open={overlay === "pending"} title="Vì sao tiền đang chờ?" onClose={close}><p>Tiền hoàn đi qua các trạng thái theo xác nhận của đơn hàng và yêu cầu rút.</p>{statuses.map(([label, tone]) => <div key={label}><StatusBadge tone={tone}>{label}</StatusBadge></div>)}</Overlay>
  </>;
}

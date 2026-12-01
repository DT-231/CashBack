"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import { WALLET_CHANGED } from "@/lib/events";
import { SyncBanner } from "@/components/ui";
import { MemberHeader } from "@/components/MemberHeader";
import { MemberTabBar } from "@/components/MemberTabBar";
import { GuestHeader } from "@/components/GuestHeader";
import { ResendVerification } from "@/components/ResendVerification";

const HIDE_KEY = "cashback:verify-banner-hidden";   // ẩn tạm trong phiên trình duyệt; mỗi lần mở lại vẫn hiện tới khi xác minh

export default function MemberLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const guestOk = pathname === "/"; // chỉ trang chủ cho khách vào; mọi trang khác chuyển về /login
  const [ready, setReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const [verified, setVerified] = useState(true);       // chưa biết = coi như đã xác minh, tránh nháy banner
  const [hidden, setHidden] = useState(() => { try { return typeof window !== "undefined" && sessionStorage.getItem(HIDE_KEY) === "1"; } catch { return false; } });
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [stale, setStale] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  // Hỏi cùng lúc người dùng và tình trạng đồng bộ rồi mới vẽ nội dung: banner "đồng bộ chậm" tới muộn sẽ đẩy cả trang xuống (QA-027).
  useEffect(() => { let active = true; Promise.all([api.me(), api.syncStatus().then((s) => s.healthy === false).catch(() => false)]).then(([me, isStale]) => { if (!active) return; setEmail(me.email); setVerified(me.email_verified !== false); setStale(isStale); setReady(true); }).catch((cause) => {
    if (!active) return;
    if (cause instanceof ApiError && cause.isAuth) { if (guestOk) { setGuest(true); setReady(true); } else router.replace("/login"); }
    else { setError(cause instanceof ApiError && cause.status === 0 ? "Không kết nối được máy chủ" : "Không thể tải tài khoản. Vui lòng thử lại."); setReady(true); }
  }); return () => { active = false; }; }, [router]); // eslint-disable-line react-hooks/exhaustive-deps -- guestOk chỉ cần lúc tải đầu; layout này không remount khi đổi trang
  // Số dư header: tải lại khi đổi trang và khi có sự kiện ví đổi (lỗi ví không chặn layout).
  const latest = useRef(0); // chỉ nhận phản hồi của lần gọi mới nhất
  const refreshBalance = useCallback(() => { const id = ++latest.current; api.wallet().then((w) => { if (id === latest.current) setBalance(w.available_vnd); }).catch(() => {}); }, []);
  useEffect(() => { if (ready && !error && !guest) refreshBalance(); }, [ready, error, guest, pathname, refreshBalance]);
  useEffect(() => { window.addEventListener(WALLET_CHANGED, refreshBalance); return () => window.removeEventListener(WALLET_CHANGED, refreshBalance); }, [refreshBalance]);
  async function logout() { try { await api.logout(); } catch { /* Về đăng nhập kể cả khi phiên đã hết hạn. */ } finally { router.replace("/login"); } }
  // Khung (header + tab bar) có ngay từ lần vẽ đầu: không màn trắng, không đẩy layout khi dữ liệu tới (QA-022).
  const wait = <main className="mx-auto grid py-8 min-h-[60vh] w-[min(100%-2rem,760px)] content-start gap-5"><p role="status">Đang tải tài khoản…</p></main>;
  // Một layout cho cả "/" và khu thành viên: Trang chủ ↔ Ví ↔ Đơn hàng không đổi header (QA-022). Khách chỉ có "/" và thấy header khách.
  const header = guest ? <GuestHeader /> : !ready && guestOk ? <header aria-busy="true" className="min-h-16 border-b border-border bg-surface" /> : <MemberHeader email={email} balance={balance} pathname={pathname} onLogout={logout} />;
  const content = guestOk && (!ready || guest || error) ? children : !ready ? wait : error ? <main className="mx-auto grid py-8 w-[min(100%-2rem,760px)] gap-5"><p role="alert">{error}</p></main> : children;
  return <>{header}
  <div className={guest ? undefined : "pb-20 md:pb-0"}>{!guest && ready && !error && !verified && !hidden && pathname !== "/account" && <section aria-label="Xác minh email" className="mx-auto w-full max-w-7xl px-4 pt-4 md:px-8"><div className="grid gap-3 rounded-md border border-warning-icon bg-warning-bg px-4 py-3 text-warning-text"><div className="flex items-start justify-between gap-3"><p className="m-0">Email của bạn chưa được xác minh. Xác minh để có thể khôi phục tài khoản khi quên mật khẩu.</p><button type="button" onClick={() => { try { sessionStorage.setItem(HIDE_KEY, "1"); } catch { /* không có sessionStorage: chỉ ẩn trong lần hiển thị này */ } setHidden(true); }} className="min-h-11 shrink-0 cursor-pointer border-0 bg-transparent px-2 font-semibold text-warning-text underline">Ẩn tạm</button></div><ResendVerification /></div></section>}
  {stale && !guest && <div className="mx-auto w-full max-w-7xl px-4 pt-4 md:px-8"><SyncBanner state="stale" /></div>}{content}</div>
  {!guest && (ready || !guestOk) && <MemberTabBar pathname={pathname} />}</>;
}

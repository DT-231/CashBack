"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Skeleton } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";

export default function AccountPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    api.me().then((user) => { if (active) setEmail(user.email); }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else setError("Không thể tải thông tin tài khoản. Vui lòng thử lại.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  async function logout() {
    if (lock.current) return;
    lock.current = true;
    setLoggingOut(true);
    setError("");
    try { await api.logout(); router.replace("/login"); }
    catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
      else setError("Không thể đăng xuất. Vui lòng thử lại.");
    } finally { lock.current = false; setLoggingOut(false); }
  }

  return <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 md:px-8 md:py-16">
    <header><h1 className="text-h2 font-bold text-heading">Tài khoản</h1><p className="text-body">Thông tin đăng nhập của bạn.</p></header>
    <section className="grid max-w-2xl gap-5 rounded-lg border border-border bg-surface p-6">
      <h2 className="text-h3 font-bold text-heading">Thông tin đăng nhập</h2>
      {error && <Alert>{error}</Alert>}
      {loading ? <p role="status">Đang tải… <Skeleton width={180} /></p> : email && <p>Email <strong className="ml-2 text-heading">{email}</strong></p>}
      <div><Button type="button" variant="secondary" loading={loggingOut} onClick={logout}>{loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}</Button></div>
    </section>
  </main>;
}

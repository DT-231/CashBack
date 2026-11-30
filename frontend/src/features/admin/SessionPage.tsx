"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, StatusBadge, type BadgeTone } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { ShopeeSessionStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

const statusTones: Record<string, BadgeTone> = { healthy: "success", degraded: "warning", expired: "error", blocked: "error" };
const statusLabels: Record<string, string> = { unknown: "Chưa rõ", healthy: "Hoạt động tốt", degraded: "Có vấn đề", expired: "Hết hạn", blocked: "Bị chặn" };

export default function SessionPage() {
  const router = useRouter();
  const [status, setStatus] = useState<ShopeeSessionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [cookie, setCookie] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const lock = useRef(false);

  function handleError(cause: unknown, fallback: string) {
    if (cause instanceof ApiError && cause.isAuth) router.replace("/login");
    else if (cause instanceof ApiError && cause.isMfaRequired) router.replace("/admin/mfa");
    else if (cause instanceof ApiError && cause.status === 0) setError("Không kết nối được máy chủ");
    else if (cause instanceof ApiError && cause.code === "invalid_cookie") setError("Cookie không hợp lệ (dạng a=b; c=d, tối đa 8KB)");
    else if (cause instanceof ApiError && cause.code === "not_configured") setError("Máy chủ chưa cấu hình khóa mã hóa (BANK_ENC_KEY)");
    else if (cause instanceof ApiError && cause.code === "forbidden") setError("Chỉ admin được thực hiện");
    else if (cause instanceof ApiError) setError(cookie ? cause.message.split(cookie).join("[đã ẩn]") : cause.message);
    else setError(fallback);
  }

  async function reload() {
    setLoading(true); setError("");
    try { setStatus(await api.adminShopeeSessionStatus()); }
    catch (cause) { handleError(cause, "Không thể tải trạng thái phiên Shopee."); }
    finally { setLoading(false); }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi mount; hàm đóng trên setter/router ổn định
  useEffect(() => { void reload(); return () => { setCookie(""); }; }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cookie.trim() || lock.current) return;
    lock.current = true; setSaving(true); setError(""); setNotice("");
    try {
      await api.adminSetShopeeCookie(cookie);
      setCookie("");
      await reload();
      setNotice("Đã lưu cookie (không hiển thị lại)");
    } catch (cause) {
      setCookie("");
      handleError(cause, "Không thể lưu cookie.");
    } finally { lock.current = false; setSaving(false); }
  }

  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid content-start gap-4"><header><h1 className="m-0 text-h2 font-bold text-heading">Cookie Shopee</h1><p className="m-0 text-body text-muted">Phiên Shopee dùng để đồng bộ đơn hàng.</p></header>
    {error && <Alert>{error}</Alert>}{notice && <p role="status">{notice}</p>}
    {loading && !status ? <p role="status">Đang tải trạng thái phiên…</p> : status && <section aria-label="Trạng thái phiên Shopee" className="min-w-0 rounded-lg border border-border bg-surface p-5 text-body-sm text-muted">
      <p>{status.has_cookie ? "Đã lưu cookie" : "Chưa có cookie"}</p><p>Trạng thái: <StatusBadge tone={statusTones[status.status] ?? "neutral"}>{statusLabels[status.status] ?? status.status}</StatusBadge></p>
      <p>Số lần lỗi liên tiếp: {status.failure_count}</p>
      {status.last_ok_at !== null && <p>Lần OK gần nhất: {formatDateTime(status.last_ok_at)}</p>}
      {status.updated_at !== null && <p>Cập nhật lúc: {formatDateTime(status.updated_at)}</p>}
    </section>}
    <form noValidate className="grid min-w-0 justify-items-start gap-3 rounded-lg border border-border bg-surface p-5" onSubmit={(event) => void submit(event)}>
      <label className="grid w-full gap-2 font-semibold text-heading" htmlFor="shopee-cookie">Dán cookie mới<textarea id="shopee-cookie" autoComplete="off" value={cookie} onChange={(event) => setCookie(event.target.value)} /></label>
      <Button type="submit" disabled={saving || !cookie.trim()}>{saving ? "Đang lưu…" : "Lưu cookie"}</Button>
    </form>
  </section></main>;
}

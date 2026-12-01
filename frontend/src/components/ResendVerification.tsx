"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import { Button, Toast } from "@/components/ui";

const GAP_SECONDS = 60;

/** Nút "Gửi lại email xác minh" cho người ĐÃ đăng nhập: trạng thái đang gửi, đếm ngược 60 giây, thông báo tiếng Việt.
 * Giới hạn thật (1 lần/60 giây, 5 lần/ngày) do backend giữ; đếm ngược chỉ là gợi ý và được đồng bộ theo Retry-After khi bị từ chối. */
export function ResendVerification() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const lock = useRef(false);
  const clearNote = useCallback(() => setNote(null), []);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  async function send() {
    if (lock.current || left > 0) return;
    lock.current = true; setBusy(true); setNote(null);
    try {
      await api.resendMyVerification();
      setNote({ tone: "success", text: "Đã gửi email xác minh. Hãy kiểm tra hộp thư, kể cả thư rác. Liên kết cũ không còn dùng được." });
      setLeft(GAP_SECONDS);
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) { router.replace("/login"); return; }
      if (cause instanceof ApiError && cause.status === 429) {
        const wait = cause.retryAfter ?? GAP_SECONDS;
        if (wait > GAP_SECONDS) setNote({ tone: "error", text: "Bạn đã gửi tối đa 5 email xác minh trong 24 giờ. Hãy thử lại sau." });
        else { setLeft(wait); setNote({ tone: "error", text: `Bạn gửi quá nhanh. Hãy đợi ${wait} giây rồi gửi lại.` }); }
      } else if (cause instanceof ApiError && cause.status === 0) setNote({ tone: "error", text: "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại." });
      else setNote({ tone: "error", text: "Không gửi được email xác minh. Vui lòng thử lại." });
    } finally { lock.current = false; setBusy(false); }
  }

  return <div className="grid gap-2">
    <div><Button type="button" variant="secondary" size="sm" loading={busy} disabled={left > 0} onClick={send}>{busy ? "Đang gửi…" : left > 0 ? `Gửi lại sau ${left} giây` : "Gửi lại email xác minh"}</Button></div>
    {note && <Toast tone={note.tone} ms={10000} onClose={clearNote}>{note.text}</Toast>}   {/* nổi lên trên trang: KHÔNG đẩy nội dung phía dưới xuống (QA-027) */}
  </div>;
}

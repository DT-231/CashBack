"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api-client";
import { Button } from "@/components/ui";

const GAP_SECONDS = 60;
const HINT = "Chưa thấy thư? Hãy kiểm tra cả hộp thư rác.";
const SUCCESS = "Đã gửi email xác minh. Hãy kiểm tra hộp thư, kể cả thư rác. Liên kết cũ không còn dùng được.";
const DAILY = "Bạn đã gửi tối đa 5 email xác minh trong 24 giờ. Hãy thử lại sau.";
const NETWORK = "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.";
const OTHER = "Không gửi được email xác minh. Vui lòng thử lại.";
const quick = (wait: number) => `Bạn gửi quá nhanh. Hãy đợi ${wait} giây rồi gửi lại.`;
const RESERVE = [HINT, SUCCESS, DAILY, quick(GAP_SECONDS), NETWORK, OTHER];   // ô thông báo luôn cao bằng câu DÀI NHẤT: kết quả hiện ra không đẩy gì (QA-027)

/** Nút "Gửi lại email xác minh" cho người ĐÃ đăng nhập: trạng thái đang gửi, đếm ngược 60 giây, thông báo tiếng Việt.
 * Giới hạn thật (1 lần/60 giây, 5 lần/ngày) do backend giữ; đếm ngược chỉ là gợi ý và được đồng bộ theo Retry-After khi bị từ chối. */
export function ResendVerification() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const lock = useRef(false);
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
      setNote({ tone: "success", text: SUCCESS });
      setLeft(GAP_SECONDS);
    } catch (cause) {
      if (cause instanceof ApiError && cause.isAuth) { router.replace("/login"); return; }
      if (cause instanceof ApiError && cause.status === 429) {
        const wait = cause.retryAfter ?? GAP_SECONDS;
        if (wait > GAP_SECONDS) setNote({ tone: "error", text: DAILY });
        else { setLeft(wait); setNote({ tone: "error", text: quick(wait) }); }
      } else if (cause instanceof ApiError && cause.status === 0) setNote({ tone: "error", text: NETWORK });
      else setNote({ tone: "error", text: OTHER });
    } finally { lock.current = false; setBusy(false); }
  }

  return <div className="grid gap-2">
    <div><Button type="button" variant="secondary" size="sm" loading={busy} disabled={left > 0} onClick={send}>{busy ? "Đang gửi…" : left > 0 ? `Gửi lại sau ${left} giây` : "Gửi lại email xác minh"}</Button></div>
    {/* Vùng trạng thái cố định (role=status, không cướp focus): hiện liên tục, không tự biến mất; các câu còn lại xếp chồng vô hình để giữ chiều cao. */}
    <p role="status" className={`m-0 grid text-body-sm ${note?.tone === "error" ? "font-medium text-error-text" : note ? "font-medium text-success-text" : ""}`}>{RESERVE.map((m) => <span key={m} aria-hidden="true" className="invisible col-start-1 row-start-1">{m}</span>)}<span className="col-start-1 row-start-1">{note?.text ?? HINT}</span></p>
  </div>;
}

"use client";
import { useRef, useState, type FormEvent } from "react";
import { Alert, Button, TextField } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import { emailProblem, focusFirstProblem } from "@/lib/form";
import { AuthLayout } from "./AuthLayout";

const SENT = "Nếu email này đã đăng ký, chúng tôi đã gửi liên kết đặt lại mật khẩu. Liên kết có hiệu lực 1 giờ.";
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false); const busyRef = useRef(false); const [message, setMessage] = useState(""); const [emailErr, setEmailErr] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (busyRef.current) return; const value = email.trim(); const problem = emailProblem(value); setEmailErr(problem); if (focusFirstProblem([["forgot-email", problem]])) return; busyRef.current = true; setBusy(true); setMessage("");
    try { await api.forgotPassword(value); setMessage(SENT); }
    catch (error) { setMessage(error instanceof ApiError && error.status === 0 ? "Không kết nối được máy chủ" : error instanceof ApiError && (error.status === 429 || error.code === "rate_limited") ? "Bạn thao tác quá nhanh, vui lòng thử lại sau" : SENT); }
    finally { busyRef.current = false; setBusy(false); }
  }
  return <AuthLayout><h1 className="text-h2 text-heading">Quên mật khẩu</h1><form noValidate onSubmit={submit} className="mt-6 grid gap-5"><TextField label="Email" id="forgot-email" type="email" autoComplete="email" value={email} error={emailErr || undefined} onChange={(e) => { setEmail(e.target.value); setEmailErr(""); }} required />{message && (message === SENT ? <p role="status">{message}</p> : <Alert>{message}</Alert>)}<Button type="submit" block loading={busy}>{busy ? "Đang gửi…" : "Gửi liên kết"}</Button></form><a href="/login" className="inline-flex min-h-11 items-center">Quay lại đăng nhập</a></AuthLayout>;
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { ApiError, api } from "@/lib/api-client";
import type { MfaStatus } from "@/lib/types";

function message(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.isAuth) return "__auth__";
    if (cause.isMfaRequired) return "__mfa__";
    if (cause.status === 0) return "Không kết nối được máy chủ";
    if (cause.code === "mfa_invalid") return "Mã không đúng hoặc đã dùng";
    if (cause.code === "rate_limited") return "Bạn thử quá nhiều lần, vui lòng đợi";
    if (cause.code === "mfa_state") return "Trạng thái TOTP không hợp lệ, vui lòng tải lại";
    return cause.message;
  }
  return "Không thể hoàn tất yêu cầu. Vui lòng thử lại.";
}

export default function MfaPage() {
  const router = useRouter();
  const [status, setStatus] = useState<MfaStatus | null>(null);
  const [setup, setSetup] = useState<{ secret: string; otpauth_uri: string } | null>(null);
  const [codes, setCodes] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const busyLock = useRef(false);
  const [error, setError] = useState("");

  function handleError(cause: unknown) {
    const text = message(cause);
    if (text === "__auth__") router.replace("/login");
    else if (text === "__mfa__") router.replace("/admin/mfa");
    else setError(text);
  }
  useEffect(() => {
    let active = true;
    api.mfaStatus().then((value) => { if (active) { setStatus(value); if (value.enabled && value.verified) router.replace("/admin/withdrawals"); } })
      .catch((cause: unknown) => { if (active) handleError(cause); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; setSetup(null); setCodes([]); setCode(""); setRecoveryCode(""); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handleError chỉ dùng setter và router ổn định
  }, [router]);

  async function startSetup() {
    if (busyLock.current) return;
    busyLock.current = true; setBusy(true); setError("");
    try { setSetup(await api.mfaSetup()); }
    catch (cause) { handleError(cause); }
    finally { busyLock.current = false; setBusy(false); }
  }
  const CODE_PROBLEM = "Mã xác minh gồm đúng 6 chữ số.";
  function codeProblem(): boolean { if (/^\d{6}$/.test(code.replace(/\s/g, ""))) return false; setError(CODE_PROBLEM); setTimeout(() => document.getElementById("mfa-code")?.focus(), 0); return true; }
  async function enable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyLock.current || codeProblem()) return;
    busyLock.current = true; setBusy(true); setError("");
    try { const result = await api.mfaEnable(code.replace(/\s/g, "")); setCodes(result.recovery_codes); setSaved(false); setStatus({ enabled: true, pending: false, verified: false }); setSetup(null); }
    catch (cause) { handleError(cause); }
    finally { setCode(""); busyLock.current = false; setBusy(false); }
  }
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyLock.current) return;
    if (recovery) { if (!recoveryCode.trim()) { setError("Hãy nhập mã khôi phục."); setTimeout(() => document.getElementById("mfa-code")?.focus(), 0); return; } }
    else if (codeProblem()) return;
    busyLock.current = true; setBusy(true); setError("");
    try {
      await api.mfaVerify(recovery ? { recovery_code: recoveryCode } : { code: code.replace(/\s/g, "") });
      setCode(""); setRecoveryCode(""); setSetup(null); setCodes([]);
      router.replace("/admin/withdrawals");
    } catch (cause) { handleError(cause); }
    finally { setCode(""); setRecoveryCode(""); busyLock.current = false; setBusy(false); }
  }

  if (loading) return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><p role="status">Đang tải trạng thái đăng nhập hai lớp…</p></main>;
  if (!status) return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4">{error && <Alert>{error}</Alert>}</main>;
  return <main className="mx-auto my-8 grid w-[min(100%-2rem,1100px)] gap-5 max-sm:my-4"><section className="grid content-start gap-4"><h1>Đăng nhập hai lớp</h1>
    {status.verified ? <><p>Phiên này đã xác minh</p><Link className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-bold text-on-primary no-underline hover:bg-primary-text" href="/admin/withdrawals">Tới danh sách rút tiền</Link></> : <>
      {!status.enabled && <>
        {!setup ? <Button type="button" disabled={busy} onClick={startSetup}>{status.pending ? "Thiết lập lại" : "Thiết lập"}</Button> : <>
          <p>Bí mật TOTP (nhập thủ công vào ứng dụng xác thực)</p><p className="break-words rounded-sm bg-background p-3 font-mono">{setup.secret}</p>
          <label className="grid gap-2 font-semibold text-heading">Địa chỉ otpauth (chỉ đọc)<textarea readOnly value={setup.otpauth_uri} rows={3} /></label>
          <Button type="button" className="secondary" onClick={() => { setSetup(null); setCode(""); }}>Đóng thiết lập</Button>
          <form noValidate onSubmit={enable}>
            <label className="grid gap-2 font-semibold text-heading">Mã xác minh<input id="mfa-code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} aria-invalid={error ? true : undefined} value={code} onChange={(event) => setCode(event.target.value)} required /></label>
            {error && <Alert>{error}</Alert>}
            <Button type="submit" disabled={busy || !code}>{busy ? "Đang bật…" : "Bật"}</Button>
          </form>
        </>}
      </>}
      {codes.length > 0 && <section className="mt-5 rounded-sm border border-border bg-background p-4 [&_li]:my-2 [&_li]:font-mono"><h2>Mã khôi phục</h2><p>Hãy lưu ở nơi an toàn ngoài máy này; sẽ không hiện lại.</p><ul>{codes.map((item, index) => <li key={index}>{item}</li>)}</ul>
        <label className="flex min-h-11 items-center gap-2.5 [&_input]:min-h-6 [&_input]:w-6"><input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} /> Tôi đã lưu các mã này</label>
        <Button type="button" disabled={!saved} onClick={() => setCodes([])}>Tiếp tục</Button>
      </section>}
      {status.enabled && codes.length === 0 && <form noValidate onSubmit={verify}>
        {recovery ? <label className="grid gap-2 font-semibold text-heading">Mã khôi phục<input id="mfa-code" autoComplete="off" aria-invalid={error ? true : undefined} value={recoveryCode} onChange={(event) => setRecoveryCode(event.target.value)} required /></label>
          : <label className="grid gap-2 font-semibold text-heading">Mã xác minh<input id="mfa-code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} aria-invalid={error ? true : undefined} value={code} onChange={(event) => setCode(event.target.value)} required /></label>}
        <Button type="button" className="secondary" onClick={() => { setRecovery((current) => !current); setCode(""); setRecoveryCode(""); setError(""); }}>{recovery ? "Dùng mã xác minh" : "Dùng mã khôi phục"}</Button>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={busy || (recovery ? !recoveryCode : !code)}>{busy ? "Đang xác minh…" : "Xác minh phiên"}</Button>
      </form>}
      {!status.enabled && !setup && error && <Alert>{error}</Alert>}
    </>}
  </section></main>;
}

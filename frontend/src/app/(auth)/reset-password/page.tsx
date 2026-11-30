import { Suspense } from "react";
import ResetPasswordPage from "@/features/auth/ResetPasswordPage";

export const metadata = { title: "Đặt lại mật khẩu · CashBack" };
export default function Page() { return <Suspense fallback={<main className="mx-auto my-8 grid w-[min(100%-2rem,760px)] gap-5 max-sm:my-4"><p role="status">Đang tải…</p></main>}><ResetPasswordPage /></Suspense>; }

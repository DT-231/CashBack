import { Suspense } from "react";
import VerifyEmailPage from "@/features/auth/VerifyEmailPage";

export const metadata = { title: "Xác minh email · CashBack" };
export default function Page() { return <Suspense fallback={<main className="mx-auto my-8 grid w-[min(100%-2rem,760px)] gap-5 max-sm:my-4"><p role="status">Đang tải…</p></main>}><VerifyEmailPage /></Suspense>; }

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { title: "Chính sách quyền riêng tư · CashBack" };
export default function PrivacyPage() {
  return <><header className="flex min-h-16 items-center bg-surface px-6"><Link href="/" aria-label="CashBack, trang chủ"><Logo /></Link></header>
    <main className="mx-auto my-12 grid w-[min(100%-2rem,760px)] gap-4"><p role="status" className="rounded-md border border-warning-icon bg-warning-bg px-4 py-3 text-warning-text">Bản nháp, chưa có hiệu lực pháp lý. Nội dung chính thức đang chờ PO duyệt.</p>
      <h1>Chính sách quyền riêng tư</h1><p>Nội dung sẽ được bổ sung sau khi được duyệt. Trong lúc chờ, vui lòng xem trang hỗ trợ nếu có câu hỏi.</p><Link href="/support" className="font-semibold">Đến trang hỗ trợ</Link></main><SiteFooter /></>;
}

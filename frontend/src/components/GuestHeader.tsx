import Link from "next/link";
import { Logo } from "@/components/Logo";

/** Header khách của trang chủ `/` (khi chưa đăng nhập). Cùng cao 64px với MemberHeader để đổi qua lại không đẩy layout. */
export function GuestHeader() {
  return <header className="flex min-h-16 items-center bg-surface px-4 lg:px-5"><div className="mx-auto flex w-full max-w-6xl items-center gap-6 lg:gap-8"><Link href="/" aria-label="CashBack - Trang chủ" className="inline-flex min-h-11 shrink-0 items-center"><Logo /></Link>
    <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 whitespace-nowrap text-body-sm font-semibold md:flex lg:gap-5 [&_a]:text-heading [&_a]:no-underline"><Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-primary-subtle px-2 text-primary-text lg:px-4" aria-current="page">Trang chủ</Link><Link href="/#how-it-works" className="inline-flex min-h-11 items-center px-1.5 lg:px-0"><span>Cách nhận<span className="max-lg:sr-only"> hoàn tiền</span></span></Link><Link href="/#faq" className="inline-flex min-h-11 items-center px-1.5 lg:px-0"><span>Câu hỏi<span className="max-lg:sr-only"> thường gặp</span></span></Link></nav>
    <div className="ml-auto flex items-center gap-2 whitespace-nowrap text-body-sm font-bold lg:gap-3 [&_a]:no-underline"><><Link href="/login" className="hidden min-h-11 items-center rounded-full border border-border-strong px-3 text-heading lg:px-5 hover:bg-primary-subtle sm:inline-flex">Đăng nhập</Link><Link href="/register" className="inline-flex min-h-11 items-center rounded-full bg-primary px-3 !text-on-primary lg:px-5 hover:bg-primary-text">Đăng ký</Link></></div></div></header>;
}

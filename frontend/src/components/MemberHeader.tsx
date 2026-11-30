import Link from "next/link";
import { Logo } from "@/components/Logo";
import { AccountMenu } from "@/components/AccountMenu";

const NAV = [["/", "Trang chủ"], ["/links", "Link của tôi"], ["/orders", "Đơn hàng"], ["/wallet", "Ví"]] as const;

/** Header thành viên dùng chung (layout thành viên và Trang chủ khi đã đăng nhập): logo, menu bên trái, số dư + avatar sát phải. */
export function MemberHeader({ email, balance, pathname, onLogout }: { email: string; balance: number | null; pathname: string; onLogout: () => void }) {
  const here = (href: string) => (pathname === href || (href === "/wallet" && pathname === "/withdraw") ? "page" : undefined);
  return <header className="flex min-h-16 items-center gap-8 border-b border-border bg-surface px-4 md:px-6">
    <Link href="/links" aria-label="CashBack, về Link của tôi" className="mr-auto inline-flex min-h-11 items-center md:mr-0"><Logo /></Link>
    <nav aria-label="Khu vực thành viên" className="mr-auto hidden gap-1 md:flex">{NAV.map(([href, label]) => <Link key={href} href={href} aria-current={here(href)} className="inline-flex min-h-11 items-center rounded-full px-4 font-medium text-body no-underline hover:bg-primary-subtle aria-[current=page]:bg-primary-subtle aria-[current=page]:font-bold aria-[current=page]:text-primary-text">{label}</Link>)}</nav>
    <AccountMenu email={email} balance={balance} onLogout={onLogout} /></header>;
}

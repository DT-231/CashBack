import Link from "next/link";
import { Home, Link as LinkIcon, ReceiptText, User, Wallet } from "lucide-react";

const TABS = [["/", "Trang chủ", Home], ["/links", "Link", LinkIcon], ["/orders", "Đơn", ReceiptText], ["/wallet", "Ví", Wallet], ["/account", "Tài khoản", User]] as const;

/** Thanh tab dưới cùng của thành viên (mobile). */
export function MemberTabBar({ pathname }: { pathname: string }) {
  const here = (href: string) => (pathname === href || (href === "/wallet" && pathname === "/withdraw") ? "page" : undefined);
  return <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface md:hidden">{TABS.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={here(href)} className="m-1 grid min-h-12 place-items-center content-center gap-0.5 rounded-full text-caption font-semibold text-muted no-underline aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary-text"><Icon size={20} aria-hidden="true" />{label}</Link>)}</nav>;
}

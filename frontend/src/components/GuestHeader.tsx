"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { Logo } from "@/components/Logo";
import { prefersReducedMotion } from "@/components/motion";
import { scrollToSection } from "@/lib/scroll";

const SECTIONS = ["how-it-works", "faq"] as const;
const PILL = "inline-flex min-h-11 items-center rounded-full aria-[current]:bg-primary-subtle aria-[current]:text-primary-text";

/** Header khách của trang chủ `/` (khi chưa đăng nhập). Dính đầu trang; cùng cao với MemberHeader để đổi qua lại không đẩy layout.
 * Liên kết neo (#how-it-works, #faq): ở trang chủ thì cuộn mượt + cập nhật hash KHÔNG tải lại; từ trang khác thì Link chuyển trang mềm rồi HomePage cuộn (QA-023).
 * Mục đang xem được đánh dấu theo vị trí cuộn. */
export function GuestHeader() {
  const pathname = usePathname();
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const line = (document.querySelector("header")?.getBoundingClientRect().height ?? 0) + 24;
      let cur = ""; for (const id of SECTIONS) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) cur = id; }
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = SECTIONS[SECTIONS.length - 1];   // cuối trang: mục cuối có thể không cuộn tới sát header được
      setActive(cur);
    };
    const on = () => { raf ||= requestAnimationFrame(calc); };
    calc(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  function goto(event: MouseEvent, id: string) {
    if (window.location.pathname !== "/" || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    window.history.pushState(null, "", id ? `/#${id}` : "/");
    if (id) scrollToSection(id); else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
  const current = (id: string) => (pathname === "/" && active === id ? (id ? "location" : "page") : undefined);
  return <header className="sticky top-0 z-40 flex min-h-(--header-height) items-center border-b border-border bg-surface px-4 lg:px-5"><div className="mx-auto flex w-full max-w-6xl items-center gap-6 lg:gap-8"><Link href="/" aria-label="CashBack - Trang chủ" className="inline-flex min-h-11 shrink-0 items-center"><Logo /></Link>
    <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 whitespace-nowrap text-body-sm font-semibold md:flex lg:gap-5 [&_a]:text-heading [&_a]:no-underline [&_a[aria-current]]:text-primary-text"><Link href="/" onClick={(e) => goto(e, "")} aria-current={current("")} className={`${PILL} px-2 lg:px-4`}>Trang chủ</Link><Link href="/#how-it-works" onClick={(e) => goto(e, "how-it-works")} aria-current={current("how-it-works")} className={`${PILL} px-1.5 lg:px-4`}><span>Cách nhận<span className="max-lg:sr-only"> hoàn tiền</span></span></Link><Link href="/#faq" onClick={(e) => goto(e, "faq")} aria-current={current("faq")} className={`${PILL} px-1.5 lg:px-4`}><span>Câu hỏi<span className="max-lg:sr-only"> thường gặp</span></span></Link></nav>
    <div className="ml-auto flex items-center gap-2 whitespace-nowrap text-body-sm font-bold lg:gap-3 [&_a]:no-underline"><>{pathname !== "/login" && <Link href="/login" className="hidden min-h-11 items-center rounded-full border border-border-strong px-3 text-heading lg:px-5 hover:bg-primary-subtle sm:inline-flex">Đăng nhập</Link>}{pathname !== "/register" && <Link href="/register" className="inline-flex min-h-11 items-center rounded-full bg-primary px-3 !text-on-primary lg:px-5 hover:bg-primary-text">Đăng ký</Link>}</></div></div></header>;
}

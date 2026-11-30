import Link from "next/link";
import { Timer } from "lucide-react";
import { StateCard } from "@/components/ui";

export const metadata = { title: "Thao tác quá nhanh · CashBack" };
export default function RateLimitedPage() {
  return <StateCard tone="warning" icon={<Timer size={28} />} title="Bạn thao tác quá nhanh" action={<Link className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-bold text-on-primary no-underline hover:bg-primary-text" href="/">Về trang chủ</Link>}>Vui lòng đợi một lát rồi thử lại.</StateCard>;
}

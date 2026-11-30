import Link from "next/link";
import { SearchX } from "lucide-react";
import { StateCard } from "@/components/ui";

export const metadata = { title: "Không tìm thấy trang · CashBack" };
export default function NotFound() {
  return <StateCard icon={<SearchX size={28} />} title="Không tìm thấy trang" action={<Link className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-bold text-on-primary no-underline hover:bg-primary-text" href="/">Về trang chủ</Link>}>Trang bạn mở không tồn tại hoặc đã được chuyển đi.</StateCard>;
}

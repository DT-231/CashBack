import Link from "next/link";
import { LogIn } from "lucide-react";
import { StateCard } from "@/components/ui";

export const metadata = { title: "Hết phiên · CashBack" };
export default function SessionExpiredPage() {
  return <StateCard tone="info" icon={<LogIn size={28} />} title="Phiên đăng nhập đã hết hạn" action={<Link className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-bold text-on-primary no-underline hover:bg-primary-text" href="/login">Đăng nhập lại</Link>}>Vì an toàn, bạn cần đăng nhập lại để tiếp tục.</StateCard>;
}

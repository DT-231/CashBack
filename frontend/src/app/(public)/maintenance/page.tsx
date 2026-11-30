import Link from "next/link";
import { Wrench } from "lucide-react";
import { StateCard } from "@/components/ui";

export const metadata = { title: "Bảo trì · CashBack" };
export default function MaintenancePage() {
  return <StateCard tone="warning" icon={<Wrench size={28} />} title="Đang bảo trì" action={<Link className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-bold text-on-primary no-underline hover:bg-primary-text" href="/">Tải lại trang chủ</Link>}>CashBack đang được bảo trì ngắn. Số dư của bạn được giữ nguyên, vui lòng quay lại sau.</StateCard>;
}

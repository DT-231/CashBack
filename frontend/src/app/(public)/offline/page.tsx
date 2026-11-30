"use client";

import { WifiOff } from "lucide-react";
import { StateCard, Button } from "@/components/ui";

export default function OfflinePage() {
  return <StateCard icon={<WifiOff size={28} />} title="Mất kết nối mạng" action={<Button onClick={() => window.location.reload()}>Thử lại</Button>}>Hãy kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại.</StateCard>;
}

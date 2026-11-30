"use client";

import { ServerCrash } from "lucide-react";
import { StateCard, Button } from "@/components/ui";

/** S-02. Không in thông điệp lỗi gốc (có thể chứa dữ liệu nhạy cảm); chỉ mã tham chiếu nếu có. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <StateCard tone="error" icon={<ServerCrash size={28} />} title="Đã có lỗi xảy ra" action={<Button onClick={reset}>Thử lại</Button>}>Chúng tôi chưa xử lý được yêu cầu. Tiền trong ví của bạn không bị ảnh hưởng.{error.digest && <p className="mt-2 text-body-sm text-muted">Mã tham chiếu: {error.digest}</p>}</StateCard>;
}

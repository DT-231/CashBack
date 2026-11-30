"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui";

/** S-03: báo mất mạng trên mọi trang, tự ẩn khi có mạng lại. */
export function NetworkBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync(); window.addEventListener("online", sync); window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);
  return online ? null : <div className="fixed inset-x-4 top-4 z-50"><Alert tone="warning">Bạn đang offline. Dữ liệu hiển thị có thể chưa mới nhất.</Alert></div>;
}

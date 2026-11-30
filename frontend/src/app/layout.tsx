import type { ReactNode } from "react";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { NetworkBanner } from "@/components/NetworkBanner";

// next/font tải về lúc build và tự host (không gọi CDN ngoài lúc chạy, không phá CSP).
const font = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-be-vietnam-pro", display: "swap" });

export const metadata = { title: "CashBack", description: "Hoàn tiền khi mua hàng Shopee", icons: { icon: "/brand/favicon.svg" } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={font.variable}>
      <body><NetworkBanner />{children}</body>
    </html>
  );
}

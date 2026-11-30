import type { ReactNode } from "react";
import { AuthLayout } from "@/features/auth/AuthLayout";

/** Header + khung hai cột của khu đăng nhập nằm ở layout: đổi giữa đăng nhập/đăng ký/quên mật khẩu không remount (QA-022). */
export default function Layout({ children }: { children: ReactNode }) { return <AuthLayout>{children}</AuthLayout>; }

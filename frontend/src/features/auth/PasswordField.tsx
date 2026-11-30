"use client";
import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TextField } from "@/components/ui";

export function PasswordField(props: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const [visible, setVisible] = useState(false);
  return <div className="relative"><TextField {...props} type={visible ? "text" : "password"} className="w-full pr-14" /><button type="button" aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setVisible(!visible)} className="absolute right-1 bottom-1 flex min-h-11 min-w-11 items-center justify-center text-muted">{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>;
}

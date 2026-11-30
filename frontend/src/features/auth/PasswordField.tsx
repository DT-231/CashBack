"use client";
import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TextField } from "@/components/ui";

export function PasswordField(props: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const [visible, setVisible] = useState(false);
  return <TextField {...props} type={visible ? "text" : "password"} className="w-full pr-14" trailing={<button type="button" aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setVisible(!visible)} className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-muted">{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button>} />;
}

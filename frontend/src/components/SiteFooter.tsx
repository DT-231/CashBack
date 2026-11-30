import Link from "next/link";
import { Logo } from "@/components/Logo";

export function SiteFooter() {
  return <footer className="bg-secondary px-5 py-12 text-on-dark-muted"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4 [&_a]:text-on-dark-muted [&_a:hover]:text-on-dark">
    <div className="grid content-start gap-4"><Logo onDark /><p>Mua sắm và theo dõi tiền hoàn trong ví của bạn.</p></div>
    <div className="grid content-start gap-0 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center"><h2 className="m-0 text-body-md font-bold text-on-dark">Sản phẩm</h2><Link href="/">Trang chủ</Link><Link href="/#how-it-works">Cách nhận hoàn tiền</Link><Link href="/#faq">Câu hỏi thường gặp</Link><Link href="/support">Hỗ trợ</Link></div>
    <div className="grid content-start gap-0 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center"><h2 className="m-0 text-body-md font-bold text-on-dark">Tài khoản</h2><Link href="/login">Đăng nhập</Link><Link href="/register">Đăng ký</Link><Link href="/forgot-password">Quên mật khẩu</Link></div>
    <div className="grid content-start gap-0 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center"><h2 className="m-0 text-body-md font-bold text-on-dark">Pháp lý</h2><p>Điều khoản sử dụng (đang chờ duyệt)</p><p>Chính sách quyền riêng tư (đang chờ duyệt)</p></div>
  </div><p className="mx-auto mt-10 max-w-6xl border-t border-on-dark-muted pt-6 text-body-sm">CashBack không phải là Shopee hay đối tác chính thức của Shopee.</p></footer>;
}

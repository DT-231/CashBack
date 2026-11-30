import Link from "next/link";
import { Logo } from "@/components/Logo";
import { supportEmail } from "@/lib/support";

export const metadata = { title: "Hỗ trợ · CashBack" };

export default function SupportPage() {
  const email = supportEmail();
  return <main className="mx-auto my-8 grid w-[min(100%-2rem,760px)] gap-5 max-sm:my-4">
    <Link href="/" aria-label="Về trang chủ"><Logo /></Link>
    <section className="rounded-lg border border-border bg-surface p-6 max-sm:p-5"><h1>Hỗ trợ</h1>
      {email ? <p>Gửi email cho chúng tôi tại <a href={`mailto:${email}`}>{email}</a>. Chúng tôi phản hồi trong 24 giờ làm việc.</p>
        : <p role="status">Kênh hỗ trợ sẽ sớm được cập nhật. Chúng tôi phản hồi trong 24 giờ làm việc khi kênh mở.</p>}
      <h2>Thông tin cần gửi kèm</h2>
      <ul><li>Email tài khoản của bạn</li><li>4 số cuối mã đơn hàng (nếu hỏi về đơn)</li><li>Mã yêu cầu rút (nếu hỏi về rút tiền)</li></ul>
      <p>Không bao giờ gửi mật khẩu, mã xác minh hoặc số tài khoản ngân hàng đầy đủ.</p>
      <p><Link href="/#faq">Xem câu hỏi thường gặp</Link></p>
    </section>
  </main>;
}

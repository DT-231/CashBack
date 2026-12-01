import { prefersReducedMotion } from "@/components/motion";

/** Đưa phần tử vừa hiện (kết quả tạo link) vào tầm nhìn nếu đang nằm ngoài; đã thấy thì đứng yên. Mượt, trừ khi giảm chuyển động. */
export function revealInView(el: HTMLElement): void {
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
}

/** Cuộn tới mục có `id` (QA-023). Mượt, trừ khi người dùng chọn giảm chuyển động (khi đó nhảy thẳng). Khoảng chừa cho header dính do
 * `scroll-margin-top` của `section[id]` (globals.css). Sau đó đưa focus vào tiêu đề mục (bàn phím/trình đọc màn hình). Trả false nếu không có mục. */
export function scrollToSection(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  const heading = el.querySelector<HTMLElement>("h1, h2, h3") ?? el;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  return true;
}

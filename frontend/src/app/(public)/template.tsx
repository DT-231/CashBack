import type { ReactNode } from "react";

/** template (khác layout) mount lại mỗi lần đổi trang → chạy hiệu ứng vào nhẹ của nội dung; header/nav nằm ở layout nên đứng yên. Tắt bởi reduced-motion (globals.css). */
export default function Template({ children }: { children: ReactNode }) { return <div className="animate-route">{children}</div>; }

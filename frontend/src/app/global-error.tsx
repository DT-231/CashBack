"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return <html lang="vi"><body><main role="alert" style={{ padding: 32, textAlign: "center" }}><h1>Đã có lỗi xảy ra</h1><p>Vui lòng thử lại.</p><button type="button" onClick={reset}>Thử lại</button></main></body></html>;
}

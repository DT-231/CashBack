/* eslint-disable @next/next/no-img-element */
/** Logo từ Logo Spec (Figma 246:84125). Tối thiểu mark 16px; không vẽ lại. */
export function Logo({ onDark = false, markOnly = false, height = 32 }: { onDark?: boolean; markOnly?: boolean; height?: number }) {
  const src = `/brand/${markOnly ? "logo-mark" : "logo"}${onDark ? "-on-dark" : ""}.svg`;
  return <img src={src} alt="CashBack" height={height} style={{ height, width: "auto" }} />;
}

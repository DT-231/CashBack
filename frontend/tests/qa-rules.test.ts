/** Luật QA (docs/qa/QA-RULES.md, Bước 5): chặn thông báo mặc định của trình duyệt và chữ Anh lộ ra người dùng. Quét mã nguồn UI. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname, "../src");
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx$/.test(n) && !/\.test\./.test(n) ? [p] : [];
  });
}
const ui = files(SRC);

const FORM_WITHOUT_NOVALIDATE = /<form(?![^>]*\bnoValidate\b)[\s>]/;
const BROWSER_DIALOG = /(^|[^.\w])(alert|confirm|prompt)\s*\(|window\.(alert|confirm|prompt)\s*\(/;
const CUSTOM_VALIDITY = /setCustomValidity|reportValidity/;
const EN = "Submit|Loading|Please|Error|Cancel|Save|Delete|Sign in|Sign up|Log in|Login|Logout|Password|Email address|Search|Close|Confirm|Continue|Next|Back|Retry|Try again|Something went wrong|Required|Invalid|Success|Failed|Undefined|null|NaN";
const ENGLISH_TEXT = new RegExp(`>\\s*(${EN})[.!…]*\\s*<|(placeholder|aria-label|title|alt)="(${EN})[.!…]*"`);

const RULES: [RegExp, string][] = [
  [FORM_WITHOUT_NOVALIDATE, "<form> thiếu noValidate (trình duyệt sẽ hiện bong bóng tiếng Anh)"],
  [BROWSER_DIALOG, "alert/confirm/prompt của trình duyệt"],
  [CUSTOM_VALIDITY, "setCustomValidity/reportValidity"],
  [ENGLISH_TEXT, "chuỗi tiếng Anh cứng trong JSX"],
];

describe("QA: không thông báo mặc định của trình duyệt, không chữ Anh lộ ra người dùng", () => {
  it("quét mã nguồn UI", () => {
    const bad: string[] = [];
    for (const f of ui) { const text = readFileSync(f, "utf8"); for (const [re, why] of RULES) if (re.test(text)) bad.push(`${path.relative(SRC, f)}: ${why}`); }
    expect(bad).toEqual([]);
  });
  it("bộ quét bắt được vi phạm (kiểm tra chính nó)", () => {
    const samples: [RegExp, string][] = [
      [FORM_WITHOUT_NOVALIDATE, '<form onSubmit={x} className="a">'], [FORM_WITHOUT_NOVALIDATE, "<form>"],
      [BROWSER_DIALOG, "if (confirm('Xoá?')) go()"], [BROWSER_DIALOG, "window.alert(1)"], [CUSTOM_VALIDITY, "el.setCustomValidity('x')"],
      [ENGLISH_TEXT, "<button>Submit</button>"], [ENGLISH_TEXT, '<input placeholder="Search" />'], [ENGLISH_TEXT, "<p>Loading…</p>"],
    ];
    for (const [re, s] of samples) expect(re.test(s), s).toBe(true);
    for (const s of ['<form noValidate onSubmit={x}>', "row.confirm(", "<p>Đang tải…</p>"]) expect(RULES.some(([re]) => re.test(s)), s).toBe(false);
  });
});

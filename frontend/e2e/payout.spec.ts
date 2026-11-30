import { expect, test } from "@playwright/test";
import { api, asRole, expectCleanText, ADMIN, MEMBER, PAYER, PAYER2 } from "./helpers";

test.describe.configure({ mode: "serial" });

const WALLET = "/bff/api/me/wallet";
const ENTRIES = "/bff/api/me/wallet/entries?limit=100";
const WD = "/bff/api/me/withdrawals";
const ADM = "/bff/api/admin/withdrawals";

test("luồng rút tiền đầy đủ: yêu cầu → từ chối / duyệt → lỗi chuyển khoản / chi trả, số dư và lịch sử đúng sau mỗi bước", async ({ browser }) => {
  const payer = await asRole(browser, PAYER);
  const other = await asRole(browser, MEMBER);           // thành viên khác
  const noTotp = await asRole(browser, ADMIN, false);    // admin đã đăng nhập nhưng CHƯA có phiên TOTP
  const admin = await asRole(browser, ADMIN, true);      // admin đã qua TOTP

  const wallet = async () => (await api(payer, "GET", WALLET)).json as { available_vnd: number; held_vnd: number; paid_total_vnd?: number };
  const entriesOf = async (wid: number) => ((await api(payer, "GET", ENTRIES)).json as { kind: string; state: string; amount_vnd: number; withdrawal_id: number | null }[]).filter((e) => e.withdrawal_id === wid);
  const history = async () => (await api(payer, "GET", WD)).json as { id: number; status: string; amount_vnd: number; decided_reason: string | null; provider_ref: string | null }[];
  const accounts = (await api(payer, "GET", "/bff/api/me/bank-accounts")).json as { id: number; usable_now: boolean }[];
  const bank = accounts.find((a) => a.usable_now)!.id;
  const post = (amount: number, key: string, acct = bank) => api(payer, "POST", WD, { amount_vnd: amount, bank_account_id: acct }, { "idempotency-key": key });
  const uid = () => crypto.randomUUID();

  // Khởi đầu: số dư rút được 900.000 từ sổ cái seed
  expect(await wallet()).toMatchObject({ available_vnd: 900_000, held_vnd: 0 });
  expect(await history()).toEqual([]);

  // 1) Tạo yêu cầu 300.000: trừ khỏi "có thể rút", chuyển sang "đang chờ chi trả"
  const keyA = uid();
  const a = await post(300_000, keyA);
  expect(a.status).toBe(201); expect(a.json.status).toBe("requested");
  const wid = a.json.id as number;
  expect(await wallet()).toMatchObject({ available_vnd: 600_000, held_vnd: 300_000 });
  expect((await entriesOf(wid)).map((e) => [e.kind, e.state, e.amount_vnd])).toEqual([["hold", "held", 300_000]]);

  // 2) Gửi lặp cùng Idempotency-Key: trả lại đúng yêu cầu cũ, KHÔNG trừ tiền lần hai
  const again = await post(300_000, keyA);
  expect(again.status).toBe(201); expect(again.json.id).toBe(wid);
  expect(await wallet()).toMatchObject({ available_vnd: 600_000, held_vnd: 300_000 });
  expect((await history()).length).toBe(1);
  expect((await entriesOf(wid)).length).toBe(1);
  // cùng khóa khác nội dung bị từ chối; khóa mới khi còn yêu cầu mở bị từ chối; số dư vẫn nguyên
  expect((await post(250_000, keyA)).json.error.code).toBe("idempotency_conflict");
  const second = await post(100_000, uid());
  expect(second.status).toBe(409); expect(second.json.error.code).toBe("withdrawal_open_exists");
  expect(await wallet()).toMatchObject({ available_vnd: 600_000, held_vnd: 300_000 });

  // 3) Phân quyền: người khác không thấy/sửa; admin chưa TOTP bị chặn
  expect(((await api(other, "GET", WD)).json as { id: number }[]).some((w) => w.id === wid)).toBe(false);
  for (const [who, name] of [[other, "thành viên"], [noTotp, "admin chưa TOTP"]] as const) {
    for (const path of [`${ADM}/${wid}/approve`, `${ADM}/${wid}/reject`, `${ADM}/${wid}/mark-paid`, `${ADM}/${wid}/fail`]) {
      const r = await api(who, "POST", path, { reason: "thử xem", provider_ref: "X" });
      expect(r.status, `${name} ${path}`).toBe(403);
    }
    expect((await api(who, "GET", ADM)).status, `${name} xem danh sách`).toBe(403);
    expect((await api(who, "GET", `${ADM}/${wid}/payout-account`)).status, `${name} xem số tài khoản`).toBe(403);
  }
  expect((await api(noTotp, "GET", ADM)).json.error.code).toBe("mfa_required");
  expect(await wallet()).toMatchObject({ available_vnd: 600_000, held_vnd: 300_000 });   // các lần bị chặn không đổi tiền
  expect((await history())[0].status).toBe("requested");

  // 4) Admin từ chối: hoàn tiền một lần; từ chối lại không hoàn thêm
  const rej = await api(admin, "POST", `${ADM}/${wid}/reject`, { reason: "e2e từ chối" });
  expect(rej.status).toBe(200); expect(rej.json.status).toBe("rejected");
  expect(await wallet()).toMatchObject({ available_vnd: 900_000, held_vnd: 0 });
  expect((await entriesOf(wid)).map((e) => e.kind).sort()).toEqual(["hold", "refund_hold"]);
  const rej2 = await api(admin, "POST", `${ADM}/${wid}/reject`, { reason: "lần hai" });
  expect(rej2.status).toBe(409); expect(rej2.json.error.code).toBe("invalid_transition");
  expect(await wallet()).toMatchObject({ available_vnd: 900_000, held_vnd: 0 });
  expect((await history())[0]).toMatchObject({ id: wid, status: "rejected", decided_reason: "e2e từ chối" });

  // 5) Yêu cầu mới → duyệt → chuyển khoản lỗi: hoàn tiền; sau đó không chi trả được nữa
  const b = await post(200_000, uid()); expect(b.status).toBe(201);
  const widB = b.json.id as number;
  expect(await wallet()).toMatchObject({ available_vnd: 700_000, held_vnd: 200_000 });
  expect((await api(admin, "POST", `${ADM}/${widB}/approve`, {})).json.status).toBe("approved");
  expect((await api(admin, "POST", `${ADM}/${widB}/approve`, {})).status).toBe(409);
  expect(await wallet()).toMatchObject({ available_vnd: 700_000, held_vnd: 200_000 });   // duyệt chưa đổi tiền
  const fail = await api(admin, "POST", `${ADM}/${widB}/fail`, { reason: "e2e lỗi chuyển khoản" });
  expect(fail.status).toBe(200); expect(fail.json.status).toBe("failed");
  expect(await wallet()).toMatchObject({ available_vnd: 900_000, held_vnd: 0 });
  expect((await api(admin, "POST", `${ADM}/${widB}/mark-paid`, { provider_ref: "E2E-AFTER-FAIL" })).status).toBe(409);
  expect(await wallet()).toMatchObject({ available_vnd: 900_000, held_vnd: 0 });

  // 6) Yêu cầu mới → duyệt → chi trả: tiền ra khỏi ví, "Tổng đã nhận" tăng đúng một lần
  const c = await post(250_000, uid()); expect(c.status).toBe(201);
  const widC = c.json.id as number;
  await api(admin, "POST", `${ADM}/${widC}/approve`, {});
  expect((await api(admin, "GET", `${ADM}/${widC}/payout-account`)).json.account_no).toBeDefined();   // admin TOTP xem được số tài khoản (có audit)
  const paid = await api(admin, "POST", `${ADM}/${widC}/mark-paid`, { provider_ref: "E2E-REF-1" });
  expect(paid.status).toBe(200); expect(paid.json.status).toBe("paid");
  const w = await wallet();
  expect(w).toMatchObject({ available_vnd: 650_000, held_vnd: 0 }); expect(w.paid_total_vnd).toBe(250_000);
  expect((await entriesOf(widC)).map((e) => e.kind).sort()).toEqual(["hold", "payout"]);
  expect((await api(admin, "POST", `${ADM}/${widC}/mark-paid`, { provider_ref: "E2E-REF-2" })).status).toBe(409);
  expect((await wallet()).paid_total_vnd).toBe(250_000);
  // người khác không đọc được số tài khoản của yêu cầu này
  expect((await api(other, "GET", `${ADM}/${widC}/payout-account`)).status).toBe(403);

  // 7) Lịch sử đúng thứ tự và trạng thái; số tài khoản không lộ ra phía thành viên
  const h = await history();
  expect(h.map((x) => [x.id, x.status])).toEqual([[widC, "paid"], [widB, "failed"], [wid, "rejected"]]);
  expect(JSON.stringify(h)).not.toMatch(/\d{9,}/);

  // 8) Giao diện khớp: Ví và Rút tiền hiển thị đúng
  await payer.goto("/wallet", { waitUntil: "networkidle" });
  await expect(payer.getByRole("main")).toContainText("650.000");
  await payer.goto("/withdraw", { waitUntil: "networkidle" });
  for (const label of ["Đã chi trả", "Chuyển khoản lỗi", "Bị từ chối"]) await expect(payer.getByRole("main")).toContainText(label);
  await expectCleanText(payer, "lịch sử rút tiền");
  for (const p of [payer, other, noTotp, admin]) await p.context().close();
});

test("giới hạn tốc độ yêu cầu rút vẫn hoạt động (e2e đặt ngưỡng 20/giờ/người)", async ({ browser }) => {
  const p = await asRole(browser, PAYER2);
  const bank = ((await api(p, "GET", "/bff/api/me/bank-accounts")).json as { id: number }[])[0].id;
  const key = crypto.randomUUID();
  const codes: number[] = [];
  for (let i = 0; i < 22; i++) codes.push((await api(p, "POST", WD_, { amount_vnd: 100_000, bank_account_id: bank }, { "idempotency-key": key })).status);
  expect(codes.slice(0, 5).every((c) => c < 429)).toBe(true);
  expect(codes).toContain(429);
  expect(codes.indexOf(429)).toBeLessThanOrEqual(20);
  await p.context().close();
});
const WD_ = "/bff/api/me/withdrawals";

// The order rules, exercised through the real HTTP layer: every test starts its own server with data in memory.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dayOf } from "../server/orders.mjs";
import { loadConfig } from "../server/config.mjs";
import { boot, browser, PINS, placeOrder } from "./helpers.mjs";

/** Runs a test against a fresh service and always shuts it down. */
const withService = (name, fn, env) =>
  test(name, async () => {
    const service = await boot(env);
    try {
      await fn(service);
    } finally {
      await service.close();
    }
  });

// ── pages and headers ──────────────────────────────────────────────────────

withService("the menu page is served with picks switched on and strict headers", async ({ url }) => {
  const res = await browser(url).get("/");
  assert.equal(res.status, 200);
  assert.match(res.text, /"orders":true/);
  const csp = res.headers.get("content-security-policy");
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("referrer-policy"), "no-referrer");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
});

withService("files outside the public folder cannot be read", async ({ url }) => {
  const b = browser(url);
  assert.equal((await b.get("/../server/app.mjs")).status, 404);
  assert.equal((await b.get("/%2e%2e/package.json")).status, 404);
  assert.equal((await b.get("/assets/../../package.json")).status, 404);
  assert.equal((await b.get("/api/nothing-here")).status, 404);
});

// ── picks: a draft, priced by the server ───────────────────────────────────

withService("prices come from the menu, never from the phone", async ({ url }) => {
  const res = await browser(url).post("/api/drafts", {
    lines: [
      { id: "iced-latte", size: "l", qty: 2, price: 1, unit: 1, sum: 1, ar: "مجاني" },
      { id: "shake-oreo", size: "s", qty: 1 },
    ],
    total: 3,
  });
  assert.equal(res.status, 201);
  const { draft } = res.body;
  assert.equal(draft.total, 18 * 2 + 24);
  assert.deepEqual(draft.lines.map((l) => [l.id, l.unit, l.sum, l.ar]), [
    ["iced-latte", 18, 36, "آيس لاتيه"],
    ["shake-oreo", 24, 24, "ميلك شيك أوريو"],
  ]);
  assert.match(draft.code, /^\d{4}$/);
  assert.equal(draft.status, "open");
  assert.equal(draft.unpriced, false);
});

withService("an extra without a published price is passed on and flagged, not priced by guess", async ({ url }) => {
  const { body } = await browser(url).post("/api/drafts", {
    lines: [{ id: "signature-frappe", size: "l", qty: 1, extras: ["cream"] }],
  });
  assert.equal(body.draft.total, 27);
  assert.equal(body.draft.unpriced, true);
  assert.equal(body.draft.lines[0].extras[0].price, null);
});

withService("picks that the menu does not allow are refused with a reason", async ({ url }) => {
  const b = browser(url);
  const refused = async (lines) => {
    const res = await b.post("/api/drafts", { lines });
    assert.equal(res.status, 422, JSON.stringify(lines));
    return res.body.error;
  };
  assert.equal(await refused([]), "empty");
  assert.equal(await refused([{ id: "no-such-drink", size: "l", qty: 1 }]), "unknown_item");
  assert.equal(await refused([{ id: "iced-latte", size: "s", qty: 1 }]), "bad_size");
  assert.equal(await refused([{ id: "iced-latte", size: "l", qty: 0 }]), "bad_qty");
  assert.equal(await refused([{ id: "iced-latte", size: "l", qty: 21 }]), "bad_qty");
  assert.equal(await refused([{ id: "iced-latte", size: "l", qty: 1.5 }]), "bad_qty");
  assert.equal(await refused([{ id: "iced-latte", size: "l", qty: 1, extras: ["cream"] }]), "bad_extra");
  assert.equal(await refused([{ id: "smoothie-passion", size: "s", qty: 1 }]), "bad_choice");
  assert.equal(await refused([{ id: "smoothie-passion", size: "s", qty: 1, choice: "lemon" }]), "bad_choice");
  assert.equal(await refused([{ id: "iced-latte", size: "l", qty: 1, choice: "milk" }]), "bad_choice");
  assert.equal(await refused(Array.from({ length: 31 }, () => ({ id: "iced-latte", size: "l", qty: 1 }))), "too_many_lines");
  assert.equal(await refused(Array.from({ length: 4 }, () => ({ id: "iced-latte", size: "l", qty: 20 }))), "too_many_drinks");
  const ok = await b.post("/api/drafts", { lines: [{ id: "smoothie-passion", size: "s", qty: 1, choice: "orange" }] });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.draft.lines[0].choice.en, "Orange");
});

withService("a retried request with the same key gives the same code, not a second draft", async ({ url }) => {
  const b = browser(url);
  const lines = [{ id: "iced-latte", size: "l", qty: 1 }];
  const key = { "idempotency-key": "retry-key-0001" };
  const first = await b.post("/api/drafts", { lines }, key);
  const again = await b.post("/api/drafts", { lines }, key);
  assert.equal(again.body.draft.token, first.body.draft.token);
  assert.equal(again.body.draft.code, first.body.draft.code);
  const other = await b.post("/api/drafts", { lines }, { "idempotency-key": "retry-key-0002" });
  assert.notEqual(other.body.draft.token, first.body.draft.token);
});

withService("changing the picks replaces the old code", async ({ url }) => {
  const b = browser(url);
  const first = (await b.post("/api/drafts", { lines: [{ id: "iced-latte", size: "l", qty: 1 }] })).body.draft;
  const second = (await b.post("/api/drafts", { lines: [{ id: "iced-mocha", size: "l", qty: 1 }], replaces: first.token })).body.draft;
  assert.equal((await b.get(`/api/drafts/${first.token}`)).body.draft.status, "cancelled");
  assert.equal(second.status, "open");
  const till = browser(url);
  await till.signIn(PINS.cashier);
  assert.equal((await till.get(`/api/staff/drafts?code=${first.code}`)).status, first.code === second.code ? 200 : 404);
});

withService("a code that nobody confirmed expires after twenty minutes", async ({ url, minutes }) => {
  const phone = browser(url);
  const till = browser(url);
  await till.signIn(PINS.cashier);
  const { draft } = (await phone.post("/api/drafts", { lines: [{ id: "iced-latte", size: "l", qty: 1 }] })).body;
  const found = (await till.get(`/api/staff/drafts?code=${draft.code}`)).body.draft;
  minutes(21);
  assert.equal((await phone.get(`/api/drafts/${draft.token}`)).body.draft.status, "expired");
  assert.equal((await till.get(`/api/staff/drafts?code=${draft.code}`)).status, 404);
  const late = await till.post(`/api/staff/drafts/${found.id}/confirm`, {});
  assert.equal(late.status, 409);
  assert.equal(late.body.error, "draft_expired");
});

// ── staff sign-in and roles ────────────────────────────────────────────────

withService("staff screens need a PIN; the session cookie is HttpOnly and SameSite=Strict", async ({ url }) => {
  const b = browser(url);
  assert.equal((await b.get("/api/staff/orders")).status, 401);
  assert.deepEqual((await b.get("/api/staff/me")).body, { signedIn: false });
  const wrong = await b.signIn("0000");
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.error, "wrong_pin");
  const ok = await b.signIn(PINS.cashier);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.role, "cashier");
  assert.match(ok.setCookie[0], /^nq_staff=[\w-]{40,}; HttpOnly; SameSite=Strict; Path=\//);
  assert.equal((await b.get("/api/staff/me")).body.role, "cashier");
  await b.post("/api/staff/logout");
  assert.equal((await b.get("/api/staff/orders")).status, 401);
});

withService("eight wrong PINs lock sign-in from that address", async ({ url }) => {
  const b = browser(url);
  for (let i = 0; i < 8; i++) assert.equal((await b.signIn(`bad-${i}`)).status, 401);
  const locked = await b.signIn(PINS.cashier);
  assert.equal(locked.status, 429);
  assert.equal(locked.body.error, "too_many_attempts");
  assert.ok(Number(locked.headers.get("retry-after")) > 0);
});

withService("each role can do its own job and no more", async ({ url }) => {
  const { order, till } = await placeOrder(url);
  const bar = browser(url);
  await bar.signIn(PINS.barista);
  const owner = browser(url);
  await owner.signIn(PINS.owner);

  // The barista moves drinks along, but takes no codes, cancels nothing and sees no payment state.
  assert.equal((await bar.get("/api/staff/drafts?code=1234")).status, 403);
  assert.equal((await bar.post(`/api/staff/orders/${order.id}/status`, { to: "cancelled" })).status, 403);
  assert.equal((await bar.post(`/api/staff/orders/${order.id}/paid`, { paid: true })).status, 403);
  assert.equal((await bar.post("/api/staff/orders", { note: "counter" })).status, 403);
  const barBoard = (await bar.get("/api/staff/orders")).body;
  assert.equal(barBoard.active.length, 1);
  assert.equal("paid" in barBoard.active[0], false);
  assert.deepEqual(barBoard.pending, []);
  assert.equal((await bar.post(`/api/staff/orders/${order.id}/status`, { to: "preparing" })).status, 200);

  // Prices and settings are the owner's.
  for (const who of [bar, till]) {
    assert.equal((await who.get("/api/staff/menu")).status, 403);
    assert.equal((await who.post("/api/staff/menu/iced-latte", { prices: { l: 1 } })).status, 403);
    assert.equal((await who.post("/api/staff/settings", { defaultEtaMin: 1 })).status, 403);
  }
  assert.equal("paid" in (await till.get("/api/staff/orders")).body.active[0], true);
  assert.equal((await owner.get("/api/staff/menu")).status, 200);
});

// ── from code to order ─────────────────────────────────────────────────────

withService("the cashier confirms a code and the order exists exactly once", async ({ url }) => {
  const { phone, till, draft, order, confirmStatus, token } = await placeOrder(url, [{ id: "iced-latte", size: "l", qty: 2 }], { paid: true });
  assert.equal(confirmStatus, 201);
  assert.equal(order.number, 1);
  assert.equal(order.total, 36);
  assert.equal(order.status, "confirmed");
  assert.equal(order.via, "phone");
  assert.equal(order.paid, true);
  assert.match(token, /^[\w-]{32}$/);
  assert.equal((await till.get("/api/staff/orders")).body.active.length, 1);
  // The customer's phone learns the order number from the draft it was showing.
  const mine = (await phone.get(`/api/drafts/${draft.token}`)).body.draft;
  assert.deepEqual([mine.status, mine.code, mine.order.number, mine.order.trackToken], ["confirmed", null, 1, token]);
});

withService("confirming the same draft twice answers 200 with the first order", async ({ url }) => {
  const phone = browser(url);
  const till = browser(url);
  await till.signIn(PINS.cashier);
  const { draft } = (await phone.post("/api/drafts", { lines: [{ id: "iced-latte", size: "l", qty: 1 }] })).body;
  const { id } = (await till.get(`/api/staff/drafts?code=${draft.code}`)).body.draft;
  const first = await till.post(`/api/staff/drafts/${id}/confirm`, {});
  const second = await till.post(`/api/staff/drafts/${id}/confirm`, {});
  assert.equal(first.status, 201);
  assert.equal(second.status, 200);
  assert.equal(second.body.already, true);
  assert.equal(second.body.order.id, first.body.order.id);
  assert.equal(second.body.trackUrl, first.body.trackUrl);
});

withService("orders are numbered from 1 each day, and a counter order is not doubled by a retry", async ({ url }) => {
  const first = await placeOrder(url);
  const second = await placeOrder(url);
  assert.deepEqual([first.order.number, second.order.number], [1, 2]);
  const key = { "idempotency-key": "counter-order-01" };
  const a = await first.till.post("/api/staff/orders", { note: "  two  cappuccinos\u0007 " }, key);
  const b = await first.till.post("/api/staff/orders", { note: "two cappuccinos" }, key);
  assert.equal(a.status, 201);
  assert.equal(b.status, 200);
  assert.equal(b.body.order.id, a.body.order.id);
  assert.equal(a.body.order.number, 3);
  assert.equal(a.body.order.via, "counter");
  assert.equal(a.body.order.note, "two  cappuccinos");
});

test("the working day ends at 4 a.m., so a late-night order belongs to the evening before", () => {
  const tz = "Asia/Jerusalem";
  assert.equal(dayOf(Date.parse("2026-12-07T21:30:00Z"), tz), "2026-12-07"); // 23:30 local
  assert.equal(dayOf(Date.parse("2026-12-07T23:30:00Z"), tz), "2026-12-07"); // 01:30 local, next calendar day
  assert.equal(dayOf(Date.parse("2026-12-08T03:00:00Z"), tz), "2026-12-08"); // 05:00 local
});

// ── the owner changes the menu ─────────────────────────────────────────────

withService("a price change applies to new picks; a confirmed order keeps its own prices", async ({ url }) => {
  const before = await placeOrder(url, [{ id: "iced-latte", size: "l", qty: 1 }]);
  const waiting = (await browser(url).post("/api/drafts", { lines: [{ id: "iced-latte", size: "l", qty: 1 }] })).body.draft;
  const owner = browser(url);
  await owner.signIn(PINS.owner);
  const item = (await owner.get("/api/staff/menu")).body.items.find((i) => i.id === "iced-latte");
  const saved = await owner.post("/api/staff/menu/iced-latte", { prices: { l: 20 }, version: item.version });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body.item.prices, [{ size: "l", price: 20, base: 18 }]);

  // already confirmed: untouched
  assert.equal((await browser(url).get(`/api/track/${before.token}`)).body.order.total, 18);
  // new picks: the new price
  assert.equal((await browser(url).post("/api/drafts", { lines: [{ id: "iced-latte", size: "l", qty: 1 }] })).body.draft.total, 20);
  // picked before, confirmed after: the cashier is shown the change, and the order is priced as the menu stands now
  const review = (await before.till.get(`/api/staff/drafts?code=${waiting.code}`)).body.draft;
  assert.equal(review.changed, true);
  assert.equal(review.total, 20);
  const confirmed = await before.till.post(`/api/staff/drafts/${review.id}/confirm`, {});
  assert.equal(confirmed.body.order.total, 20);

  // the page customers load is rendered again with the new price, and the change is in the owner's log
  const log = (await owner.get("/api/staff/menu")).body.changes[0];
  assert.equal(log.item_id, "iced-latte");
  assert.deepEqual([log.before.prices, log.after.prices], [[{ size: "l", price: 18, base: 18 }], [{ size: "l", price: 20, base: 18 }]]);
});

withService("two owner screens cannot overwrite each other, and bad prices are refused", async ({ url }) => {
  const owner = browser(url);
  await owner.signIn(PINS.owner);
  assert.equal((await owner.post("/api/staff/menu/iced-latte", { prices: { l: 19 }, version: 0 })).status, 200);
  const stale = await owner.post("/api/staff/menu/iced-latte", { prices: { l: 25 }, version: 0 });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.error, "stale_menu");
  assert.equal(stale.body.current, 1);
  for (const prices of [{ l: 0 }, { l: 501 }, { l: 19.5 }, { s: 10 }, {}, [20]]) {
    assert.equal((await owner.post("/api/staff/menu/iced-latte", { prices })).status, 422, JSON.stringify(prices));
  }
  assert.equal((await owner.post("/api/staff/menu/no-such-drink", { available: false })).status, 422);
  assert.equal((await owner.get("/api/staff/menu")).body.items.find((i) => i.id === "iced-latte").prices[0].price, 19);
  const reset = await owner.post("/api/staff/menu/iced-latte", { reset: true });
  assert.equal(reset.body.item.prices[0].price, 18);
  assert.equal(reset.body.item.changed, false);
});

withService("a drink marked unavailable cannot be picked or confirmed", async ({ url }) => {
  const phone = browser(url);
  const waiting = (await phone.post("/api/drafts", { lines: [{ id: "iced-mocha", size: "l", qty: 1 }] })).body.draft;
  const owner = browser(url);
  await owner.signIn(PINS.owner);
  await owner.post("/api/staff/menu/iced-mocha", { available: false });

  const fresh = await phone.post("/api/drafts", { lines: [{ id: "iced-mocha", size: "l", qty: 1 }] });
  assert.equal(fresh.status, 422);
  assert.equal(fresh.body.error, "unavailable");
  const review = (await owner.get(`/api/staff/drafts?code=${waiting.code}`)).body.draft;
  assert.equal(review.problem, "unavailable");
  const confirm = await owner.post(`/api/staff/drafts/${review.id}/confirm`, {});
  assert.equal(confirm.status, 422);
  assert.equal((await owner.get("/api/staff/orders")).body.active.length, 0);
});

// ── an order's life ────────────────────────────────────────────────────────

withService("an order moves confirmed → preparing → ready → handed, and nowhere it should not", async ({ url }) => {
  const { order, till } = await placeOrder(url);
  const move = (body) => till.post(`/api/staff/orders/${order.id}/status`, body);

  const skip = await move({ to: "handed" });
  assert.equal(skip.status, 409);
  assert.equal(skip.body.error, "bad_transition");
  assert.equal((await move({ to: "nonsense" })).status, 409);

  assert.equal((await move({ from: "confirmed", to: "preparing" })).body.order.status, "preparing");
  // A second screen still showing "confirmed" is told the order has moved on.
  const stale = await move({ from: "confirmed", to: "cancelled" });
  assert.equal(stale.status, 409);
  assert.deepEqual([stale.body.error, stale.body.current], ["stale", "preparing"]);
  // A repeated tap is not an error and changes nothing.
  assert.equal((await move({ to: "preparing" })).status, 200);

  assert.equal((await move({ to: "ready" })).body.order.status, "ready");
  assert.equal((await move({ to: "preparing" })).body.order.status, "preparing", "ready tapped by mistake can be taken back");
  await move({ to: "ready" });
  const handed = (await move({ to: "handed" })).body.order;
  assert.equal(handed.status, "handed");
  assert.ok(handed.handedAt);
  assert.equal((await move({ to: "preparing" })).status, 409, "a handed order is closed");
  const board = (await till.get("/api/staff/orders")).body;
  assert.deepEqual([board.active.length, board.done.length], [0, 1]);
});

withService("the customer follows the order with a secret link; an order number opens nothing", async ({ url }) => {
  const { order, token, till } = await placeOrder(url, [{ id: "iced-latte", size: "l", qty: 1 }], { paid: true });
  const anyone = browser(url);
  const seen = (await anyone.get(`/api/track/${token}`)).body.order;
  assert.equal(seen.number, order.number);
  assert.equal(seen.status, "confirmed");
  assert.equal(seen.total, 18);
  assert.equal("id" in seen, false, "no internal ids in the customer's view");
  assert.ok(seen.eta.at);

  assert.equal((await anyone.get(`/api/track/${order.number}`)).status, 404);
  assert.equal((await anyone.get(`/api/track/${"x".repeat(32)}`)).status, 404);
  assert.equal((await anyone.get(`/t/${"x".repeat(32)}`)).status, 200, "the page itself says 'not found'; it holds no data");
  assert.equal((await anyone.get(`/api/staff/orders/${order.id}/qr`)).status, 401);
  const qr = await till.get(`/api/staff/orders/${order.id}/qr`);
  assert.equal(qr.headers.get("content-type"), "image/svg+xml");
  assert.match(qr.text, /^<svg/);
});

withService("the estimate moves by saved steps, never twice for one tap, never into the past", async ({ url, minutes }) => {
  const { order, till } = await placeOrder(url, undefined, { etaMinutes: 10 });
  const eta = (body, key) => till.post(`/api/staff/orders/${order.id}/eta`, body, key ? { "idempotency-key": key } : {});
  const start = Date.parse(order.eta.at);
  assert.equal(order.eta.version, 1);

  const plus = (await eta({ addMinutes: 5, version: 1 }, "eta-tap-000001")).body.order;
  assert.equal(Date.parse(plus.eta.at) - start, 5 * 60_000);
  assert.equal(plus.eta.version, 2);
  const retried = (await eta({ addMinutes: 5, version: 1 }, "eta-tap-000001")).body.order;
  assert.equal(retried.eta.at, plus.eta.at, "the same tap sent twice moves the time once");

  const stale = await eta({ addMinutes: 5, version: 1 });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.error, "stale_eta");
  assert.equal(stale.body.current.version, 2);

  for (const bad of [{}, { addMinutes: 5, remainingMinutes: 5 }, { addMinutes: 0 }, { addMinutes: 61 }, { remainingMinutes: 0 }, { remainingMinutes: 181 }, { addMinutes: 2.5 }]) {
    assert.equal((await eta(bad)).status, 422, JSON.stringify(bad));
  }
  minutes(14);
  const past = await eta({ addMinutes: -5 });
  assert.equal(past.status, 422);
  assert.equal(past.body.error, "eta_in_past");

  await till.post(`/api/staff/orders/${order.id}/status`, { to: "preparing" });
  await till.post(`/api/staff/orders/${order.id}/status`, { to: "ready" });
  const closed = await eta({ remainingMinutes: 5 });
  assert.equal(closed.status, 409);
  assert.equal(closed.body.error, "eta_closed");
});

withService("the 'ready' call is recorded with whether anyone was listening, and cannot be spammed", async ({ url, minutes }) => {
  const { order, token, till, phone } = await placeOrder(url);
  await till.post(`/api/staff/orders/${order.id}/status`, { to: "preparing" });
  const ready = (await till.post(`/api/staff/orders/${order.id}/status`, { to: "ready" })).body.order;
  assert.equal(ready.readyAlert.kind, "ready");
  assert.equal(ready.readyAlert.status, "no_listener", "no page was open, and the screen says so instead of claiming delivery");

  const soon = await till.post(`/api/staff/orders/${order.id}/alert`);
  assert.equal(soon.status, 429);
  assert.equal(soon.body.error, "too_soon");
  assert.ok(soon.body.retryAfter > 0 && soon.body.retryAfter <= 30);
  minutes(1);
  const again = await till.post(`/api/staff/orders/${order.id}/alert`);
  assert.equal(again.status, 200);
  assert.notEqual(again.body.order.readyAlert.id, ready.readyAlert.id);

  // The customer says "I saw it". That is not a hand-over.
  const tracked = (await phone.get(`/api/track/${token}`)).body.order;
  const seen = await phone.post(`/api/track/${token}/seen`, { alertId: tracked.alert.id });
  assert.equal(seen.status, 200);
  assert.ok(seen.body.order.seenReadyAt);
  assert.equal(seen.body.order.status, "ready");
  assert.equal((await phone.post(`/api/track/${token}/seen`, { alertId: 999999 })).status, 404);
  assert.equal((await phone.post(`/api/track/${token}/seen`, { alertId: "1" })).status, 422);

  const bar = browser(url);
  await bar.signIn(PINS.barista);
  assert.equal((await bar.post(`/api/staff/orders/${order.id}/alert`)).status, 403);
});

// ── requests that should never get through ────────────────────────────────

withService("a page on another site cannot act for a signed-in browser", async ({ url }) => {
  const { order, till } = await placeOrder(url);
  const forged = await till.post(`/api/staff/orders/${order.id}/status`, { to: "cancelled" }, { origin: "https://evil.example" });
  assert.equal(forged.status, 403);
  assert.equal(forged.body.error, "cross_origin");
  const crossSite = await till.post(`/api/staff/orders/${order.id}/status`, { to: "cancelled" }, { "sec-fetch-site": "cross-site" });
  assert.equal(crossSite.status, 403);
  assert.equal((await till.get("/api/staff/orders")).body.active[0].status, "confirmed");
});

withService("only small JSON bodies are read", async ({ url }) => {
  const b = browser(url);
  const form = await fetch(`${url}/api/drafts`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "lines=1" });
  assert.equal(form.status, 415);
  assert.equal((await b.post("/api/drafts", "{not json")).status, 400);
  assert.equal((await b.post("/api/drafts", "[1,2,3]")).status, 400);
  const big = await b.post("/api/drafts", { lines: [], filler: "x".repeat(17 * 1024) });
  assert.equal(big.status, 413);
});

// ── configuration ──────────────────────────────────────────────────────────

test("outside demo mode the service refuses weak, shared or demo PINs", () => {
  const real = { STAFF_PIN_CASHIER: "till-9f3k2", STAFF_PIN_BARISTA: "bar-7h2m8" };
  assert.equal(loadConfig(real).demo, false);
  assert.equal(loadConfig(real).dbFile, "data/orders.sqlite");
  assert.throws(() => loadConfig({}), /Staff PINs are not set/);
  assert.throws(() => loadConfig({ ...real, STAFF_PIN_CASHIER: "12345" }), /at least 6 characters/);
  assert.throws(() => loadConfig({ ...real, STAFF_PIN_BARISTA: real.STAFF_PIN_CASHIER }), /different PIN/);
  assert.throws(() => loadConfig({ ...real, PUBLIC_ORIGIN: "menu.example.com/path" }), /PUBLIC_ORIGIN/);
  assert.equal(loadConfig({ ...real, RENDER_EXTERNAL_URL: "https://loco.example.com/" }).publicOrigin, "https://loco.example.com");
});

withService("the health check names demo PINs only in demo mode", async ({ url }) => {
  assert.deepEqual((await browser(url).get("/api/health")).body.demoPins, PINS);
});

withService(
  "with real PINs the health check gives nothing away and the demo PINs do not work",
  async ({ url }) => {
    const b = browser(url);
    assert.deepEqual((await b.get("/api/health")).body, { ok: true, demo: false });
    assert.equal((await b.signIn("1111")).status, 401);
    assert.equal((await b.signIn("till-9f3k2")).body.role, "cashier");
    // No owner PIN was set: nobody can reach the price screen.
    assert.equal((await b.get("/api/staff/menu")).status, 403);
  },
  { DEMO: "", STAFF_PIN_CASHIER: "till-9f3k2", STAFF_PIN_BARISTA: "bar-7h2m8", DB_FILE: ":memory:" },
);

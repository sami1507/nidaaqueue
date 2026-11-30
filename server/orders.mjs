// Order rules. One source of truth: the orders table. Picks on a phone are a draft, not an order;
// an order exists only once a cashier confirms a draft (or opens one at the counter), and exactly once.
import { createHash, randomBytes, randomInt } from "node:crypto";
import { Invalid, LIMITS } from "./catalog.mjs";

export class NotFound extends Error { constructor(what) { super(`not_found: ${what}`); this.code = "not_found"; } }
export class Denied extends Error { constructor(code) { super(code); this.code = code; } }
export class Conflict extends Error { constructor(code, current) { super(code); this.code = code; this.current = current; } }
export class TooSoon extends Error { constructor(retryAfter) { super("too_soon"); this.code = "too_soon"; this.retryAfter = retryAfter; } }

export const DRAFT_TTL_MS = 20 * 60_000;
export const SESSION_TTL_MS = 12 * 3600_000;
/** Minutes. The shop's default applies when the cashier does not choose; nothing may be set in the past or beyond max. */
export const ETA = { min: 1, max: 180, quick: [5, 10, 15, 20] };
export const ALERT_GAP_MS = 30_000; // a "ready" alert cannot be sent again sooner than this

/** Where an order may go next. ready → preparing lets staff take back a "ready" tapped by mistake. */
export const NEXT = {
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["handed", "preparing"],
  handed: [],
  cancelled: [],
};
const ACTIVE = ["confirmed", "preparing"]; // the estimate runs only in these
/** What each role may do. Payment state is a cashier's note about the till; it never moves an order. */
const CAN = {
  owner: new Set(["lookup", "confirm", "direct", "paid", "cancel", "advance", "qr", "eta", "alert", "menu", "settings", "pay_view"]),
  cashier: new Set(["lookup", "confirm", "direct", "paid", "cancel", "advance", "qr", "eta", "alert", "pay_view"]),
  barista: new Set(["advance", "eta"]),
};
export const can = (role, action) => Boolean(CAN[role]?.has(action));
const need = (role, action) => { if (!can(role, action)) throw new Denied("role_not_allowed"); };

const token = () => randomBytes(24).toString("base64url"); // 192 bits: cannot be guessed, unlike an order number
const hash = (s) => createHash("sha256").update(s).digest("hex");
const iso = (ms) => (ms == null ? null : new Date(ms).toISOString());
const minutes = (v, lo, hi, code) => { if (!Number.isInteger(v) || v < lo || v > hi) throw new Invalid(code); return v; };

/** The shop's working day: orders after midnight still count towards the evening they belong to. */
export function dayOf(ms, tz) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms - 4 * 3600_000));
}

export function createOrders({ store, catalog, now = () => Date.now(), publish = () => 0 }) {
  const { st, tx } = store;
  const shopOf = (id) => { const s = st.shopGet.get(id); if (!s) throw new NotFound("shop"); return s; };

  // ── the owner's changes to the menu ──
  const ovCache = new Map(); // shop → Map(item → { prices, available, version })
  function overrides(shopId) {
    if (!ovCache.has(shopId)) {
      ovCache.set(shopId, new Map(st.overridesAll.all(shopId).map((r) => [r.item_id, { prices: r.prices ? JSON.parse(r.prices) : null, available: r.available == null ? null : Boolean(r.available), version: r.version }])));
    }
    return ovCache.get(shopId);
  }
  const priced = (shopId, raw) => catalog.price(raw, overrides(shopId));

  // ── what each audience gets to see ──
  const etaView = (o) => (o.eta_at == null ? null : { at: iso(o.eta_at), version: o.eta_version, active: ACTIVE.includes(o.status) });
  const alertView = (a) => (a ? { id: a.id, kind: a.kind, at: iso(a.created_at), status: a.status, seenAt: iso(a.seen_at) } : null);
  const draftView = (d) => {
    const o = d.status === "confirmed" ? st.orderByDraft.get(d.shop_id, d.id) : null;
    return {
      token: d.token, status: d.status, code: d.status === "open" ? d.code : null,
      lines: JSON.parse(d.lines), total: d.total, unpriced: Boolean(d.unpriced), expiresAt: iso(d.expires_at),
      order: o ? { number: o.number, trackToken: o.track_token } : null,
    };
  };
  /** The customer's view: no internal ids, no payment state. `now` is the server's clock, so a phone with a wrong clock still counts right. */
  const trackView = (o) => {
    const shop = shopOf(o.shop_id);
    const a = st.alertLatest.get(o.id);
    return {
      number: o.number, status: o.status, lines: JSON.parse(o.lines), total: o.total, unpriced: Boolean(o.unpriced), note: o.note,
      createdAt: iso(o.created_at), updatedAt: iso(o.updated_at), readyAt: iso(o.ready_at), eta: etaView(o),
      alert: a ? { id: a.id, kind: a.kind, at: iso(a.created_at) } : null, seenReadyAt: iso(o.seen_ready_at), paid: Boolean(o.paid),
      now: iso(now()), shop: { name: shop.name, tz: shop.tz },
    };
  };
  const staffView = (o, role) => ({
    id: o.id, number: o.number, status: o.status, lines: JSON.parse(o.lines), total: o.total, unpriced: Boolean(o.unpriced),
    note: o.note, via: o.draft_id ? "phone" : "counter", createdAt: iso(o.created_at), updatedAt: iso(o.updated_at), readyAt: iso(o.ready_at),
    handedAt: iso(o.handed_at), eta: etaView(o), seenReadyAt: iso(o.seen_ready_at),
    readyAlert: o.status === "ready" ? alertView(st.alertLatestReady.get(o.id)) : null,
    ...(can(role, "pay_view") ? { paid: Boolean(o.paid) } : {}), // the barista's screen carries no payment data
  });
  const pendingView = (d) => ({ id: d.id, code: d.code, lines: JSON.parse(d.lines), total: d.total, unpriced: Boolean(d.unpriced), createdAt: iso(d.created_at), expiresAt: iso(d.expires_at) });
  const tell = (o) => { publish("order", { token: o.track_token, view: trackView(o) }); publish("staff", o.shop_id); };

  // ── alerts: saved with the change that caused them, sent after it, never sent stale ──
  /** Sends what is waiting. An estimate alert that is no longer true (order moved on, estimate changed again) is dropped, not sent. */
  function dispatch(alertId) {
    const a = st.alertById.get(alertId);
    if (!a || !["pending", "failed"].includes(a.status)) return a;
    const o = st.orderByRowId.get(a.order_id);
    const stale = a.kind === "eta" ? !ACTIVE.includes(o.status) || o.eta_version !== a.ref : o.status !== "ready";
    if (stale) { st.alertMark.run("stale", 0, 0, null, a.id); return st.alertById.get(a.id); }
    try {
      const listeners = publish("alert", { token: o.track_token, alert: { id: a.id, kind: a.kind, at: iso(a.created_at) }, view: trackView(o) }) || 0;
      // "sent_open_page" means the customer's page was connected and the message was written to it. It is not proof they saw it.
      st.alertMark.run(listeners > 0 ? "sent_open_page" : "no_listener", 1, listeners, now(), a.id);
    } catch {
      st.alertMark.run("failed", 1, 0, null, a.id);
    }
    return st.alertById.get(a.id);
  }
  const dispatchPending = () => st.alertsUnsent.all().map((a) => dispatch(a.id));

  // ── drafts: a customer's picks, shown to the cashier under a short code ──
  function freshCode(shopId) {
    for (let i = 0; i < 60; i++) {
      const code = String(randomInt(1000, 10000));
      if (!st.draftCodeTaken.get(shopId, code)) return code;
    }
    throw new Conflict("no_code_free");
  }
  function createDraft(shopId, { lines, lang, replaces } = {}, key = null) {
    shopOf(shopId);
    const p = priced(shopId, lines);
    const t = now();
    const dropped = [];
    let fresh = false;
    const row = tx(() => {
      if (key) {
        const seen = st.idemGet.get(shopId, "draft", key);
        if (seen) return st.draftById.get(shopId, seen.ref);
      }
      if (replaces) {
        const old = st.draftByToken.get(String(replaces));
        if (old && old.shop_id === shopId && old.status === "open") { st.draftSetStatus.run("cancelled", old.id); dropped.push(old.id); }
      }
      const res = st.draftInsert.run(shopId, token(), freshCode(shopId), JSON.stringify(p.lines), p.total, p.unpriced ? 1 : 0, lang === "en" ? "en" : "ar", t, t + DRAFT_TTL_MS);
      const id = Number(res.lastInsertRowid);
      if (key) st.idemPut.run(shopId, "draft", key, id, t);
      fresh = true;
      return st.draftById.get(shopId, id);
    });
    for (const id of dropped) publish("draft", draftView(st.draftById.get(shopId, id)));
    if (fresh || dropped.length) publish("staff", shopId);
    return draftView(row);
  }
  function expireIfDue(d) {
    if (d.status === "open" && d.expires_at <= now()) {
      st.draftSetStatus.run("expired", d.id);
      d = st.draftById.get(d.shop_id, d.id);
      publish("draft", draftView(d));
      publish("staff", d.shop_id);
    }
    return d;
  }
  function getDraft(tok) {
    const d = st.draftByToken.get(String(tok));
    if (!d) throw new NotFound("draft");
    return draftView(expireIfDue(d));
  }
  function cancelDraft(tok) {
    const d = st.draftByToken.get(String(tok));
    if (!d) throw new NotFound("draft");
    if (d.status === "open") { st.draftSetStatus.run("cancelled", d.id); publish("draft", draftView(st.draftById.get(d.shop_id, d.id))); publish("staff", d.shop_id); }
    return { ok: true };
  }
  /** What the cashier reviews: the lines priced again from the menu as it stands now. */
  function reviewDraft(d) {
    let fresh = null;
    let problem = null;
    try { fresh = priced(d.shop_id, catalog.toRaw(JSON.parse(d.lines))); } catch (e) { if (!(e instanceof Invalid)) throw e; problem = e.code; }
    return {
      id: d.id, code: d.code, lines: fresh?.lines ?? JSON.parse(d.lines), total: fresh?.total ?? d.total, unpriced: Boolean(fresh?.unpriced ?? d.unpriced),
      changed: Boolean(fresh && fresh.total !== d.total), problem, createdAt: iso(d.created_at), expiresAt: iso(d.expires_at),
      defaultEtaMin: shopOf(d.shop_id).default_eta_min,
    };
  }
  /** The cashier types the code from the customer's phone. */
  function lookupDraft(shopId, code, role) {
    need(role, "lookup");
    let d = st.draftOpenByCode.get(shopId, String(code));
    if (d) d = expireIfDue(d);
    if (!d || d.status !== "open") throw new NotFound("draft");
    return reviewDraft(d);
  }
  /** …or opens it from the "waiting for confirmation" list. */
  function openDraft(shopId, id, role) {
    need(role, "lookup");
    let d = st.draftById.get(shopId, Number(id));
    if (d) d = expireIfDue(d);
    if (!d || d.status !== "open") throw new NotFound("draft");
    return reviewDraft(d);
  }

  // ── orders ──
  function insertOrder(shop, { draftId = null, lines, total, unpriced, note = "", paid, etaMinutes }, actor) {
    const t = now();
    const day = dayOf(t, shop.tz);
    const number = st.orderNextNumber.get(shop.id, day).n;
    const eta = t + (etaMinutes ?? shop.default_eta_min) * 60_000; // an absolute time: reloading a page never restarts the count
    const res = st.orderInsert.run(shop.id, day, number, token(), draftId, JSON.stringify(lines), total, unpriced ? 1 : 0, note, paid ? 1 : 0, t, t, eta);
    const id = Number(res.lastInsertRowid);
    st.eventInsert.run(id, t, actor, "confirmed");
    st.etaInsert.run(id, 1, t, actor, "initial", null, eta);
    return st.orderById.get(shop.id, id);
  }
  const etaInput = (v) => (v === undefined || v === null ? undefined : minutes(v, ETA.min, ETA.max, "bad_eta"));
  /** Draft → order. Safe to call twice (double tap, retry): the second call returns the same order. */
  function confirmDraft(shopId, draftId, { paid = false, etaMinutes } = {}, role) {
    need(role, "confirm");
    const shop = shopOf(shopId);
    const eta = etaInput(etaMinutes);
    const out = tx(() => {
      const d = st.draftById.get(shopId, Number(draftId));
      if (!d) throw new NotFound("draft");
      const made = st.orderByDraft.get(shopId, d.id);
      if (made) return { order: made, draft: d, already: true };
      if (d.status !== "open") throw new Conflict(`draft_${d.status}`);
      if (d.expires_at <= now()) throw new Conflict("draft_expired");
      // Prices and availability as they are now. From here the order keeps its own copy: later menu changes do not touch it.
      const p = priced(shopId, catalog.toRaw(JSON.parse(d.lines)));
      const order = insertOrder(shop, { draftId: d.id, ...p, paid, etaMinutes: eta }, role);
      st.draftSetStatus.run("confirmed", d.id);
      return { order, draft: st.draftById.get(shopId, d.id), already: false };
    });
    if (!out.already) { publish("draft", draftView(out.draft)); tell(out.order); }
    return { order: staffView(out.order, role), trackToken: out.order.track_token, already: out.already };
  }
  /** An order taken at the counter, for a customer who did not use the menu on their phone. */
  function createDirect(shopId, { note = "", paid = false, etaMinutes } = {}, key, role) {
    need(role, "direct");
    const shop = shopOf(shopId);
    const eta = etaInput(etaMinutes);
    // eslint-disable-next-line no-control-regex
    const clean = String(note ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, LIMITS.note);
    const out = tx(() => {
      if (key) {
        const seen = st.idemGet.get(shopId, "order", key);
        if (seen) return { order: st.orderById.get(shopId, seen.ref), already: true };
      }
      const order = insertOrder(shop, { lines: [], total: 0, unpriced: false, note: clean, paid, etaMinutes: eta }, role);
      if (key) st.idemPut.run(shopId, "order", key, order.id, now());
      return { order, already: false };
    });
    if (!out.already) tell(out.order);
    return { order: staffView(out.order, role), trackToken: out.order.track_token, already: out.already };
  }
  function setStatus(shopId, id, { from = null, to } = {}, role) {
    need(role, to === "cancelled" ? "cancel" : "advance");
    const o = st.orderById.get(shopId, Number(id));
    if (!o) throw new NotFound("order");
    if (o.status === to) return staffView(o, role); // already there: a repeated tap changes nothing and rings nothing
    if (from && o.status !== from) throw new Conflict("stale", o.status);
    if (!NEXT[o.status]?.includes(to)) throw new Conflict("bad_transition", o.status);
    const t = now();
    let alertId = null;
    tx(() => {
      const res = st.orderSetStatus.run(to, t, to === "ready" ? t : null, to === "handed" ? t : null, shopId, o.id, o.status);
      if (res.changes !== 1) throw new Conflict("stale", st.orderById.get(shopId, o.id).status);
      st.eventInsert.run(o.id, t, role, to);
      // the state is saved first; the alert is written beside it and sent after the commit
      if (to === "ready") alertId = Number(st.alertInsert.run(o.id, "ready", st.alertCountReady.get(o.id).n + 1, t, role).lastInsertRowid);
    });
    if (alertId) dispatch(alertId);
    const after = st.orderById.get(shopId, o.id);
    tell(after);
    return staffView(after, role);
  }
  function setPaid(shopId, id, paid, role) {
    need(role, "paid");
    const o = st.orderById.get(shopId, Number(id));
    if (!o) throw new NotFound("order");
    st.orderSetPaid.run(paid ? 1 : 0, now(), shopId, o.id);
    st.eventInsert.run(o.id, now(), role, paid ? "paid" : "unpaid");
    publish("staff", shopId);
    return staffView(st.orderById.get(shopId, o.id), role);
  }

  // ── the estimated ready time ──
  /**
   * Moves the estimate: addMinutes shifts the current one (+5 / −5), remainingMinutes sets it counting from now.
   * `version` is the estimate the screen was showing: if someone else changed it meanwhile, nothing is saved and the caller is told.
   * The same Idempotency-Key never applies twice.
   */
  function setEta(shopId, id, { addMinutes, remainingMinutes, version } = {}, key, role) {
    need(role, "eta");
    const o = st.orderById.get(shopId, Number(id));
    if (!o) throw new NotFound("order");
    if (key) {
      const seen = st.idemGet.get(shopId, "eta", key);
      if (seen) return staffView(st.orderById.get(shopId, seen.ref), role);
    }
    if (!ACTIVE.includes(o.status)) throw new Conflict("eta_closed", o.status);
    if (version !== undefined && version !== null && version !== o.eta_version) throw new Conflict("stale_eta", { version: o.eta_version, at: iso(o.eta_at) });
    const t = now();
    const hasAdd = addMinutes !== undefined && addMinutes !== null;
    const hasLeft = remainingMinutes !== undefined && remainingMinutes !== null;
    if (hasAdd === hasLeft) throw new Invalid("bad_eta"); // exactly one of the two
    if (hasAdd && (!Number.isInteger(addMinutes) || addMinutes === 0 || Math.abs(addMinutes) > 60)) throw new Invalid("bad_eta");
    const target = hasAdd ? o.eta_at + addMinutes * 60_000 : t + minutes(remainingMinutes, ETA.min, ETA.max, "bad_eta") * 60_000;
    if (target <= t) throw new Invalid("eta_in_past");
    if (target > t + ETA.max * 60_000) throw new Invalid("eta_too_far");
    const kind = hasAdd ? (addMinutes > 0 ? "extend" : "shorten") : "reset";
    let alertId = null;
    tx(() => {
      const res = st.orderSetEta.run(target, t, shopId, o.id, o.eta_version);
      if (res.changes !== 1) { const cur = st.orderById.get(shopId, o.id); throw new Conflict("stale_eta", { version: cur.eta_version, at: iso(cur.eta_at) }); }
      st.etaInsert.run(o.id, o.eta_version + 1, t, role, kind, o.eta_at, target);
      st.eventInsert.run(o.id, t, role, `eta:${kind}`);
      alertId = Number(st.alertInsert.run(o.id, "eta", o.eta_version + 1, t, role).lastInsertRowid); // one alert per saved change
      if (key) st.idemPut.run(shopId, "eta", key, o.id, t);
    });
    dispatch(alertId);
    const after = st.orderById.get(shopId, o.id);
    tell(after);
    return staffView(after, role);
  }
  /** Sends the "ready" alert again, for a customer who has not come. Not sooner than every 30 seconds. */
  function resendReady(shopId, id, role) {
    need(role, "alert");
    const o = st.orderById.get(shopId, Number(id));
    if (!o) throw new NotFound("order");
    if (o.status !== "ready") throw new Conflict("not_ready", o.status);
    const last = st.alertLatestReady.get(o.id);
    const t = now();
    if (last && t - last.created_at < ALERT_GAP_MS) throw new TooSoon(Math.ceil((ALERT_GAP_MS - (t - last.created_at)) / 1000));
    const alertId = Number(st.alertInsert.run(o.id, "ready", st.alertCountReady.get(o.id).n + 1, t, role).lastInsertRowid);
    st.eventInsert.run(o.id, t, role, "alert:ready");
    dispatch(alertId);
    publish("staff", shopId);
    return staffView(st.orderById.get(shopId, o.id), role);
  }
  /** The customer says they saw the alert. This is not a hand-over: only staff close an order. */
  function markSeen(tok, alertId) {
    const o = st.orderByToken.get(String(tok));
    if (!o) throw new NotFound("order");
    const t = now();
    const res = st.alertSeen.run(t, Number(alertId), o.id);
    if (res.changes !== 1) throw new NotFound("alert");
    st.orderSetSeen.run(t, o.id);
    publish("staff", o.shop_id);
    return trackView(st.orderByRowId.get(o.id));
  }

  // ── boards ──
  function board(shopId, role) {
    const shop = shopOf(shopId);
    const t = now();
    return {
      now: iso(t), role, tz: shop.tz, defaultEtaMin: shop.default_eta_min, etaQuick: ETA.quick,
      pending: can(role, "lookup") ? st.draftsOpen.all(shopId, t).map(pendingView) : [],
      active: st.ordersActive.all(shopId).map((o) => staffView(o, role)),
      done: st.ordersDone.all(shopId, 30).map((o) => staffView(o, role)),
    };
  }
  /** Finds orders by their number, today's first. */
  function search(shopId, number, role) {
    if (!Number.isInteger(number) || number < 1) throw new Invalid("bad_number");
    return st.ordersSearch.all(shopId, number).map((o) => ({ ...staffView(o, role), day: o.day }));
  }
  function track(tok) {
    const o = st.orderByToken.get(String(tok));
    if (!o) throw new NotFound("order");
    return trackView(o);
  }
  function trackTokenFor(shopId, id, role) {
    need(role, "qr");
    const o = st.orderById.get(shopId, Number(id));
    if (!o) throw new NotFound("order");
    return o.track_token;
  }
  const orderRow = (shopId, id) => { const o = st.orderById.get(shopId, Number(id)); if (!o) throw new NotFound("order"); return o; };
  const history = (shopId, id) => st.eventsOf.all(orderRow(shopId, id).id);
  const etaHistory = (shopId, id) => st.etaOf.all(orderRow(shopId, id).id).map((r) => ({ ...r, at: iso(r.at), from_at: iso(r.from_at), to_at: iso(r.to_at) }));
  const alertsOf = (shopId, id) => st.alertsOf.all(orderRow(shopId, id).id);

  // ── the shop's settings and menu, for the owner ──
  function settings(shopId, role) { need(role, "settings"); const s = shopOf(shopId); return { defaultEtaMin: s.default_eta_min, quick: ETA.quick }; }
  function setSettings(shopId, { defaultEtaMin } = {}, role) {
    need(role, "settings");
    shopOf(shopId);
    st.shopSetEta.run(minutes(defaultEtaMin, ETA.min, 60, "bad_eta"), shopId);
    publish("staff", shopId);
    return settings(shopId, role);
  }
  function menu(shopId, role) { need(role, "menu"); shopOf(shopId); return { items: catalog.list(overrides(shopId)) }; }
  /**
   * Saves a price or availability change. It applies to new picks and confirmations from now on; orders already confirmed keep their own prices.
   * `version` is what the owner's screen showed for this drink; a change made elsewhere in the meantime is not overwritten.
   */
  function setMenuItem(shopId, itemId, { prices, available, version, reset } = {}, role) {
    need(role, "menu");
    shopOf(shopId);
    const change = catalog.checkChange(itemId, { prices, available });
    const cur = st.overrideGet.get(shopId, itemId);
    if (version !== undefined && version !== null && version !== (cur?.version ?? 0)) throw new Conflict("stale_menu", cur?.version ?? 0);
    const before = catalog.list(overrides(shopId)).find((i) => i.id === itemId);
    const t = now();
    tx(() => {
      if (reset) st.overrideDrop.run(shopId, itemId);
      else {
        const next = { prices: change.prices ?? (cur?.prices ? JSON.parse(cur.prices) : null), available: change.available ?? (cur?.available == null ? null : Boolean(cur.available)) };
        st.overridePut.run(shopId, itemId, next.prices ? JSON.stringify(next.prices) : null, next.available == null ? null : next.available ? 1 : 0, t, role);
      }
      ovCache.delete(shopId);
      const after = catalog.list(overrides(shopId)).find((i) => i.id === itemId);
      st.menuChangeInsert.run(shopId, itemId, t, role, JSON.stringify({ prices: before.prices, available: before.available }), JSON.stringify({ prices: after.prices, available: after.available }));
    });
    ovCache.delete(shopId);
    publish("menu", shopId);
    return catalog.list(overrides(shopId)).find((i) => i.id === itemId);
  }
  const menuChanges = (shopId, role, limit = 20) => { need(role, "menu"); return st.menuChanges.all(shopId, limit).map((r) => ({ ...r, at: iso(r.at), before: JSON.parse(r.before), after: JSON.parse(r.after) })); };

  // ── staff sessions (the secret itself is never stored, only its hash) ──
  function openSession(shopId, role) {
    shopOf(shopId);
    const sid = randomBytes(32).toString("base64url");
    const t = now();
    st.sessionPut.run(hash(sid), shopId, role, t, t + SESSION_TTL_MS);
    return sid;
  }
  const session = (sid) => (sid ? st.sessionGet.get(hash(sid), now()) ?? null : null);
  const closeSession = (sid) => { if (sid) st.sessionDrop.run(hash(sid)); };

  /** Housekeeping: run every half minute. */
  function sweep() {
    const t = now();
    for (const d of st.draftsDue.all(t)) expireIfDue(d);
    dispatchPending();
    st.sessionSweep.run(t);
    st.idemSweep.run(t - 24 * 3600_000);
  }

  return {
    createDraft, getDraft, cancelDraft, lookupDraft, openDraft, confirmDraft, createDirect, setStatus, setPaid, setEta, resendReady, markSeen,
    board, search, track, trackTokenFor, history, etaHistory, alertsOf, dispatchPending,
    settings, setSettings, menu, setMenuItem, menuChanges, overrides,
    openSession, session, closeSession, sweep, sessionHash: hash,
  };
}

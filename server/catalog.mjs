// The server's own copy of the menu: the only place prices come from when an order is priced.
// It reads the same data file the page is built from, so the two cannot drift apart.
import { allItems, SIZES, EXTRAS, CHOICES } from "../src/menu.mjs";

export class Invalid extends Error {
  constructor(code, detail = "") {
    super(detail ? `${code}: ${detail}` : code);
    this.code = code;
  }
}

export const LIMITS = { lines: 30, qty: 20, totalQty: 60, note: 80, price: 500 };

export function buildCatalog(items = allItems()) {
  const byId = new Map(items.map((it) => [it.id, {
    id: it.id, ar: it.ar, en: it.en, cat: it.cat ? { id: it.cat.id, ar: it.cat.ar, en: it.cat.en } : null,
    prices: new Map(it.prices.map((p) => [p.size ?? null, p.price])),
    extras: it.extras ?? [],
    choice: it.choice ?? null,
    available: it.available !== false,
  }]));

  /** A drink as it stands for one shop: the menu file, with the owner's saved changes on top. */
  function effective(it, ov) {
    const o = ov?.get(it.id);
    if (!o) return it;
    return { ...it, prices: o.prices ? new Map([...it.prices].map(([size, p]) => [size, o.prices[size ?? "_"] ?? p])) : it.prices, available: o.available ?? it.available };
  }
  /** Every drink for the owner's screen, with what the menu file says beside what is in force. */
  const list = (ov) => [...byId.values()].map((base) => {
    const it = effective(base, ov);
    const o = ov?.get(base.id);
    return {
      id: base.id, ar: base.ar, en: base.en, cat: base.cat,
      prices: [...it.prices].map(([size, price]) => ({ size, price, base: base.prices.get(size) })),
      available: it.available, baseAvailable: base.available, version: o?.version ?? 0, changed: Boolean(o),
    };
  });
  /** Checks an owner's change. Sizes cannot be added or removed here; only their prices and the availability change. */
  function checkChange(id, { prices, available }) {
    const it = byId.get(id);
    if (!it) throw new Invalid("unknown_item", String(id).slice(0, 40));
    const out = { prices: null, available: null };
    if (prices !== undefined && prices !== null) {
      if (typeof prices !== "object" || Array.isArray(prices)) throw new Invalid("bad_price", id);
      const keys = Object.keys(prices);
      const sizes = [...it.prices.keys()].map((sz) => sz ?? "_");
      if (!keys.length || !keys.every((k) => sizes.includes(k))) throw new Invalid("bad_size", id);
      for (const k of keys) if (!Number.isInteger(prices[k]) || prices[k] < 1 || prices[k] > LIMITS.price) throw new Invalid("bad_price", id);
      out.prices = Object.fromEntries(keys.map((k) => [k, prices[k]]));
    }
    if (available !== undefined && available !== null) {
      if (typeof available !== "boolean") throw new Invalid("bad_available", id);
      out.available = available;
    }
    return out;
  }

  /**
   * Turns what a phone sent ({id, size, qty, extras, choice}) into priced lines.
   * Anything else the phone sends (a price, a name) is ignored: names and prices are read from the menu.
   */
  function price(raw, ov = null) {
    if (!Array.isArray(raw) || raw.length === 0) throw new Invalid("empty");
    if (raw.length > LIMITS.lines) throw new Invalid("too_many_lines");
    let total = 0;
    let count = 0;
    let unpriced = false;
    const lines = raw.map((l, i) => {
      if (!l || typeof l !== "object") throw new Invalid("bad_line", String(i));
      const base = byId.get(l.id);
      if (!base) throw new Invalid("unknown_item", String(l.id).slice(0, 40));
      const it = effective(base, ov);
      if (!it.available) throw new Invalid("unavailable", it.id);
      const size = l.size ?? null;
      if (!it.prices.has(size)) throw new Invalid("bad_size", it.id);
      if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > LIMITS.qty) throw new Invalid("bad_qty", it.id);
      const extras = l.extras ?? [];
      if (!Array.isArray(extras) || new Set(extras).size !== extras.length || !extras.every((x) => it.extras.includes(x))) throw new Invalid("bad_extra", it.id);
      const choice = l.choice ?? null;
      if (it.choice ? !Object.hasOwn(CHOICES[it.choice].values, choice ?? "") : choice !== null) throw new Invalid("bad_choice", it.id);

      const unit = it.prices.get(size) + extras.reduce((n, x) => n + (EXTRAS[x].price ?? 0), 0);
      if (extras.some((x) => EXTRAS[x].price == null)) unpriced = true;
      total += unit * l.qty;
      count += l.qty;
      return {
        id: it.id, ar: it.ar, en: it.en, qty: l.qty, unit, sum: unit * l.qty,
        size: size && { id: size, ar: SIZES[size].ar, en: SIZES[size].en },
        choice: choice && { id: choice, labelAr: CHOICES[it.choice].ar, labelEn: CHOICES[it.choice].en, ar: CHOICES[it.choice].values[choice].ar, en: CHOICES[it.choice].values[choice].en },
        extras: extras.map((x) => ({ id: x, ar: EXTRAS[x].ar, en: EXTRAS[x].en, price: EXTRAS[x].price })),
      };
    });
    if (count > LIMITS.totalQty) throw new Invalid("too_many_drinks");
    return { lines, total, unpriced };
  }

  /** The request a stored line came from, so a draft can be priced again when the cashier opens it. */
  const toRaw = (lines) => lines.map((l) => ({ id: l.id, size: l.size?.id ?? null, qty: l.qty, extras: l.extras.map((x) => x.id), choice: l.choice?.id ?? null }));

  return { byId, price, toRaw, list, checkChange };
}

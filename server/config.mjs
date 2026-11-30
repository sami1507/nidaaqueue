// Settings come from the environment. Nothing secret lives in the code or in the browser.
import brand from "../brand/brand.mjs";

const DEMO_PINS = { cashier: "1111", barista: "2222", owner: "3333" };

export function loadConfig(env = process.env) {
  const demo = env.DEMO === "1";
  // The owner's PIN is optional: without it nobody can change prices from the screen, and the menu file stays the only source.
  const pins = { cashier: env.STAFF_PIN_CASHIER || (demo ? DEMO_PINS.cashier : ""), barista: env.STAFF_PIN_BARISTA || (demo ? DEMO_PINS.barista : ""), owner: env.STAFF_PIN_OWNER || (demo ? DEMO_PINS.owner : "") };
  if (!pins.cashier || !pins.barista) {
    throw new Error("Staff PINs are not set. Set STAFF_PIN_CASHIER and STAFF_PIN_BARISTA, or run with DEMO=1 to use the demo PINs on demo data.");
  }
  if (!demo) {
    for (const [role, pin] of Object.entries(pins)) {
      if (!pin) continue;
      if (pin.length < 6) throw new Error(`STAFF_PIN_${role.toUpperCase()} must be at least 6 characters outside demo mode.`);
      if (Object.values(DEMO_PINS).includes(pin)) throw new Error("The demo PINs cannot be used outside demo mode.");
    }
    if (new Set(Object.values(pins).filter(Boolean)).size !== Object.values(pins).filter(Boolean).length) throw new Error("Each role needs a different PIN.");
  }
  // Some hosts hand the service its public address themselves (Render: RENDER_EXTERNAL_URL). PUBLIC_ORIGIN wins when both are set.
  const publicOrigin = (env.PUBLIC_ORIGIN || env.RENDER_EXTERNAL_URL || "").replace(/\/+$/, "");
  if (publicOrigin && !/^https?:\/\/[^/]+$/.test(publicOrigin)) throw new Error("PUBLIC_ORIGIN must look like https://menu.example.com");
  return {
    demo,
    port: Number(env.PORT || 4180),
    host: env.HOST || "127.0.0.1",
    dbFile: env.DB_FILE || (demo ? ":memory:" : "data/orders.sqlite"),
    publicOrigin,
    trustProxy: env.TRUST_PROXY === "1",
    shops: [{ id: "loco", name: brand.name, tz: brand.timeZone, pins }],
    limits: { drafts: [20, 5 * 60_000], loginFails: [8, 10 * 60_000], api: [600, 60_000], streamsPerKey: 6 },
  };
}

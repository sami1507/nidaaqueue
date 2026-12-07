// A real server on a free port with its data in memory, and a small browser-like client.
import { loadConfig } from "../server/config.mjs";
import { start } from "../server/main.mjs";

/** Starts the order service in demo mode. `clock.at` is the time the order rules see; move it to let time pass. */
export async function boot(env = {}) {
  const clock = { at: Date.UTC(2026, 11, 7, 10, 0, 0) };
  const config = loadConfig({ DEMO: "1", PORT: "0", HOST: "127.0.0.1", ...env });
  const service = await start(config, { now: () => clock.at });
  return { ...service, clock, config, minutes: (n) => (clock.at += n * 60_000) };
}

/** Keeps cookies between calls, like one browser tab. */
export function browser(base) {
  let cookie = "";
  async function call(method, path, body, headers = {}) {
    const res = await fetch(base + path, {
      method,
      headers: { ...(cookie ? { cookie } : {}), ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const set = res.headers.getSetCookie();
    if (set.length) cookie = set.map((c) => c.split(";")[0]).filter((c) => !c.endsWith("=")).join("; ");
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* a page or an image */ }
    return { status: res.status, body: json, text, headers: res.headers, setCookie: set };
  }
  return {
    get: (path, headers) => call("GET", path, undefined, headers),
    post: (path, body = {}, headers) => call("POST", path, body, headers),
    del: (path, headers) => call("DELETE", path, undefined, headers),
    signIn: (pin) => call("POST", "/api/staff/login", { pin }),
  };
}

export const PINS = { cashier: "1111", barista: "2222", owner: "3333" };

/** A customer's picks shown to the cashier and confirmed: returns the order as staff see it, and its tracking token. */
export async function placeOrder(url, lines = [{ id: "iced-latte", size: "l", qty: 1 }], confirm = {}) {
  const phone = browser(url);
  const till = browser(url);
  await till.signIn(PINS.cashier);
  const { body: made } = await phone.post("/api/drafts", { lines });
  const { body: found } = await till.get(`/api/staff/drafts?code=${made.draft.code}`);
  const res = await till.post(`/api/staff/drafts/${found.draft.id}/confirm`, confirm);
  return { phone, till, draft: made.draft, order: res.body.order, token: res.body.trackUrl.split("/t/")[1], confirmStatus: res.status };
}

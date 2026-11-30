// HTTP layer: pages, the JSON API, live updates (server-sent events), staff sign-in.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createHash, timingSafeEqual } from "node:crypto";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { extname, join, normalize, sep } from "node:path";
import QRCode from "qrcode";
import { Invalid } from "./catalog.mjs";
import { NotFound, Denied, Conflict, TooSoon, SESSION_TTL_MS } from "./orders.mjs";
import { page as renderMenu } from "../src/render.mjs";

class HttpError extends Error { constructor(status, code, extra = {}) { super(code); this.status = status; this.code = code; this.extra = extra; } }

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml" };
const TOKEN = "([\\w-]{20,64})";
const sha256 = (s) => createHash("sha256").update(s).digest();
const sameSecret = (a, b) => timingSafeEqual(sha256(String(a)), sha256(String(b)));

export async function createApp({ config, orders, distDir }) {
  const https = config.publicOrigin.startsWith("https://");
  const shops = new Map(config.shops.map((s) => [s.id, s]));
  const defaultShop = config.shops[0].id;

  // ── pages ──
  // Inline scripts are allowed by hash, so the policy needs no 'unsafe-inline' for scripts.
  const inlineHashes = (html) => [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/json")[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => `'sha256-${sha256(m[1]).toString("base64")}'`);
  const csp = (html) => ["default-src 'self'", `script-src 'self' ${inlineHashes(html).join(" ")}`.trim(), "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self' data:", "connect-src 'self'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
  async function loadPage(file, patch = (s) => s) {
    const html = patch(await readFile(join(distDir, file), "utf8"));
    return { html, csp: csp(html) };
  }
  const pages = { track: await loadPage("track.html"), staff: await loadPage("staff.html") };
  // The menu is rendered here, from the menu file plus the owner's saved changes, and rendered again when they change.
  const build = JSON.parse(await readFile(join(distDir, "build.json"), "utf8"));
  let menuCache = null;
  function menuPage() {
    if (!menuCache) {
      const html = renderMenu({ head: build.menu.head, tail: build.menu.tail, marks: build.marks, photoOf: (id) => build.photos[id] ?? null, overrides: orders.overrides(defaultShop) });
      if (!html.includes('"orders":false')) throw new Error("the menu page does not carry the orders switch");
      const withOrders = html.replace('"orders":false', '"orders":true');
      menuCache = { html: withOrders, csp: csp(withOrders) };
    }
    return menuCache;
  }
  menuPage();

  const baseHeaders = {
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer", // an order's link must not leak through the Referer header
    "x-frame-options": "DENY",
    "permissions-policy": "geolocation=(), camera=(), microphone=()",
    ...(https ? { "strict-transport-security": "max-age=31536000" } : {}),
  };
  const compressed = new Map();
  function sendBody(req, res, status, type, body, headers = {}) {
    const accept = req.headers["accept-encoding"] || "";
    const enc = /woff2|webp|avif/.test(type) ? "" : accept.includes("br") ? "br" : accept.includes("gzip") ? "gzip" : "";
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
    const key = headers.etag ? `${headers.etag}:${enc}` : null;
    let out = key ? compressed.get(key) : null;
    if (!out) { out = enc === "br" ? brotliCompressSync(buf) : enc === "gzip" ? gzipSync(buf) : buf; if (key) compressed.set(key, out); }
    res.writeHead(status, { ...baseHeaders, "content-type": type, ...(enc ? { "content-encoding": enc, vary: "accept-encoding" } : {}), ...headers });
    res.end(req.method === "HEAD" ? undefined : out);
  }
  const sendPage = (req, res, page) => sendBody(req, res, 200, TYPES[".html"], page.html, { "content-security-policy": page.csp, "cache-control": "no-store" });
  const json = (res, status, body, headers = {}) => { res.writeHead(status, { ...baseHeaders, "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }); res.end(JSON.stringify(body)); };

  async function sendStatic(req, res, path) {
    const file = normalize(join(distDir, path));
    if (!file.startsWith(distDir.endsWith(sep) ? distDir : distDir + sep)) throw new HttpError(404, "not_found");
    let raw;
    try { raw = await readFile(file); } catch { throw new HttpError(404, "not_found"); }
    const ext = extname(file);
    const hashed = path.startsWith("/assets/");
    sendBody(req, res, 200, TYPES[ext] || "application/octet-stream", raw, {
      etag: `"${sha256(raw).toString("hex").slice(0, 16)}"`,
      "cache-control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
      ...(ext === ".html" ? { "content-security-policy": csp(raw.toString("utf8")) } : {}),
    });
  }

  // ── rate limits (in memory; enough for one process) ──
  const hits = new Map();
  function limit(bucket, key, [max, windowMs]) {
    const t = Date.now();
    const k = `${bucket}:${key}`;
    const list = (hits.get(k) ?? []).filter((x) => x > t - windowMs);
    if (list.length >= max) throw new HttpError(429, "too_many_requests", { retryAfter: Math.ceil((list[0] + windowMs - t) / 1000) });
    list.push(t);
    hits.set(k, list);
  }
  const fails = (key) => (hits.get(`loginfail:${key}`) ?? []).filter((x) => x > Date.now() - config.limits.loginFails[1]);
  const ipOf = (req) => (config.trustProxy && req.headers["x-forwarded-for"] ? String(req.headers["x-forwarded-for"]).split(",")[0].trim() : req.socket.remoteAddress) || "?";

  // ── request helpers ──
  async function body(req) {
    if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) throw new HttpError(415, "json_only");
    let size = 0;
    const chunks = [];
    for await (const c of req) { size += c.length; if (size > 16 * 1024) throw new HttpError(413, "too_large"); chunks.push(c); }
    if (!size) return {};
    try { const v = JSON.parse(Buffer.concat(chunks).toString("utf8")); if (v && typeof v === "object" && !Array.isArray(v)) return v; } catch { /* fall through */ }
    throw new HttpError(400, "bad_json");
  }
  /** A page on another site must not be able to make a signed-in browser act. */
  function sameOrigin(req) {
    const o = req.headers.origin;
    if (o) { let host = null; try { host = new URL(o).host; } catch { /* not a URL */ } if (host !== req.headers.host) throw new HttpError(403, "cross_origin"); }
    const site = req.headers["sec-fetch-site"];
    if (site && site !== "same-origin" && site !== "none") throw new HttpError(403, "cross_origin");
  }
  const cookie = (req, name) => { const m = new RegExp(`(?:^|;\\s*)${name}=([^;]+)`).exec(req.headers.cookie || ""); return m ? m[1] : null; };
  function staff(req) {
    const s = orders.session(cookie(req, "nq_staff"));
    if (!s) throw new HttpError(401, "sign_in");
    return s;
  }
  const idem = (req) => { const k = req.headers["idempotency-key"]; return typeof k === "string" && /^[\w-]{8,80}$/.test(k) ? k : null; };
  const originOf = (req) => config.publicOrigin || `http://${req.headers.host}`;

  // ── live updates ──
  const hub = new Map(); // channel → Set of open responses
  const write = (res, event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  function stream(req, res, channel, first, tag = null, role = null) {
    const set = hub.get(channel) ?? new Set();
    if (set.size >= config.limits.streamsPerKey * (channel.startsWith("staff:") ? 6 : 1)) throw new HttpError(429, "too_many_streams");
    res.writeHead(200, { ...baseHeaders, "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" });
    res.write("retry: 3000\n\n");
    first(res); // the state right now, so a reconnecting page catches up without asking
    res.tag = tag;
    res.role = role;
    hub.set(channel, set.add(res));
    const beat = setInterval(() => res.write(": keep-alive\n\n"), 25_000);
    req.on("close", () => { clearInterval(beat); set.delete(res); if (!set.size) hub.delete(channel); });
  }
  /** Called by the order rules after every committed change. */
  function publish(kind, payload) {
    if (kind === "draft") for (const res of hub.get(`draft:${payload.token}`) ?? []) write(res, "draft", payload);
    else if (kind === "order") for (const res of hub.get(`order:${payload.token}`) ?? []) write(res, "order", { order: payload.view });
    else if (kind === "alert") {
      // Returns how many open pages the alert was written to, so the staff screen can say whether anyone was listening.
      const set = hub.get(`order:${payload.token}`) ?? new Set();
      for (const res of set) write(res, "alert", { alert: payload.alert, order: payload.view });
      return set.size;
    } else if (kind === "staff") {
      const set = hub.get(`staff:${payload}`);
      if (set?.size) { const snaps = new Map(); for (const res of set) { if (!snaps.has(res.role)) snaps.set(res.role, orders.board(payload, res.role)); write(res, "orders", snaps.get(res.role)); } }
    } else if (kind === "menu") menuCache = null;
    return 0;
  }

  // ── routes ──
  const routes = [];
  const on = (method, pattern, handler) => routes.push({ method, re: new RegExp(`^${pattern}$`), handler });

  on("GET", "/api/health", (req, res) => json(res, 200, { ok: true, demo: config.demo, ...(config.demo ? { demoPins: config.shops[0].pins } : {}) }));

  // customer: picks → a code for the cashier
  on("POST", "/api/drafts", async (req, res) => {
    sameOrigin(req);
    limit("drafts", ipOf(req), config.limits.drafts);
    const b = await body(req);
    json(res, 201, { draft: orders.createDraft(defaultShop, b, idem(req)) });
  });
  on("GET", `/api/drafts/${TOKEN}`, (req, res, [tok]) => json(res, 200, { draft: orders.getDraft(tok) }));
  on("DELETE", `/api/drafts/${TOKEN}`, (req, res, [tok]) => { sameOrigin(req); json(res, 200, orders.cancelDraft(tok)); });
  on("GET", `/api/drafts/${TOKEN}/events`, (req, res, [tok]) => { const d = orders.getDraft(tok); stream(req, res, `draft:${tok}`, (r) => write(r, "draft", d)); });

  // customer: the order's own page. The token in the link is the permission; an order number opens nothing.
  on("GET", `/api/track/${TOKEN}`, (req, res, [tok]) => json(res, 200, { order: orders.track(tok) }));
  on("GET", `/api/track/${TOKEN}/events`, (req, res, [tok]) => { const o = orders.track(tok); stream(req, res, `order:${tok}`, (r) => write(r, "order", { order: o })); });
  on("POST", `/api/track/${TOKEN}/seen`, async (req, res, [tok]) => {
    sameOrigin(req);
    const b = await body(req);
    if (!Number.isInteger(b.alertId)) throw new HttpError(422, "bad_alert");
    json(res, 200, { order: orders.markSeen(tok, b.alertId) });
  });

  // staff
  on("POST", "/api/staff/login", async (req, res) => {
    sameOrigin(req);
    const ip = ipOf(req);
    if (fails(ip).length >= config.limits.loginFails[0]) throw new HttpError(429, "too_many_attempts", { retryAfter: 600 });
    const b = await body(req);
    const shop = shops.get(typeof b.shop === "string" ? b.shop : defaultShop);
    const pin = typeof b.pin === "string" ? b.pin : "";
    const role = shop && pin ? (["cashier", "barista", "owner"].find((r) => shop.pins[r] && sameSecret(pin, shop.pins[r])) ?? null) : null;
    if (!role) { hits.set(`loginfail:${ip}`, [...fails(ip), Date.now()]); throw new HttpError(401, "wrong_pin"); }
    const sid = orders.openSession(shop.id, role);
    json(res, 200, { role, shop: { id: shop.id, name: shop.name } }, { "set-cookie": `nq_staff=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_MS / 1000}${https ? "; Secure" : ""}` });
  });
  on("POST", "/api/staff/logout", (req, res) => {
    sameOrigin(req);
    const sid = cookie(req, "nq_staff");
    if (sid) {
      const tag = orders.sessionHash(sid);
      orders.closeSession(sid);
      for (const [ch, set] of hub) if (ch.startsWith("staff:")) for (const r of set) if (r.tag === tag) r.end();
    }
    json(res, 200, { ok: true }, { "set-cookie": `nq_staff=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${https ? "; Secure" : ""}` });
  });
  // Answers 200 either way: "am I signed in?" is a question, not an error, and it keeps the browser's console clean.
  on("GET", "/api/staff/me", (req, res) => {
    const s = orders.session(cookie(req, "nq_staff"));
    json(res, 200, s ? { signedIn: true, role: s.role, shop: { id: s.shop_id, name: shops.get(s.shop_id)?.name ?? s.shop_id } } : { signedIn: false });
  });
  on("GET", "/api/staff/orders", (req, res) => { const s = staff(req); json(res, 200, orders.board(s.shop_id, s.role)); });
  on("GET", "/api/staff/events", (req, res) => { const s = staff(req); stream(req, res, `staff:${s.shop_id}`, (r) => write(r, "orders", orders.board(s.shop_id, s.role)), s.id_hash, s.role); });
  on("GET", "/api/staff/search", (req, res, _m, url) => { const s = staff(req); json(res, 200, { orders: orders.search(s.shop_id, Number(url.searchParams.get("number")), s.role) }); });
  on("GET", "/api/staff/drafts/(\\d{1,12})", (req, res, [id]) => { const s = staff(req); json(res, 200, { draft: orders.openDraft(s.shop_id, id, s.role) }); });
  on("GET", "/api/staff/drafts", (req, res, _m, url) => {
    const s = staff(req);
    const code = url.searchParams.get("code") || "";
    if (!/^\d{4}$/.test(code)) throw new HttpError(422, "bad_code");
    json(res, 200, { draft: orders.lookupDraft(s.shop_id, code, s.role) });
  });
  on("POST", "/api/staff/drafts/(\\d{1,12})/confirm", async (req, res, [id]) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    const out = orders.confirmDraft(s.shop_id, id, { paid: b.paid === true, etaMinutes: b.etaMinutes }, s.role);
    json(res, out.already ? 200 : 201, { order: out.order, already: out.already, trackUrl: `${originOf(req)}/t/${out.trackToken}` });
  });
  on("POST", "/api/staff/orders", async (req, res) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    const out = orders.createDirect(s.shop_id, { note: b.note, paid: b.paid === true, etaMinutes: b.etaMinutes }, idem(req), s.role);
    json(res, out.already ? 200 : 201, { order: out.order, already: out.already, trackUrl: `${originOf(req)}/t/${out.trackToken}` });
  });
  on("POST", "/api/staff/orders/(\\d{1,12})/status", async (req, res, [id]) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    if (typeof b.to !== "string") throw new HttpError(422, "bad_status");
    json(res, 200, { order: orders.setStatus(s.shop_id, id, { from: typeof b.from === "string" ? b.from : null, to: b.to }, s.role) });
  });
  on("POST", "/api/staff/orders/(\\d{1,12})/paid", async (req, res, [id]) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    json(res, 200, { order: orders.setPaid(s.shop_id, id, b.paid === true, s.role) });
  });
  // The estimate: +5 / −5 on the current one, or "so many minutes from now". One saved change, one alert to the customer.
  on("POST", "/api/staff/orders/(\\d{1,12})/eta", async (req, res, [id]) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    json(res, 200, { order: orders.setEta(s.shop_id, id, { addMinutes: b.addMinutes, remainingMinutes: b.remainingMinutes, version: b.version }, idem(req), s.role) });
  });
  on("POST", "/api/staff/orders/(\\d{1,12})/alert", async (req, res, [id]) => {
    sameOrigin(req);
    const s = staff(req);
    await body(req);
    json(res, 200, { order: orders.resendReady(s.shop_id, id, s.role) });
  });
  // The owner: prices, availability, the default estimate.
  on("GET", "/api/staff/menu", (req, res) => { const s = staff(req); json(res, 200, { ...orders.menu(s.shop_id, s.role), changes: orders.menuChanges(s.shop_id, s.role, 10) }); });
  on("POST", "/api/staff/menu/([a-z0-9-]{1,60})", async (req, res, [itemId]) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    json(res, 200, { item: orders.setMenuItem(s.shop_id, itemId, { prices: b.prices, available: b.available, version: b.version, reset: b.reset === true }, s.role) });
  });
  on("GET", "/api/staff/settings", (req, res) => { const s = staff(req); json(res, 200, orders.settings(s.shop_id, s.role)); });
  on("POST", "/api/staff/settings", async (req, res) => {
    sameOrigin(req);
    const s = staff(req);
    const b = await body(req);
    json(res, 200, orders.setSettings(s.shop_id, { defaultEtaMin: b.defaultEtaMin }, s.role));
  });
  // A QR of the order's link, for a customer who ordered at the counter or wants it on another phone.
  on("GET", "/api/staff/orders/(\\d{1,12})/qr", async (req, res, [id]) => {
    const s = staff(req);
    const url = `${originOf(req)}/t/${orders.trackTokenFor(s.shop_id, id, s.role)}`;
    const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#092319", light: "#ffffff" } });
    res.writeHead(200, { ...baseHeaders, "content-type": TYPES[".svg"], "cache-control": "no-store", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" });
    res.end(svg);
  });

  on("GET", "/", (req, res) => sendPage(req, res, menuPage()));
  on("GET", "/index\\.html", (req, res) => sendPage(req, res, menuPage()));
  on("GET", `/t/${TOKEN}`, (req, res) => sendPage(req, res, pages.track)); // the page asks the API; an unknown token shows "not found" there
  on("GET", "/staff", (req, res) => sendPage(req, res, pages.staff));

  const server = createServer(async (req, res) => {
    let url;
    try {
      url = new URL(req.url, "http://x");
      const path = decodeURIComponent(url.pathname);
      const method = req.method === "HEAD" ? "GET" : req.method;
      if (path.startsWith("/api/")) limit("api", ipOf(req), config.limits.api);
      for (const r of routes) {
        if (r.method !== method) continue;
        const m = r.re.exec(path);
        if (m) return await r.handler(req, res, m.slice(1), url);
      }
      if (path.startsWith("/api/")) throw new HttpError(routes.some((r) => r.re.test(path)) ? 405 : 404, "not_found");
      if (method !== "GET") throw new HttpError(405, "method");
      return await sendStatic(req, res, path);
    } catch (e) {
      const [status, code, extra] =
        e instanceof HttpError ? [e.status, e.code, e.extra]
        : e instanceof Invalid ? [422, e.code, {}]
        : e instanceof NotFound ? [404, "not_found", {}]
        : e instanceof Denied ? [403, e.code, {}]
        : e instanceof Conflict ? [409, e.code, { current: e.current ?? null }]
        : e instanceof TooSoon ? [429, e.code, { retryAfter: e.retryAfter }]
        : e instanceof URIError ? [400, "bad_path", {}]
        : [500, "server_error", {}];
      if (status === 500) console.error(e);
      if (res.headersSent) return res.end();
      if (req.url.startsWith("/api/") || status !== 404) return json(res, status, { error: code, ...extra }, extra.retryAfter ? { "retry-after": String(extra.retryAfter) } : {});
      res.writeHead(404, { ...baseHeaders, "content-type": "text/plain; charset=utf-8" });
      res.end("Not found");
    }
  });

  const sweeper = setInterval(() => { try { orders.sweep(); } catch (e) { console.error(e); } }, 30_000);
  sweeper.unref();

  return {
    server,
    publish,
    listen: (port = config.port, host = config.host) => new Promise((ok) => server.listen(port, host, () => ok(server.address()))),
    close: () => new Promise((ok) => { clearInterval(sweeper); for (const set of hub.values()) for (const r of set) r.end(); server.close(() => ok()); server.closeAllConnections?.(); }),
  };
}

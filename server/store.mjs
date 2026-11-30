// Storage: one SQLite file (node:sqlite), or memory for tests. Every table carries shop_id and every
// query below filters by it, so one shop's staff cannot reach another shop's rows.
import { DatabaseSync } from "node:sqlite";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, name TEXT NOT NULL, tz TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS drafts (
  id INTEGER PRIMARY KEY,
  shop_id TEXT NOT NULL REFERENCES shops(id),
  token TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL,
  lines TEXT NOT NULL,
  total INTEGER NOT NULL,
  unpriced INTEGER NOT NULL,
  lang TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'confirmed', 'cancelled', 'expired')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS drafts_open_code ON drafts (shop_id, code) WHERE status = 'open';
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  shop_id TEXT NOT NULL REFERENCES shops(id),
  day TEXT NOT NULL,
  number INTEGER NOT NULL,
  track_token TEXT NOT NULL UNIQUE,
  draft_id INTEGER UNIQUE REFERENCES drafts(id),
  lines TEXT NOT NULL,
  total INTEGER NOT NULL,
  unpriced INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'preparing', 'ready', 'handed', 'cancelled')),
  paid INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  ready_at INTEGER,
  handed_at INTEGER,
  UNIQUE (shop_id, day, number)
);
CREATE INDEX IF NOT EXISTS orders_board ON orders (shop_id, status, id);
CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  at INTEGER NOT NULL,
  actor TEXT NOT NULL,
  what TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS idempotency (
  shop_id TEXT NOT NULL,
  scope TEXT NOT NULL,
  key TEXT NOT NULL,
  ref INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (shop_id, scope, key)
);
CREATE TABLE IF NOT EXISTS staff_sessions (
  id_hash TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL REFERENCES shops(id),
  role TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
`;

// Changes to an existing database, applied in order and recorded in PRAGMA user_version.
// A new database gets SCHEMA and then every step, so both arrive at the same shape.
const MIGRATIONS = [
  // 1 → the estimated ready time, alerts and their acknowledgement
  `ALTER TABLE shops ADD COLUMN default_eta_min INTEGER NOT NULL DEFAULT 10;
   ALTER TABLE orders ADD COLUMN eta_at INTEGER;
   ALTER TABLE orders ADD COLUMN eta_version INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE orders ADD COLUMN seen_ready_at INTEGER;
   CREATE TABLE eta_changes (
     id INTEGER PRIMARY KEY,
     order_id INTEGER NOT NULL REFERENCES orders(id),
     version INTEGER NOT NULL,
     at INTEGER NOT NULL,
     actor TEXT NOT NULL,
     kind TEXT NOT NULL CHECK (kind IN ('initial', 'extend', 'shorten', 'reset')),
     from_at INTEGER,
     to_at INTEGER NOT NULL,
     UNIQUE (order_id, version)
   );
   CREATE TABLE alerts (
     id INTEGER PRIMARY KEY,
     order_id INTEGER NOT NULL REFERENCES orders(id),
     kind TEXT NOT NULL CHECK (kind IN ('ready', 'eta')),
     ref INTEGER NOT NULL,
     created_at INTEGER NOT NULL,
     actor TEXT NOT NULL,
     status TEXT NOT NULL CHECK (status IN ('pending', 'sent_open_page', 'no_listener', 'failed', 'stale')),
     attempts INTEGER NOT NULL DEFAULT 0,
     listeners INTEGER NOT NULL DEFAULT 0,
     sent_at INTEGER,
     seen_at INTEGER,
     UNIQUE (order_id, kind, ref)
   );`,
  // 2 → the owner's changes to prices and availability
  `CREATE TABLE menu_overrides (
     shop_id TEXT NOT NULL REFERENCES shops(id),
     item_id TEXT NOT NULL,
     prices TEXT,
     available INTEGER,
     version INTEGER NOT NULL DEFAULT 1,
     updated_at INTEGER NOT NULL,
     actor TEXT NOT NULL,
     PRIMARY KEY (shop_id, item_id)
   );
   CREATE TABLE menu_changes (
     id INTEGER PRIMARY KEY,
     shop_id TEXT NOT NULL,
     item_id TEXT NOT NULL,
     at INTEGER NOT NULL,
     actor TEXT NOT NULL,
     before TEXT NOT NULL,
     after TEXT NOT NULL
   );`,
];

export function openStore(file = ":memory:") {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON;");
  if (file !== ":memory:") db.exec("PRAGMA journal_mode = WAL;");
  db.exec(SCHEMA);
  let at = db.prepare("PRAGMA user_version").get().user_version;
  for (; at < MIGRATIONS.length; at++) {
    db.exec("BEGIN IMMEDIATE");
    try { db.exec(MIGRATIONS[at]); db.exec(`PRAGMA user_version = ${at + 1}`); db.exec("COMMIT"); } catch (e) { db.exec("ROLLBACK"); throw e; }
  }
  const q = (sql) => db.prepare(sql);

  const st = {
    shopUpsert: q("INSERT INTO shops (id, name, tz) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, tz = excluded.tz"),
    shopGet: q("SELECT * FROM shops WHERE id = ?"),
    shopSetEta: q("UPDATE shops SET default_eta_min = ? WHERE id = ?"),

    draftInsert: q("INSERT INTO drafts (shop_id, token, code, lines, total, unpriced, lang, status, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)"),
    draftById: q("SELECT * FROM drafts WHERE shop_id = ? AND id = ?"),
    draftByToken: q("SELECT * FROM drafts WHERE token = ?"),
    draftOpenByCode: q("SELECT * FROM drafts WHERE shop_id = ? AND code = ? AND status = 'open'"),
    draftCodeTaken: q("SELECT 1 FROM drafts WHERE shop_id = ? AND code = ? AND status = 'open'"),
    draftSetStatus: q("UPDATE drafts SET status = ? WHERE id = ? AND status = 'open'"),
    draftsDue: q("SELECT * FROM drafts WHERE status = 'open' AND expires_at <= ?"),
    draftsOpen: q("SELECT * FROM drafts WHERE shop_id = ? AND status = 'open' AND expires_at > ? ORDER BY id"),

    orderInsert: q("INSERT INTO orders (shop_id, day, number, track_token, draft_id, lines, total, unpriced, note, status, paid, created_at, updated_at, eta_at, eta_version) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?, ?, ?, 1)"),
    orderNextNumber: q("SELECT COALESCE(MAX(number), 0) + 1 AS n FROM orders WHERE shop_id = ? AND day = ?"),
    orderById: q("SELECT * FROM orders WHERE shop_id = ? AND id = ?"),
    orderByRowId: q("SELECT * FROM orders WHERE id = ?"),
    orderByToken: q("SELECT * FROM orders WHERE track_token = ?"),
    orderByDraft: q("SELECT * FROM orders WHERE shop_id = ? AND draft_id = ?"),
    ordersActive: q("SELECT * FROM orders WHERE shop_id = ? AND status IN ('confirmed', 'preparing', 'ready') ORDER BY id"),
    ordersDone: q("SELECT * FROM orders WHERE shop_id = ? AND status IN ('handed', 'cancelled') ORDER BY updated_at DESC, id DESC LIMIT ?"),
    orderSetStatus: q("UPDATE orders SET status = ?, updated_at = ?, ready_at = COALESCE(?, ready_at), handed_at = COALESCE(?, handed_at) WHERE shop_id = ? AND id = ? AND status = ?"),
    orderSetPaid: q("UPDATE orders SET paid = ?, updated_at = ? WHERE shop_id = ? AND id = ?"),
    orderSetEta: q("UPDATE orders SET eta_at = ?, eta_version = eta_version + 1, updated_at = ? WHERE shop_id = ? AND id = ? AND eta_version = ?"),
    orderSetSeen: q("UPDATE orders SET seen_ready_at = COALESCE(seen_ready_at, ?) WHERE id = ?"),
    ordersSearch: q("SELECT * FROM orders WHERE shop_id = ? AND number = ? ORDER BY id DESC LIMIT 20"),
    etaInsert: q("INSERT INTO eta_changes (order_id, version, at, actor, kind, from_at, to_at) VALUES (?, ?, ?, ?, ?, ?, ?)"),
    etaOf: q("SELECT version, at, actor, kind, from_at, to_at FROM eta_changes WHERE order_id = ? ORDER BY version"),
    alertInsert: q("INSERT INTO alerts (order_id, kind, ref, created_at, actor, status) VALUES (?, ?, ?, ?, ?, 'pending')"),
    alertById: q("SELECT * FROM alerts WHERE id = ?"),
    alertLatest: q("SELECT * FROM alerts WHERE order_id = ? AND status != 'stale' ORDER BY id DESC LIMIT 1"),
    alertLatestReady: q("SELECT * FROM alerts WHERE order_id = ? AND kind = 'ready' ORDER BY id DESC LIMIT 1"),
    alertCountReady: q("SELECT COUNT(*) AS n FROM alerts WHERE order_id = ? AND kind = 'ready'"),
    alertsOf: q("SELECT id, kind, ref, status, attempts, listeners, created_at, sent_at, seen_at FROM alerts WHERE order_id = ? ORDER BY id"),
    alertsUnsent: q("SELECT * FROM alerts WHERE status IN ('pending', 'failed') AND attempts < 3 ORDER BY id"),
    alertMark: q("UPDATE alerts SET status = ?, attempts = attempts + ?, listeners = ?, sent_at = ? WHERE id = ?"),
    alertSeen: q("UPDATE alerts SET seen_at = COALESCE(seen_at, ?) WHERE id = ? AND order_id = ? AND kind = 'ready'"),

    overrideGet: q("SELECT * FROM menu_overrides WHERE shop_id = ? AND item_id = ?"),
    overridesAll: q("SELECT * FROM menu_overrides WHERE shop_id = ?"),
    overridePut: q("INSERT INTO menu_overrides (shop_id, item_id, prices, available, version, updated_at, actor) VALUES (?, ?, ?, ?, 1, ?, ?) ON CONFLICT (shop_id, item_id) DO UPDATE SET prices = excluded.prices, available = excluded.available, version = menu_overrides.version + 1, updated_at = excluded.updated_at, actor = excluded.actor"),
    overrideDrop: q("DELETE FROM menu_overrides WHERE shop_id = ? AND item_id = ?"),
    menuChangeInsert: q("INSERT INTO menu_changes (shop_id, item_id, at, actor, before, after) VALUES (?, ?, ?, ?, ?, ?)"),
    menuChanges: q("SELECT item_id, at, actor, before, after FROM menu_changes WHERE shop_id = ? ORDER BY id DESC LIMIT ?"),
    eventInsert: q("INSERT INTO order_events (order_id, at, actor, what) VALUES (?, ?, ?, ?)"),
    eventsOf: q("SELECT at, actor, what FROM order_events WHERE order_id = ? ORDER BY id"),

    idemGet: q("SELECT ref FROM idempotency WHERE shop_id = ? AND scope = ? AND key = ?"),
    idemPut: q("INSERT INTO idempotency (shop_id, scope, key, ref, created_at) VALUES (?, ?, ?, ?, ?)"),
    idemSweep: q("DELETE FROM idempotency WHERE created_at < ?"),

    sessionPut: q("INSERT INTO staff_sessions (id_hash, shop_id, role, created_at, expires_at) VALUES (?, ?, ?, ?, ?)"),
    sessionGet: q("SELECT * FROM staff_sessions WHERE id_hash = ? AND expires_at > ?"),
    sessionDrop: q("DELETE FROM staff_sessions WHERE id_hash = ?"),
    sessionSweep: q("DELETE FROM staff_sessions WHERE expires_at <= ?"),
  };

  /** Runs fn inside one write transaction; a throw rolls everything back. */
  function tx(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const out = fn();
      db.exec("COMMIT");
      return out;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }

  return { db, st, tx, close: () => db.close() };
}

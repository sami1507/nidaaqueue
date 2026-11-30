// Wires storage, order rules and the HTTP layer together. Used by `node server/index.mjs` and by the tests.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openStore } from "./store.mjs";
import { buildCatalog } from "./catalog.mjs";
import { createOrders } from "./orders.mjs";
import { createApp } from "./app.mjs";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));

export async function start(config, { now, items, distDir = DIST } = {}) {
  if (config.dbFile !== ":memory:") mkdirSync(dirname(config.dbFile), { recursive: true });
  const store = openStore(config.dbFile);
  for (const s of config.shops) store.st.shopUpsert.run(s.id, s.name, s.tz);
  let app = null;
  const orders = createOrders({ store, catalog: buildCatalog(items), now, publish: (kind, payload) => app?.publish(kind, payload) });
  app = await createApp({ config, orders, distDir });
  const addr = await app.listen(config.port, config.host);
  return { app, orders, store, port: addr.port, url: `http://${config.host}:${addr.port}`, close: async () => { await app.close(); store.close(); } };
}

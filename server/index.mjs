// The order server. Serves the menu with picks switched on, the order page and the staff screen.
//   DEMO=1 node server/index.mjs          demo PINs, data kept in memory only
//   see .env.example for a real setup
import { loadConfig } from "./config.mjs";
import { start } from "./main.mjs";

const config = loadConfig();
const { url } = await start(config);
console.log(`Menu    ${url}/`);
console.log(`Staff   ${url}/staff`);
if (config.demo) {
  console.log(`Demo mode: orders are kept in memory and vanish when this process stops.`);
  console.log(`Demo PINs: cashier ${config.shops[0].pins.cashier}, barista ${config.shops[0].pins.barista}`);
}
if (!config.publicOrigin) console.log(`PUBLIC_ORIGIN is not set: order links and QR codes use the address each request came in on.`);

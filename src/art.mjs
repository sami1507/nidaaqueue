// Original cup illustrations, generated as inline SVG at build time.
// Nothing here is traced from the café's artwork.
//
// One drawing language for all 65 drinks:
//   • one camera — every horizontal ring (rim, liquid surface, sleeve edge, belt) is an ellipse flattened by K
//   • one light — from the upper left: highlight band on the left, shade on the right, soft shadow underneath
//   • one ornament — a seal flanked by hairlines between two dotted belts, printed on every cup
//   • no outlines — edges come from light and shade, never from a drawn contour
// and one rule on top: every drink has its own fingerprint. No two drinks may share a picture
// (tests/unit checks this): what floats on it, what it is topped with, the size of its cup.

const K = 0.32;
const CREAM = "#f4f1e6";
const INK = "#1e5a40";
const STRAW = "#2f8a61";
const CARAMEL = "#b8691f";
const CHOC = "#4a2a1a";
const COCOA = "#6b3f22";
const FOAM = "#fbf5ea";
const HEART = "M0 26C-38-4-25-38 0-15C25-38 38-4 0 26Z";

const H = (liq, top, o = {}) => ({ k: "hot", liq, top, ...o });
const C = (g, o = {}) => ({ k: "cold", g, ...o });

export const ART = {
  // ── espresso: short cups ───────────────────────────────────────────────
  espresso: H("#3a2015", "crema", { foam: "#b9773f", cup: 0.8 }),
  "double-espresso": H("#33190f", "crema2", { foam: "#a86a36", cup: 0.9 }),
  macchiato: H("#4a2a1a", "dollop", { foam: "#f4e8d6", crema: "#b9773f", cup: 0.8 }),
  "double-macchiato": H("#3f2216", "dollop2", { foam: "#f4e8d6", crema: "#a86a36", cup: 0.9 }),
  // ── coffee ─────────────────────────────────────────────────────────────
  hafuch: H("#bd8253", "rosetta", { foam: "#f7ecdb" }),
  cappuccino: H("#a8693c", "dusted", { foam: "#fbf3e4" }),
  nescafe: H("#c79a6c", "bubbles", { foam: "#f6ead6" }),
  americano: H("#2a160e", "plain", { crema: "#a8733f" }),
  cortado: H("#9a6038", "tulip", { foam: "#f7ecdb", cup: 0.9 }),
  affogato: H("#3a2015", "scoop", { foam: "#b9773f", cup: 0.9 }),
  // ── hot matcha ─────────────────────────────────────────────────────────
  "matcha-latte-hot": H("#9cc063", "heart", { foam: "#eef5d9" }),
  "matcha-vanilla-hot": H("#bcd38c", "rings", { foam: "#fbf3dc" }),
  // ── tea ────────────────────────────────────────────────────────────────
  tea: H("#b3532a", "plain", { tag: true, crema: "#d98a52" }),
  "tea-ginger-lemon": H("#dfa536", "lemon"),
  "tea-wild-berries": H("#7d2249", "berries", { glow: "#c0447a" }),
  "tea-bedouin": H("#a95b24", "sage"),
  "tea-louisa-mint": H("#bfa23e", "mint", { tag: true }),
  "chai-latte": H("#cba57c", "chai", { foam: "#f1e2cb" }),
  // ── specialty ──────────────────────────────────────────────────────────
  "hot-mocha": H("#5b3423", "feather", { drz: "#f1e2cc" }),
  "white-mocha": H("#f0e3c9", "curls", { drz: "#c99a5c" }),
  "caramel-macchiato": H("#ecd9b8", "lattice", { drz: "#c0782a" }),
  "spanish-latte": H("#c18b5b", "pinwheel", { foam: "#f9efdc" }),
  "irish-latte": H("#b27a4d", "clover", { foam: "#f3e6d0" }),
  "pistachio-latte": H("#cfe0a8", "crescent", { drz: "#6f9a3d" }),
  // ── chocolate & sahlab ─────────────────────────────────────────────────
  "hot-choco": H("#5c3121", "marsh", { n: 2, dust: true }),
  "hot-chocolate": H("#44231a", "marsh", { n: 3, swirl: "#9a6a44" }),
  sahlab: H("#f3ead8", "sahlab"),

  // ── iced ───────────────────────────────────────────────────────────────
  "iced-americano": C([[0, "#6a3d24"], [1, "#2b160d"]], { ice: 3, straw: true, seal: "light" }),
  "iced-latte": C([[0, "#c59469"], [0.45, "#d9b892"], [0.8, "#f0e3d0"], [1, "#f7f0e4"]], { ice: 3, straw: true }),
  "iced-mocha": C([[0, "#8a5636"], [0.5, "#a87650"], [1, "#ead9c2"]], { ice: 3, straw: true, drips: CHOC }),
  "iced-white-mocha": C([[0, "#dcc29a"], [0.6, "#ecdcc0"], [1, "#f6ecd9"]], { ice: 3, straw: true, drips: "#fffdf6" }),
  "iced-caramel-macchiato": C([[0, FOAM], [0.08, FOAM], [0.2, "#c88f5b"], [0.55, "#e6cfae"], [1, "#f8f2e7"]], { ice: 2, cap: "#c0782a", straw: true, drips: "#c0782a", glow: "#d9a467" }),
  "iced-spanish-latte": C([[0, "#b8824e"], [0.7, "#cfa271"], [1, "#dcb88d"]], { ice: 3, straw: true, band: "#fbf6ea" }),
  "iced-irish-latte": C([[0, FOAM], [0.08, FOAM], [0.2, "#a8733f"], [0.6, "#d6ae82"], [1, "#f5ecdc"]], { ice: 2, cap: "dust", straw: true, glow: "#c78f58" }),
  "signature-latte": C([[0, FOAM], [0.08, FOAM], [0.2, "#c9935f"], [0.6, "#efe3cf"], [0.8, "#c2dc93"], [1, "#a9cc78"]], { ice: 2, cap: "#7da548", straw: true, glow: "#b7d488" }),

  // ── frappé: blended ice, cream on top ──────────────────────────────────
  "signature-frappe": C([[0, "#dcb98f"], [1, "#cfa474"]], { cream: true, frost: true, drz: CARAMEL, topping: "chunks", straw: true, swirl: CARAMEL }),
  "mocha-frappe": C([[0, "#a87756"], [1, "#8f5f40"]], { cream: true, frost: true, drz: CHOC, topping: "chips", straw: true, swirl: CHOC, seal: "light" }),
  "white-mocha-frappe": C([[0, "#ecdcc1"], [1, "#e2cda9"]], { cream: true, frost: true, drz: "#c99a5c", topping: "whitechips", straw: true }),
  "lotus-frappe": C([[0, "#dfb078"], [1, "#d19c5f"]], { cream: true, frost: true, drz: CARAMEL, topping: "biscuit", straw: true, swirl: CARAMEL }),
  "salted-caramel-frappe": C([[0, "#e0b984"], [1, "#d3a468"]], { cream: true, frost: true, drz: CARAMEL, topping: "salt", straw: true, swirl: CARAMEL }),

  // ── cold matcha ────────────────────────────────────────────────────────
  "matcha-latte-cold": C([[0, "#8fbf5a"], [0.4, "#a9d07a"], [0.75, "#f1eedd"], [1, "#f8f5ea"]], { ice: 3, straw: true }),
  "matcha-strawberry": C([[0, "#8fbf5a"], [0.4, "#cfe3ae"], [0.7, "#f6c6cd"], [1, "#e8869a"]], { ice: 3, straw: true, garnish: ["strawberry"] }),
  "matcha-mango": C([[0, "#8fbf5a"], [0.4, "#dbe6a6"], [0.72, "#f7d264"], [1, "#f1b22e"]], { ice: 3, straw: true, garnish: ["mango"] }),
  "matcha-vanilla-cold": C([[0, "#9cc76a"], [0.5, "#dce9b7"], [1, "#f7edd4"]], { ice: 3, straw: true, vanilla: true }),

  // ── milkshakes: cream on top, sauce over the rim ───────────────────────
  "shake-oreo": C([[0, "#dcd7cf"], [1, "#c9c3ba"]], { cream: true, topping: "cookie", speck: "#2b2420", straw: true, rimDrip: "#3b2015" }),
  "shake-lotus": C([[0, "#e3b880"], [1, "#d6a466"]], { cream: true, drz: CARAMEL, topping: "biscuit", straw: true, rimDrip: CARAMEL }),
  "shake-chocolate": C([[0, "#93613f"], [1, "#7a4b2e"]], { cream: true, drz: CHOC, topping: "shavings", straw: true, rimDrip: CHOC, seal: "light" }),
  "shake-vanilla": C([[0, "#f8f0dc"], [1, "#efe3c8"]], { cream: true, straw: true, vanilla: true }),
  "shake-pistachio": C([[0, "#d4e5ad"], [1, "#c2d990"]], { cream: true, drz: "#7da548", topping: "pistachio", straw: true, rimDrip: "#7da548" }),
  "shake-peanut-caramel": C([[0, "#eedab4"], [1, "#e2c796"]], { cream: true, drz: "#c0782a", topping: "peanuts", straw: true, rimDrip: "#c0782a" }),
  "shake-berry-cake": C([[0, "#f6bfcb"], [1, "#eea3b4"]], { cream: true, drz: "#d7334f", topping: "berries", straw: true, rimDrip: "#d7334f" }),
  "shake-tiramisu": C([[0, "#e8cba0"], [1, "#dab885"]], { cream: true, topping: "ladyfinger", straw: true, rimDrip: COCOA }),

  // ── smoothies: thick, filled to the top ────────────────────────────────
  "smoothie-energy": C([[0, "#ecd9b6"], [1, "#e0c89c"]], { thick: true, straw: true, speck: "#8a6a3c" }),
  "smoothie-twist": C([[0, "#94633f"], [1, "#7d4f30"]], { scoop: true, seal: "light", glow: "#c98a4b" }),
  "smoothie-pink-cake": C([[0, "#f4aebd"], [1, "#ea93a6"]], { thick: true, straw: true, marble: "#fff3f6" }),
  "smoothie-velvet": C([[0, "#e04a62"], [1, "#c92b47"]], { thick: true, straw: true, marble: "#f7c9cf", seal: "light" }),
  "smoothie-passion": C([[0, "#f7cf4a"], [1, "#eeb829"]], { thick: true, straw: true, seeds: true }),
  "smoothie-vibe": C([[0, "#f58a72"], [0.5, "#f2745c"], [1, "#f6a23c"]], { thick: true, straw: true }),
  "smoothie-summer": C([[0, "#fbe08a"], [0.55, "#f6c552"], [1, "#f29a3a"]], { thick: true, straw: true, speck: "#c98a1c" }),

  // ── juices: striped straw, fruit on the rim ────────────────────────────
  "juice-orange": C([[0, "#ffab2e"], [1, "#f48d12"]], { ice: 2, straw: "stripe", garnish: ["orange"] }),
  "juice-carrot": C([[0, "#f98a2b"], [1, "#ea6a10"]], { ice: 2, straw: "stripe", garnish: ["carrot"] }),
  "juice-orange-carrot": C([[0, "#fd9a2c"], [1, "#ee7b10"]], { ice: 2, straw: "stripe", garnish: ["orange", "carrot2"] }),
  "juice-apple": C([[0, "#c8e06c"], [1, "#aacb48"]], { ice: 2, straw: "stripe", garnish: ["apple"] }),
  "juice-lemonade": C([[0, "#f8ea9a"], [1, "#f0d968"]], { ice: 2, straw: "stripe", garnish: ["lemon"] }),
  "juice-mint-lemonade": C([[0, "#c9e68a"], [1, "#a5d05c"]], { slush: true, straw: "stripe", garnish: ["lemon"], mint: true }),
};

// ── helpers ────────────────────────────────────────────────────────────────
function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
}
const n1 = (n) => Math.round(n * 10) / 10;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
function luminance(hex) {
  const ch = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** The colour that says most about a drink. */
export const mainColor = (id) => { const a = ART[id]; return a.k === "hot" ? a.liq : a.g[Math.min(1, a.g.length - 1)][1]; };
/** Everything about a drink's picture except its colours: two drinks with the same shape must differ clearly in colour. */
export const shapeOf = (id) => JSON.stringify(ART[id], (key, v) => (key === "g" ? v.length : typeof v === "string" && v.startsWith("#") ? "#" : v));
export const colorDistance = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));

/** Colour of the disc behind a cup: the drink's own colour, or a warm tone when the drink is too dark to glow. */
export function glowOf(id) {
  const a = ART[id];
  if (a.glow) return a.glow;
  const candidates = a.k === "hot" ? [a.liq, a.crema, a.foam] : [mainColor(id)];
  return candidates.find((c) => c && luminance(c) >= 0.12) ?? "#c98a4b";
}
export const cupStyle = (id) => `--glow:${glowOf(id)}`;

// Geometry. Each cup is a truncated cone seen from above.
const HOT = { top: 74, bottom: 217, wTop: 62, wBottom: 43.5 };
const COLD = { top: 78, bottom: 221, wTop: 57, wBottom: 40 };
const widthAt = (cup) => (y) => cup.wTop - (y - cup.top) * ((cup.wTop - cup.wBottom) / (cup.bottom - cup.top));
const hw = widthAt(HOT);
const cw = widthAt(COLD);
/** Front half of the ring of half-width w at height y, drawn left→right (fwd) or right→left (back). */
const fwd = (w, y) => `A${n1(w)} ${n1(w * K)} 0 0 0 ${n1(100 + w)} ${y}`;
const back = (w, y) => `A${n1(w)} ${n1(w * K)} 0 0 1 ${n1(100 - w)} ${y}`;
/** Part of an ellipse between two angles, clockwise on screen: 0 = right, 90 = front, 180 = left, 270 = back. */
const arc = (cy, rx, a1, a2) => {
  const p = (a) => `${n1(100 + rx * Math.cos((a * Math.PI) / 180))} ${n1(cy + rx * K * Math.sin((a * Math.PI) / 180))}`;
  return `M${p(a1)}A${n1(rx)} ${n1(rx * K)} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p(a2)}`;
};
const ell = (cy, rx, attrs) => `<ellipse cx="100" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(rx * K)}" ${attrs}/>`;
/** The strip of a cup's wall between two heights. */
const band = (wf, y1, y2, grow = 0) => {
  const a = wf(y1) + grow;
  const b = wf(y2) + grow;
  return `M${n1(100 - a)} ${y1}${fwd(a, y1)}L${n1(100 + b)} ${y2}${back(b, y2)}Z`;
};
/** A point on the front of the ring at height y, deg degrees round from the centre. */
const onRing = (wf, y, deg, grow = 0) => {
  const w = wf(y) + grow;
  const t = (deg * Math.PI) / 180;
  return [n1(100 + w * Math.sin(t)), n1(y + w * K * Math.cos(t))];
};
const belt = (wf, y, r, grow = 0) => {
  let s = "";
  for (let deg = -72; deg <= 72; deg += 9) { const [x, yy] = onRing(wf, y, deg, grow); s += `<circle cx="${x}" cy="${yy}" r="${r}"/>`; }
  return s;
};
const flank = (wf, y, grow = 0) => [[-54, -30], [30, 54]].map(([d1, d2]) => {
  const w = wf(y) + grow;
  const [x1, y1] = onRing(wf, y, d1, grow);
  const [x2, y2] = onRing(wf, y, d2, grow);
  const [dx, dy] = d1 < 0 ? [x1, y1] : [x2, y2];
  return `<path d="M${x1} ${y1}A${n1(w)} ${n1(w * K)} 0 0 0 ${x2} ${y2}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="${dx}" cy="${dy}" r="1.5" fill="currentColor"/>`;
}).join("");
/** The ornament every cup carries: two dotted belts, and a seal flanked by hairlines between them. */
function ornament(wf, yTop, yMid, yBottom, size, ink, cut, grow = 0, opacity = 1) {
  const [, sy] = onRing(wf, yMid, 0, grow);
  return `<g opacity="${opacity}" style="color:${ink};--cut:${cut}"><g fill="currentColor">${belt(wf, yTop, 1.3, grow)}${belt(wf, yBottom, 1.3, grow)}</g>${flank(wf, yMid, grow)}<use href="#brand-mark" x="${n1(100 - size / 2)}" y="${n1(sy - size / 2)}" width="${size}" height="${size}"/></g>`;
}
const bodyPath = (cup) => `M${100 - cup.wTop} ${cup.top}L${100 - cup.wBottom} ${cup.bottom}${fwd(cup.wBottom, cup.bottom)}L${100 + cup.wTop} ${cup.top}Z`;
const HOT_BODY = bodyPath(HOT);
const COLD_BODY = bodyPath(COLD);
const SURF = { y: HOT.top + 3.8, rx: 55.4 }; // the hot drink's surface, just below the rim
const FLOOR = 235;

// ── shared defs: one copy per document ─────────────────────────────────────
const DEFAULT_MARK = `<symbol id="brand-mark" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.2" fill="none" stroke="currentColor" stroke-width="1.6"/><g transform="rotate(28 20 20)"><ellipse cx="20" cy="20" rx="6.6" ry="10" fill="currentColor"/><path d="M20 10.4C16.6 16 23.4 24 20 29.6" fill="none" stroke="var(--cut,#1e5a40)" stroke-width="1.7" stroke-linecap="round"/></g></symbol>`;

export function defs(markSymbol = DEFAULT_MARK) {
  const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="g-shade" gradientUnits="userSpaceOnUse" x1="38" y1="0" x2="162" y2="0">${stop(0, "#000", 0.4)}${stop(0.13, "#000", 0.08)}${stop(0.26, "#fff", 0.2)}${stop(0.4, "#fff", 0.03)}${stop(0.72, "#000", 0.1)}${stop(0.94, "#000", 0.4)}${stop(1, "#000", 0.26)}</linearGradient>
<linearGradient id="g-glass" gradientUnits="userSpaceOnUse" x1="43" y1="0" x2="157" y2="0">${stop(0, "#fff", 0.3)}${stop(0.09, "#fff", 0.05)}${stop(0.5, "#fff", 0)}${stop(0.78, "#000", 0.02)}${stop(0.95, "#000", 0.24)}${stop(1, "#fff", 0.16)}</linearGradient>
<linearGradient id="g-ao" x1="0" y1="0" x2="0" y2="1">${stop(0, "#000", 0.36)}${stop(1, "#000", 0)}</linearGradient>
<linearGradient id="g-steam" gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="2">${stop(0, CREAM, 0)}${stop(0.28, CREAM, 0.7)}${stop(0.7, CREAM, 0.42)}${stop(1, CREAM, 0)}</linearGradient>
<linearGradient id="g-cream" x1="0" y1="0" x2="0" y2="1">${stop(0, "#fffdf7", 1)}${stop(0.55, "#fbf3e3", 1)}${stop(1, "#e6d4b3", 1)}</linearGradient>
<radialGradient id="g-ball" cx=".36" cy=".3" r=".75">${stop(0, "#fffdf6", 1)}${stop(0.6, "#f6ead4", 1)}${stop(1, "#dcc7a0", 1)}</radialGradient>
<radialGradient id="g-vig">${stop(0.55, "#000", 0)}${stop(1, "#000", 0.28)}</radialGradient>
<radialGradient id="g-shadow">${stop(0, "#000", 0.55)}${stop(1, "#000", 0)}</radialGradient>
<clipPath id="c-open">${ell(SURF.y, SURF.rx, "")}</clipPath>
${markSymbol}
<symbol id="ils" viewBox="0 0 20 16"><path d="M2 15V4.6A2.6 2.6 0 0 1 4.6 2h4.8A2.6 2.6 0 0 1 12 4.6v6.2M7 5.2v6.2A2.6 2.6 0 0 0 9.6 14h5.8a2.6 2.6 0 0 0 2.6-2.6V1" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</defs></svg>`;
}

// ── hot: each drink's own surface ──────────────────────────────────────────
function surface(a, uid) {
  const r = rng(uid);
  const y0 = SURF.y;
  // Flat, top-down artwork laid onto the liquid.
  const S = (inner) => `<g transform="translate(100 ${y0}) scale(1 ${n1((K + 0.03) * 100) / 100})">${inner}</g>`;
  const ring = (c, o = 0.45) => `<circle r="50" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="5"/>`;
  const dots = (n, c, rMax, size, o = 1) => many(n, () => { const t = r() * 6.283; const d = Math.sqrt(r()) * rMax; return `<circle cx="${n1(Math.cos(t) * d)}" cy="${n1(Math.sin(t) * d)}" r="${n1(size * (0.6 + r() * 0.8))}" fill="${c}" fill-opacity="${o}"/>`; });
  const blob = (x, y, rx, ry, c = "#fffdf7") => `<ellipse cx="${x + 0.8}" cy="${y + 2}" rx="${rx}" ry="${ry}" fill="#000" fill-opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${n1(x - rx * 0.2)}" cy="${n1(y - ry * 0.25)}" rx="${n1(rx * 0.5)}" ry="${n1(ry * 0.42)}" fill="#fff" fill-opacity=".85"/>`;
  const leaf = (x, y, rot, c, vein, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-12 0C-6-7 6-7 12 0C6 6-6 6-12 0Z" fill="${c}"/><path d="M-10 0H10" stroke="${vein}" stroke-width="1"/></g>`;
  let i = "";
  let o = "";
  switch (a.top) {
    case "crema": // espresso: a single lazy swirl in the crema
      i = S(`<circle r="54" fill="${a.foam}"/><path d="M-4 2C8-12 28-2 18 16C6 34-30 22-26-6C-22-34 20-42 38-18" fill="none" stroke="${a.liq}" stroke-opacity=".4" stroke-width="6.5" stroke-linecap="round"/><circle r="5" fill="${a.liq}" fill-opacity=".5"/>`);
      break;
    case "crema2": // double espresso: two rings
      i = S(`<circle r="54" fill="${a.foam}"/><circle r="38" fill="none" stroke="${a.liq}" stroke-opacity=".45" stroke-width="7.5"/><circle r="19" fill="none" stroke="${a.liq}" stroke-opacity=".45" stroke-width="7.5"/><circle r="5" fill="${a.liq}" fill-opacity=".55"/>`);
      break;
    case "dollop": // macchiato: one spoon of foam
      i = S(`<circle r="54" fill="${a.crema}"/><circle r="50" fill="none" stroke="${a.liq}" stroke-opacity=".45" stroke-width="10"/><circle r="22" fill="${a.foam}"/><circle cx="-6" cy="-6" r="9" fill="#fff" fill-opacity=".6"/>`);
      break;
    case "dollop2": // double macchiato: a larger pour with a tail, and a drop beside it
      i = S(`<circle r="54" fill="${a.crema}"/><circle r="50" fill="none" stroke="${a.liq}" stroke-opacity=".45" stroke-width="10"/><path d="M-2-30C20-32 34-14 30 6C26 26 8 34-6 30C-24 26-34 10-30-8C-27-22-16-29-2-30Z" fill="${a.foam}"/><circle cx="33" cy="-27" r="7.5" fill="${a.foam}"/><circle cx="-8" cy="-8" r="11" fill="#fff" fill-opacity=".6"/>`);
      break;
    case "rosetta": { // hafuch: a fern of foam
      const leaves = [[31, 27], [28, 15], [24, 4], [19, -7], [13, -17]].map(([w, y]) => `<path d="M${-w} ${y}C${-w * 0.5} ${y - 12} ${w * 0.5} ${y - 12} ${w} ${y}C${w * 0.5} ${y + 5} ${-w * 0.5} ${y + 5} ${-w} ${y}Z"/>`).join("");
      i = S(`${ring(a.foam)}<g fill="${a.foam}">${leaves}<path transform="translate(0 -31) scale(.36)" d="${HEART}"/></g><path d="M0 36V-26" stroke="${a.liq}" stroke-width="2.6" stroke-linecap="round"/>`);
      break;
    }
    case "tulip": // cortado: three stacked hearts
      i = S(`${ring(a.foam)}<g fill="${a.foam}" stroke="${a.liq}" stroke-opacity=".55" stroke-width="3"><path transform="translate(0 14) scale(.82)" d="${HEART}"/><path transform="translate(0 -5) scale(.6)" d="${HEART}"/><path transform="translate(0 -22) scale(.4)" d="${HEART}"/></g>`);
      break;
    case "heart": // matcha latte: one heart
      i = S(`${ring(a.foam, 0.5)}<path d="${HEART}" transform="scale(1.06)" fill="${a.foam}"/><path d="${HEART}" transform="scale(.55)" fill="none" stroke="${a.liq}" stroke-opacity=".5" stroke-width="5"/><path d="M0 27C-2 36-1 42 0 47" fill="none" stroke="${a.foam}" stroke-width="3.6" stroke-linecap="round"/>`);
      break;
    case "rings": // vanilla matcha: a bullseye, flecked with vanilla
      i = S(`<circle r="42" fill="${a.foam}"/><circle r="29" fill="${a.liq}"/><circle r="15" fill="${a.foam}"/>${dots(12, "#4a3a22", 40, 1.3, 0.8)}`);
      break;
    case "dusted": // cappuccino: a cap of foam dusted with cocoa
      i = S(`<circle r="47" fill="${a.foam}"/><circle r="26" fill="#8a5a36" fill-opacity=".3"/>${dots(34, COCOA, 26, 1.7)}${dots(10, COCOA, 40, 1.1, 0.7)}`);
      break;
    case "bubbles": // nescafé: stirred froth, no pattern
      i = S(`<circle r="54" fill="#fff" fill-opacity=".12"/>` + many(17, () => { const t = r() * 6.283; const d = Math.sqrt(r()) * 38; const rr = n1(4 + r() * 7); const x = n1(Math.cos(t) * d); const y = n1(Math.sin(t) * d); return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${a.foam}" fill-opacity=".92" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/><circle cx="${n1(x - rr * 0.3)}" cy="${n1(y - rr * 0.3)}" r="${n1(rr * 0.28)}" fill="#fff"/>`; }));
      break;
    case "plain": // black coffee or tea: only a rim of crema or light
      i = S(`<circle r="50" fill="none" stroke="${a.crema}" stroke-opacity=".6" stroke-width="5"/>${a.tag ? "" : `<circle cx="30" cy="22" r="3.4" fill="${a.crema}" fill-opacity=".7"/><circle cx="37" cy="14" r="2.2" fill="${a.crema}" fill-opacity=".7"/>`}`);
      break;
    case "pinwheel": // spanish latte: a four-armed swirl
      i = S(`${ring(a.foam)}<g fill="none" stroke="${a.foam}" stroke-width="9" stroke-linecap="round">${[0, 90, 180, 270].map((d) => `<path transform="rotate(${d})" d="M5 0C17-4 31-2 39-21"/>`).join("")}</g><circle r="9" fill="${a.foam}"/>`);
      break;
    case "clover": // irish latte: a shamrock stencilled in cocoa
      i = S(`<circle r="47" fill="${a.foam}"/><g fill="${COCOA}">${[0, 120, 240].map((d) => `<path transform="rotate(${d}) translate(0 -15) scale(.42)" d="${HEART}"/>`).join("")}</g><path d="M0 2Q7 20 2 33" fill="none" stroke="${COCOA}" stroke-width="4.4" stroke-linecap="round"/>${dots(12, COCOA, 44, 1, 0.6)}`);
      break;
    case "feather": // mocha: chevrons dragged through the foam
      i = S(`${ring("#fff", 0.2)}<g fill="none" stroke="${a.drz}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">${[-20, -5, 10, 25].map((y) => `<path d="M-38 ${y + 9}L0 ${y - 9}L38 ${y + 9}"/>`).join("")}</g>`);
      break;
    case "curls": // white mocha: white-chocolate curls
      i = S(`<circle r="47" fill="#fffaf0" fill-opacity=".45"/>` + many(9, () => { const t = r() * 6.283; const d = 8 + r() * 30; const x = n1(Math.cos(t) * d); const y = n1(Math.sin(t) * d); const rot = Math.round(r() * 360); return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-8 2q8-11 16 0" fill="none" stroke="${a.drz}" stroke-width="6.4" stroke-linecap="round"/><path d="M-8 0q8-11 16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`; }));
      break;
    case "lattice": // caramel macchiato: a caramel lattice
      i = S(`${ring("#fff", 0.25)}<g fill="none" stroke="${a.drz}" stroke-width="5" stroke-linecap="round">${[-36, -12, 12, 36].map((d) => `<path d="M${d - 44} 44L${d + 44}-44"/><path d="M${d - 44}-44L${d + 44} 44"/>`).join("")}</g>`);
      break;
    case "crescent": // pistachio latte: a crescent of crushed pistachio
      i = S(`${ring("#fff", 0.3)}` + many(34, (n) => { const t = ((105 + r() * 150) * Math.PI) / 180; const d = 20 + r() * 28; return `<circle cx="${n1(Math.cos(t) * d)}" cy="${n1(Math.sin(t) * d)}" r="${n1(2.2 + r() * 2.6)}" fill="${n % 3 ? a.drz : "#a9c66a"}"/>`; }));
      break;
    case "chai": // chai latte: cinnamon stick and star anise
      i = S(`<circle r="54" fill="${a.foam}" fill-opacity=".6"/>${dots(12, "#8a4f26", 46, 1.3)}`) +
        `<path d="M72 ${y0 + 7}L108 ${y0 - 5}" stroke="#6f3d1c" stroke-width="5" stroke-linecap="round"/><path d="M73 ${y0 + 5.6}L107 ${y0 - 5.8}" stroke="#b0703a" stroke-width="1.6" stroke-linecap="round"/>` +
        `<g transform="translate(121 ${y0 + 3}) scale(1 .66)" fill="#5a2f14"><path d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6Z"/><path transform="rotate(45)" d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6Z"/><circle r="2" fill="#b0703a"/></g>`;
      break;
    case "marsh": { // hot choco: two marshmallows and cocoa; hot chocolate: three and a chocolate swirl
      const m = [[86, y0 - 1, 10.6, 6.6], [107, y0 + 4, 9.6, 6], [108, y0 - 7, 8.6, 5.4]].slice(0, a.n);
      i = (a.swirl ? S(`<path d="M-6 4C8-14 32-2 20 18C6 38-34 24-30-8C-26-38 22-46 42-18" fill="none" stroke="${a.swirl}" stroke-width="5.5" stroke-linecap="round"/>`) : "") +
        (a.dust ? S(dots(26, "#b07848", 46, 1.5, 0.85)) : "") + m.map(([x, y, rx, ry]) => blob(x, y, rx, ry)).join("");
      break;
    }
    case "sahlab": // sahlab: cinnamon, pistachio and coconut
      i = S(`<path d="M-36 14C-14-6 12-10 38-18" fill="none" stroke="#9a5b2c" stroke-opacity=".5" stroke-width="13" stroke-linecap="round"/>` +
        many(22, () => `<circle cx="${n1(-34 + r() * 70)}" cy="${n1(14 - r() * 34 + (r() - 0.5) * 8)}" r="${n1(0.9 + r() * 1.2)}" fill="#8a4f26"/>`) +
        many(11, () => { const t = r() * 6.283; const d = Math.sqrt(r()) * 40; return `<circle cx="${n1(Math.cos(t) * d)}" cy="${n1(Math.sin(t) * d)}" r="${n1(2.6 + r() * 2.2)}" fill="#7da548"/>`; }) +
        many(9, () => { const t = r() * 6.283; const d = Math.sqrt(r()) * 40; return `<path transform="translate(${n1(Math.cos(t) * d)} ${n1(Math.sin(t) * d)}) rotate(${Math.round(r() * 180)})" d="M-5 0H5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`; }));
      break;
    case "scoop": // affogato: a scoop of ice cream in espresso
      i = S(`<circle r="54" fill="${a.foam}"/>`) + `<ellipse cx="100" cy="${y0 + 5}" rx="31" ry="9" fill="#f8efdd" fill-opacity=".75"/>`;
      o = `<circle cx="100" cy="${y0 - 16}" r="23" fill="url(#g-ball)"/><path d="M83 ${y0 - 23}A19 19 0 0 1 98 ${y0 - 34}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/>`;
      break;
    case "lemon": // ginger & lemon: a lemon wheel and slivers of ginger
      i = `<g transform="translate(106 ${y0}) scale(1 .62)"><circle r="19" fill="#e3b01e"/><circle r="16.4" fill="#fff6c9"/><circle r="14.4" fill="#f9df5c"/><g stroke="#fff6c9" stroke-width="1.7" stroke-linecap="round">${[0, 45, 90, 135].map((d) => `<path d="M-13 0H13" transform="rotate(${d})"/>`).join("")}</g><circle r="2.1" fill="#fff6c9"/></g>` +
        `<ellipse cx="71" cy="${y0 + 3}" rx="7" ry="3.4" fill="#ecd29a" stroke="#c9a868" stroke-width=".9" transform="rotate(-18 71 ${y0 + 3})"/><ellipse cx="133" cy="${y0 - 6}" rx="5.4" ry="2.8" fill="#ecd29a" stroke="#c9a868" stroke-width=".9" transform="rotate(24 133 ${y0 - 6})"/>`;
      break;
    case "berries": // wild berries
      i = [[84, y0 + 1, 6.4, "#4b1a52"], [100, y0 + 6, 5.8, "#b02a55"], [114, y0 - 2, 5.4, "#3d1a5e"], [95, y0 - 7, 4.8, "#b02a55"], [124, y0 + 6, 4.2, "#4b1a52"]]
        .map(([x, y, rr, c]) => `<circle cx="${x + 0.6}" cy="${y + 1.6}" r="${rr}" fill="#000" fill-opacity=".28"/><circle cx="${x}" cy="${y}" r="${rr}" fill="${c}"/><circle cx="${n1(x - 1.7)}" cy="${n1(y - 1.7)}" r="1.4" fill="#fff" fill-opacity=".6"/>`).join("");
      break;
    case "sage": // bedouin blend: sage leaves and cardamom
      i = leaf(88, y0 + 2, -14, "#a7bd95", "#70895f", 1.25) + leaf(111, y0 - 5, 22, "#8aa57a", "#5f7a51", 1.05) +
        [[124, y0 + 7, 30], [72, y0 - 6, -40]].map(([x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="5.6" ry="3" fill="#b9c77a"/><path d="M-4.6 0H4.6" stroke="#7f8f4a" stroke-width=".9"/></g>`).join("");
      break;
    case "mint": // louisa & mint: a sprig
      i = `<path d="M74 ${y0 + 6}Q98 ${y0 - 2} 124 ${y0 - 4}" fill="none" stroke="#2c6e33" stroke-width="1.6" stroke-linecap="round"/>` +
        leaf(86, y0 + 6, 28, "#4fa653", "#2c6e33", 1.05) + leaf(101, y0 - 6, -34, "#62b85f", "#2c6e33", 1.1) + leaf(117, y0 + 3, 24, "#3f9447", "#2c6e33", 0.95) + leaf(128, y0 - 7, -20, "#62b85f", "#2c6e33", 0.7);
      break;
    default:
      break;
  }
  if (a.tag) {
    o += `<path d="M150 ${y0 + 6}c11 5 13 15 11 28" fill="none" stroke="${CREAM}" stroke-width="1.3"/><g transform="rotate(7 161 118)"><rect x="154.5" y="110" width="13" height="16" rx="2.2" fill="#e9cf84"/><circle cx="161" cy="113.4" r="1.3" fill="#8a6d1f"/></g>`;
  }
  return { in: i, out: o };
}

function hot(a, uid) {
  const s = surface(a, uid);
  const scale = a.cup ?? 1;
  const steam = `<g class="steam" fill="none" stroke="url(#g-steam)" stroke-linecap="round">${[[81, 50, 3.2], [100, 46, 4], [119, 50, 3.2]].map(([x, y, w], n) => `<path style="--d:${n}" stroke-width="${w}" d="M${x} ${y}c-8-8 8-14 0-22s8-14 0-22"/>`).join("")}</g>`;
  const sleeveTop = 122;
  const sleeveBottom = 184;
  const lip = HOT.wTop + 2;
  const cup = `${steam}
<path d="${HOT_BODY}" fill="var(--cup-c,#1e5a40)"/>
<path d="${band(hw, sleeveBottom, sleeveBottom + 6)}" fill="#000" fill-opacity=".22"/>
<path d="${band(hw, sleeveTop, sleeveBottom, 0.9)}" fill="#f3eee0"/>
<path d="M${n1(100 - hw(sleeveTop) - 0.9)} ${sleeveTop}${fwd(hw(sleeveTop) + 0.9, sleeveTop)}" fill="none" stroke="#fff" stroke-width="1.1"/>
${ornament(hw, sleeveTop + 9, 153, sleeveBottom - 9, 33, INK, "#f3eee0", 0.9)}
<path d="${band(hw, 209, HOT.bottom)}" fill="#000" fill-opacity=".14"/>
<path d="${HOT_BODY}" fill="url(#g-shade)"/><path d="${band(hw, 76, 94)}" fill="url(#g-ao)"/>
${ell(HOT.top, lip, `fill="#f8f5ec"`)}<path d="${arc(HOT.top, lip, 0, 180)}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2.4"/>
${ell(HOT.top + 0.9, 58.6, `fill="#cdc7b6"`)}${ell(SURF.y, SURF.rx, `fill="${a.liq}"`)}
<g clip-path="url(#c-open)">${s.in}${ell(SURF.y, SURF.rx, `fill="url(#g-vig)"`)}<path d="${arc(SURF.y, 44, 196, 262)}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="2" stroke-linecap="round"/></g>
<path d="${arc(SURF.y, SURF.rx, 180, 360)}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3.4"/>
<path d="${arc(HOT.top, lip, 198, 254)}" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>${s.out}`;
  const placed = scale === 1 ? cup : `<g transform="translate(100 ${FLOOR}) scale(${scale}) translate(-100 ${-FLOOR})">${cup}</g>`;
  return `<ellipse cx="100" cy="${FLOOR + 1}" rx="${n1(58 * scale)}" ry="${n1(9 * scale)}" fill="url(#g-shadow)"/>${placed}`;
}

// ── cold: what sits on top ─────────────────────────────────────────────────
function cream(b, a, uid) {
  const r = rng(uid + "t");
  const coils = [[b - 1, 51, 15.5], [b - 18, 38, 12.5], [b - 33, 26, 10.5]];
  const coil = ([cy, rx, ry], n) => {
    let ridges = "";
    for (let k = -3; k <= 3; k++) {
      const x = 100 + (k * rx) / 3.8;
      const f = Math.sqrt(1 - (k / 3.8) ** 2) * ry * 0.66;
      ridges += `M${n1(x - 3.4)} ${n1(cy + f)}Q${n1(x + 1)} ${cy} ${n1(x + 5)} ${n1(cy - f)}`;
    }
    const shade = n > 0 ? `<ellipse cx="100" cy="${cy + 7}" rx="${n1(rx * 0.97)}" ry="${n1(ry * 0.92)}" fill="#a98654" fill-opacity=".3"/>` : "";
    return `${shade}<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#g-cream)"/><path d="${ridges}" fill="none" stroke="#dcc8a2" stroke-width="1.3" stroke-linecap="round"/>`;
  };
  const tip = `<path d="M89 ${b - 38}C90 ${b - 52} 100 ${b - 64} 109 ${b - 58}C103 ${b - 55} 104 ${b - 47} 111 ${b - 38}Z" fill="url(#g-cream)"/><path d="M96 ${b - 42}Q97 ${b - 53} 104 ${b - 57}" fill="none" stroke="#dcc8a2" stroke-width="1.3" stroke-linecap="round"/>`;
  let s = `<g class="cream">${coils.map(coil).join("")}${tip}`;
  if (a.drz) {
    const wave = ([cy, rx, ry], periods) => {
      const span = rx * 1.66;
      const step = span / periods;
      let d = `M${n1(100 - span / 2)} ${n1(cy + 1)}`;
      for (let i = 0; i < periods; i++) d += `q${n1(step / 4)} ${n1(-ry * 0.7)} ${n1(step / 2)} ${n1(-ry * 0.08)}t${n1(step / 2)} ${n1(ry * 0.08)}`;
      return d;
    };
    s += `<path d="${wave(coils[0], 4)}${wave(coils[1], 3)}${wave(coils[2], 2)}" fill="none" stroke="${a.drz}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // places on the cream where a topping can sit: [x, height above the base]
  const spots = [[64, 6], [80, 12], [120, 11], [136, 5], [74, 23], [100, 28], [126, 22], [90, 38], [110, 37], [100, 11]];
  const at = (fn) => spots.map(([x, dy], n) => fn(x, b - dy, n)).join("");
  const chip = (fill, extra = "", size = 1) => at((x, y) => `<path d="M0-3.6C2.6-3.6 4-1 3.4 1.4S.6 3.6-1 3.2S-4 1-3.4-1.4S-2.2-3.6 0-3.6Z" fill="${fill}"${extra} transform="translate(${x} ${y}) rotate(${Math.round(r() * 360)}) scale(${size})"/>`);
  const dust = (fill, n, big = 0) => many(n, () => { const x = 60 + r() * 80; const top = Math.max(2, 56 - Math.abs(x - 100) * 1.05); return `<circle cx="${n1(x)}" cy="${n1(b - r() * top)}" r="${n1(0.8 + r() * (0.8 + big))}" fill="${fill}"/>`; });
  switch (a.topping) {
    case "chips": s += chip("#3b2015"); break;
    case "whitechips": s += chip("#fff6e0", ` stroke="#cfb88c" stroke-width=".9"`); break;
    case "chunks": s += chip("#6b3a1c", "", 1.3); break;
    case "pistachio": s += at((x, y, n) => `<path d="M0-3.4L3.2-1L2.4 3L-2.2 3.2L-3.4-.8Z" fill="${n % 2 ? "#7da548" : "#a9c66a"}" transform="translate(${x} ${y}) rotate(${Math.round(r() * 360)}) scale(1.15)"/>`); break;
    case "peanuts": s += at((x, y) => `<g transform="translate(${x} ${y}) rotate(${Math.round(r() * 180)})"><ellipse rx="4.6" ry="3" fill="#dcb67c"/><path d="M-3.6 0H3.6" stroke="#b08a4e" stroke-width=".9"/></g>`); break;
    case "salt": s += at((x, y) => `<rect x="-1.9" y="-1.9" width="3.8" height="3.8" rx=".6" fill="#fff" stroke="#d9c9a8" stroke-width=".6" transform="translate(${x} ${y}) rotate(${Math.round(r() * 90)})"/>`); break;
    case "shavings": s += at((x, y) => `<path d="M-6 1q6-9 12 0" fill="none" stroke="#3b2015" stroke-width="3" stroke-linecap="round" transform="translate(${x} ${y}) rotate(${Math.round(r() * 360)})"/>`); break;
    case "cookie":
      s += dust("#2b2420", 26, 1.9) + `<g transform="translate(126 ${b - 43}) rotate(18)"><circle cx="3" cy="3.6" r="14" fill="#1f1a17"/><circle cx="1.5" cy="1.8" r="14" fill="#fffaf0"/><circle r="14" fill="#2b2420"/><circle r="10.4" fill="none" stroke="#4d433c" stroke-width="1.5" stroke-dasharray="2 2.6"/><circle r="4.4" fill="none" stroke="#4d433c" stroke-width="1.4"/></g>`;
      break;
    case "biscuit":
      s += `<g transform="translate(124 ${b - 44}) rotate(24)"><rect x="-15" y="-10" width="32" height="20" rx="4.6" fill="#a8672c"/><rect x="-15" y="-11" width="32" height="20" rx="4.6" fill="#cf8e48"/><path d="M-8-5H10M-8 1.4H10" stroke="#a8672c" stroke-width="1.5" stroke-linecap="round"/><path d="M-11-8h24" stroke="#fff" stroke-opacity=".3" stroke-width="1.2" stroke-linecap="round"/></g>`;
      break;
    case "ladyfinger":
      s += dust(COCOA, 32) + `<g transform="translate(126 ${b - 42}) rotate(28)"><rect x="-7.6" y="-22" width="15.2" height="44" rx="7.6" fill="#c9a060"/><rect x="-7.6" y="-23" width="15.2" height="44" rx="7.6" fill="#ecd29c"/>${many(7, (n) => `<circle cx="${n % 2 ? 2.4 : -2.4}" cy="${-16 + n * 5}" r="1" fill="#fff"/>`)}</g>`;
      break;
    case "berries":
      s += [[84, 22, 6, "#3b3a7a"], [116, 24, 5.6, "#3b3a7a"], [100, 12, 6.6, "#c92b47"], [70, 8, 5, "#c92b47"], [130, 8, 5, "#3b3a7a"]]
        .map(([x, dy, rr, c]) => `<circle cx="${x + 0.6}" cy="${b - dy + 1.6}" r="${rr}" fill="#000" fill-opacity=".2"/><circle cx="${x}" cy="${b - dy}" r="${rr}" fill="${c}"/><circle cx="${n1(x - rr * 0.3)}" cy="${n1(b - dy - rr * 0.3)}" r="${n1(rr * 0.26)}" fill="#fff" fill-opacity=".7"/>`).join("");
      break;
    default: break;
  }
  return s + `</g>`;
}

function garnish(kind) {
  const wheel = (rind, flesh) => `<g class="garnish" transform="translate(51 64) rotate(-14)"><circle cx="1.4" cy="2" r="18" fill="#000" fill-opacity=".18"/><circle r="18" fill="${rind}"/><circle r="15.6" fill="#fff5d6"/><circle r="13.8" fill="${flesh}"/><g stroke="#fff5d6" stroke-width="1.5" stroke-linecap="round">${[0, 45, 90, 135].map((d) => `<path d="M-12.6 0H12.6" transform="rotate(${d})"/>`).join("")}</g><circle r="2.1" fill="#fff5d6"/><path d="M-12-9A15 15 0 0 1 2-15" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const carrot = `<path d="M33-1c7-9 14-9 14-3c-3-1-8 1-12 6Z" fill="#4c9a4a"/><path d="M33 1c9-3 16 1 14 6c-3-3-8-4-13-3Z" fill="#62b05c"/><path d="M34-6.4C22-7.4 8-4 0 0C8 4 22 7.4 34 6.4C37.6 3 37.6-3 34-6.4Z" fill="#f07a1a"/><path d="M10-2.4l3 3.2M19-4.4l3 4.4M27-5l2.6 4" fill="none" stroke="#c95c0a" stroke-width="1.1" stroke-linecap="round"/><path d="M6-1.6C14-4.6 24-6 32-5.6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.3" stroke-linecap="round"/>`;
  switch (kind) {
    case "orange": return wheel("#ef7a10", "#ffb23e");
    case "lemon": return wheel("#e0ac1a", "#fbe26a");
    case "apple": return `<g class="garnish" transform="translate(52 70) rotate(-32)"><path d="M-18 0A18 18 0 0 1 18 0Z" fill="#6fae3c"/><path d="M-15.2 0A15.2 15.2 0 0 1 15.2 0Z" fill="#f7f9e0"/><ellipse cx="-3.4" cy="-5" rx="1.3" ry="2.3" fill="#3b2a1a"/><ellipse cx="3.4" cy="-5" rx="1.3" ry="2.3" fill="#3b2a1a"/><path d="M-12-2A13 13 0 0 1-2-12.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/></g>`;
    case "carrot": return `<g class="garnish" transform="translate(28 72) rotate(-16)">${carrot}</g>`;
    case "carrot2": return `<g class="garnish" transform="translate(52 104) rotate(-58) scale(.86)">${carrot}</g>`;
    case "strawberry": return `<g class="garnish" transform="translate(50 64) rotate(-20)"><path d="M1 21C-14 12-18-2-12-11C-6-17 8-17 14-11C20-2 16 12 1 21Z" fill="#000" fill-opacity=".16"/><path d="M0 19C-14 10-18-3-12-12C-6-17 6-17 12-12C18-3 14 10 0 19Z" fill="#e23a4e"/><path d="M-11-11C-6-18-2-14 0-18C2-14 6-18 11-11C5-8-5-8-11-11Z" fill="#4c9a4a"/><g fill="#ffe08a">${[[-6, -3], [5, -2], [-1, 4], [-7, 5], [6, 6], [0, 11]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.4"/>`).join("")}</g><path d="M-9-4C-10 1-8 6-5 10" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/></g>`;
    case "mango": return `<g class="garnish" transform="translate(50 64) rotate(-20)"><rect x="-13" y="-11" width="28" height="26" rx="7" fill="#000" fill-opacity=".16"/><rect x="-14" y="-13" width="28" height="27" rx="7" fill="#f39a16"/><rect x="-14" y="-14" width="28" height="22" rx="7" fill="#ffc83d"/><path d="M-9-8h12" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/></g>`;
    default: return "";
  }
}

function cold(a, uid) {
  const ys = a.cream ? 86 : a.thick || a.scoop || a.slush ? 89 : 98;
  const ws = cw(ys) - 2.6;
  const light = a.seal === "light";
  const ink = light ? "#f6f1e4" : "#1b2a21";
  const r = rng(uid);
  const stops = a.g.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
  const floorW = COLD.wBottom - 2.6;
  const liquid = `M${n1(100 - ws)} ${ys}L${n1(100 - floorW)} ${COLD.bottom - 2.4}${fwd(floorW, COLD.bottom - 2.4)}L${n1(100 + ws)} ${ys}${back(ws, ys)}Z`;
  const cube = (x, y, size, rot, n, op) => `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${op}"><g style="--d:${n}"><rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="5" fill="#fff" fill-opacity=".34" stroke="#fff" stroke-opacity=".75" stroke-width="1.1"/><rect x="${n1(-size / 2 + 4)}" y="${n1(-size / 2 + 4)}" width="${size - 8}" height="${size - 8}" rx="3" fill="#fff" fill-opacity=".16"/><path d="M${n1(-size / 2 + 4.5)} ${n1(-size / 2 + 9)}L${n1(-size / 2 + 9)} ${n1(-size / 2 + 4.5)}" stroke="#fff" stroke-opacity=".95" stroke-width="1.7" stroke-linecap="round"/></g></g>`;
  const within = (n, fn) => many(n, () => fn(n1(54 + r() * 92), n1(ys + 16 + r() * (COLD.bottom - 12 - ys - 16))));
  const strawW = a.thick ? 9 : 7.4;

  // Everything seen through the wall of the cup.
  let inside = "";
  if (a.band) inside += `<path d="M${n1(100 - cw(186))} 186${fwd(cw(186), 186)}V240H${n1(100 - cw(186))}Z" fill="${a.band}"/><path d="M${n1(100 - cw(186))} 186${fwd(cw(186), 186)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  if (a.swirl) inside += `<path d="M44 ${ys + 30}C76 ${ys + 64} 112 ${ys + 12} 156 ${ys + 50}M50 ${ys + 90}C84 ${ys + 116} 122 ${ys + 74} 150 ${ys + 108}" fill="none" stroke="${a.swirl}" stroke-opacity=".42" stroke-width="10" stroke-linecap="round"/><path d="M44 ${ys + 25}C76 ${ys + 59} 112 ${ys + 7} 156 ${ys + 45}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="3" stroke-linecap="round"/>`;
  if (a.marble) inside += `<path d="M40 ${ys + 34}C70 ${ys + 16} 96 ${ys + 62} 124 ${ys + 40}S150 ${ys + 30} 162 ${ys + 44}M44 ${ys + 96}C72 ${ys + 76} 98 ${ys + 118} 126 ${ys + 98}S148 ${ys + 86} 158 ${ys + 96}" fill="none" stroke="${a.marble}" stroke-opacity=".8" stroke-width="8" stroke-linecap="round"/><path d="M46 ${ys + 66}C74 ${ys + 52} 100 ${ys + 86} 150 ${ys + 64}" fill="none" stroke="${a.marble}" stroke-opacity=".55" stroke-width="3.4" stroke-linecap="round"/>`;
  if (a.drips) inside += `<g fill="none" stroke="${a.drips}" stroke-opacity=".88" stroke-width="5.4" stroke-linecap="round">${[[60, 30], [74, 52], [90, 26], [108, 44], [124, 22], [138, 38]].map(([x, len]) => `<path d="M${x} ${ys - 6}V${ys + len}"/>`).join("")}</g>`;
  if (a.speck) inside += `<g fill="${a.speck}" fill-opacity=".5">${within(22, (x, y) => `<circle cx="${x}" cy="${y}" r="${n1(0.9 + r() * 1.5)}"/>`)}</g>`;
  if (a.frost) inside += `<g fill="#fff" fill-opacity=".36">${within(30, (x, y) => `<circle cx="${x}" cy="${y}" r="${n1(0.8 + r() * 1.1)}"/>`)}</g>`;
  if (a.vanilla) inside += `<g fill="#3b2a1a" fill-opacity=".6">${within(30, (x, y) => `<circle cx="${x}" cy="${y}" r="${n1(0.5 + r() * 0.6)}"/>`)}</g>`;
  if (a.seeds) inside += within(15, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="1.7" fill="#2b1a12" stroke="#fdeeb0" stroke-opacity=".8" stroke-width="1" transform="rotate(${Math.round(r() * 180)} ${x} ${y})"/>`);
  if (a.slush) inside += `<g fill="#fff" fill-opacity=".5">${within(44, (x, y) => `<rect x="${x}" y="${y}" width="${n1(2 + r() * 3)}" height="${n1(2 + r() * 2.4)}" rx="1" transform="rotate(${Math.round(r() * 90)} ${x} ${y})"/>`)}</g>`;
  if (a.ice) inside += cube(82, ys + 42, 19, 18, 0, 0.5) + (a.ice > 2 ? cube(121, ys + 36, 17, -22, 1, 0.45) : "");
  if (a.straw) inside += `<path d="M128 80L121 166" stroke="${STRAW}" stroke-opacity=".5" stroke-width="${strawW}" stroke-linecap="round"/>`;

  // The top of the drink, seen from above.
  const face = (attrs) => ell(ys, ws, attrs);
  let top = face(`fill="${a.cap ? FOAM : a.g[0][1]}"`) + (a.cap ? "" : face(`fill="#fff" fill-opacity=".22"`));
  const onFace = (inner) => `<g clip-path="url(#cf-${uid})"><g transform="translate(100 ${ys}) scale(1 ${K})">${inner}</g></g>`;
  if (a.cap === "dust") top += onFace(many(40, () => { const t = r() * 6.283; const d = Math.sqrt(r()) * ws * 0.86; return `<circle cx="${n1(Math.cos(t) * d)}" cy="${n1(Math.sin(t) * d)}" r="${n1(1 + r() * 1.6)}" fill="${COCOA}"/>`; }));
  else if (a.cap) top += onFace(`<g fill="none" stroke="${a.cap}" stroke-width="5" stroke-linecap="round">${[-24, 0, 24].map((d) => `<path d="M${d - 30} 30L${d + 30}-30"/><path d="M${d - 30}-30L${d + 30} 30"/>`).join("")}</g>`);
  if (a.thick) top += onFace(`<path d="M-34 2C-34-26 34-26 34 2C34 22-18 22-18 2C-18-11 12-11 12 2" fill="none" stroke="${a.marble ?? "#fff"}" stroke-opacity="${a.marble ? 0.85 : 0.42}" stroke-width="5.4" stroke-linecap="round"/>`);
  if (a.seeds) top += onFace(many(7, () => { const t = r() * 6.283; const d = Math.sqrt(r()) * ws * 0.7; return `<circle cx="${n1(Math.cos(t) * d)}" cy="${n1(Math.sin(t) * d)}" r="2.6" fill="#2b1a12"/>`; }));
  top += face(`fill="url(#g-vig)"`);
  if (a.slush) top += `<path d="M${n1(100 - ws)} ${ys}C${n1(100 - ws + 6)} ${ys - 30} ${n1(100 + ws - 6)} ${ys - 30} ${n1(100 + ws)} ${ys}${back(ws, ys)}Z" fill="${a.g[0][1]}"/><path d="M${n1(100 - ws)} ${ys}C${n1(100 - ws + 6)} ${ys - 30} ${n1(100 + ws - 6)} ${ys - 30} ${n1(100 + ws)} ${ys}${back(ws, ys)}Z" fill="#fff" fill-opacity=".34"/><g fill="#fff" fill-opacity=".8">${many(26, () => { const x = 100 + (r() - 0.5) * ws * 1.6; const lift = (1 - ((x - 100) / ws) ** 2) * 20; const y = ys + 6 - r() * (lift + 6); return `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(2.4 + r() * 3)}" height="${n1(2 + r() * 2.4)}" rx="1" transform="rotate(${Math.round(r() * 90)} ${n1(x)} ${n1(y)})"/>`; })}</g>`;
  if (a.straw && !a.cream) top += `<path d="M128 80L${n1(128 - (7 * (ys - 80)) / 86)} ${ys}" stroke="${STRAW}" stroke-width="${strawW}"/>`;
  if (a.ice) top += `<g class="ice">${cube(79, ys - 3, 22, -14, 0, 1)}${cube(117, ys - 5, 23, 11, 1, 1)}${a.ice > 2 ? cube(98, ys + 6, 20, 26, 2, 1) : ""}</g>`;

  const strawOut = a.straw
    ? `<g class="straw"><path d="M135 20L128 80" stroke="${STRAW}" stroke-width="${strawW}" stroke-linecap="round"/>${a.straw === "stripe" ? `<path d="M134.5 24L128.4 77" stroke="${CREAM}" stroke-width="${strawW}" stroke-dasharray="5 8"/>` : ""}<path d="M133.2 22L126.4 79" stroke="#fff" stroke-opacity=".34" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="135.1" cy="19.4" rx="${n1(strawW / 2)}" ry="1.6" fill="#174a34" transform="rotate(7 135.1 19.4)"/></g>`
    : "";
  const rim = ell(COLD.top, COLD.wTop, `fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".7" stroke-width="1.8"`) + ell(COLD.top + 0.8, COLD.wTop - 3.6, `fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="1"`) + `<path d="${arc(COLD.top, COLD.wTop, 198, 254)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`;
  // Sauce run over the rim and down the outside: what marks a milkshake.
  const rimDrip = a.rimDrip
    ? `<g fill="none" stroke="${a.rimDrip}" stroke-linecap="round"><path d="${arc(COLD.top, COLD.wTop, 14, 166)}" stroke-width="4.6"/>${[[-48, 9], [-30, 20], [-8, 10], [16, 22], [38, 12]].map(([dx, len]) => { const y = COLD.top + Math.sqrt(1 - (dx / COLD.wTop) ** 2) * COLD.wTop * K; return `<path d="M${100 + dx} ${n1(y)}v${len}" stroke-width="5.6"/>`; }).join("")}</g>`
    : "";
  const scoop = a.scoop
    ? `<ellipse cx="100" cy="${ys - 1}" rx="34" ry="9.6" fill="#f8efdd" fill-opacity=".8"/><circle cx="100" cy="58" r="27" fill="url(#g-ball)"/><path d="M81 49A22 22 0 0 1 98 36" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3.2" stroke-linecap="round"/>` +
      many(18, () => `<circle cx="${n1(82 + r() * 38)}" cy="${n1(38 + r() * 26)}" r="${n1(0.8 + r())}" fill="${COCOA}"/>`)
    : "";
  const mint = a.mint
    ? `<g class="garnish"><g transform="rotate(26 142 70)"><path d="M142 70C131 63 131 50 142 45C153 50 153 63 142 70Z" fill="#3f8f45"/><path d="M142 68V48" stroke="#2c6e33" stroke-width="1.1"/></g><g transform="rotate(-28 134 72)"><path d="M134 72C125 66 125 55 134 51C143 55 143 66 134 72Z" fill="#5fb45f"/><path d="M134 70V53" stroke="#3f8f45" stroke-width="1.1"/></g></g>`
    : "";

  return `<defs><linearGradient id="lg-${uid}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient><clipPath id="cl-${uid}"><path d="${liquid}"/></clipPath><clipPath id="cf-${uid}">${ell(ys, ws, "")}</clipPath></defs>
<ellipse cx="100" cy="${FLOOR + 1}" rx="56" ry="9" fill="url(#g-shadow)"/>
<path d="${liquid}" fill="url(#lg-${uid})"/><g clip-path="url(#cl-${uid})">${inside}</g>${top}
${ornament(cw, 130, 152, 176, 28, ink, light ? "#3a2418" : "#f3ecdc", 0, 0.74)}
<path d="${COLD_BODY}" fill="url(#g-glass)"/><path d="M${100 - COLD.wTop} ${COLD.top}L${100 - COLD.wBottom} ${COLD.bottom}${fwd(COLD.wBottom, COLD.bottom)}L${100 + COLD.wTop} ${COLD.top}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M${n1(100 - cw(214))} 214${fwd(cw(214), 214)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.1"/>
<path d="M55.5 100Q58 152 66.5 208" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/><path d="M63 106Q65 150 71.5 198" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2" stroke-linecap="round"/><path d="M146.5 104L138.6 202" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="3" stroke-linecap="round"/>
${a.cream ? rim + rimDrip + strawOut + cream(82, a, uid) : rim + scoop + strawOut}${(a.garnish ?? []).map(garnish).join("")}${mint}`;
}

/** Inline SVG for one drink. `suffix` keeps gradient ids unique when the same drink is drawn twice. */
export function cupSvg(id, suffix = "") {
  const a = ART[id];
  if (!a) throw new Error(`No illustration defined for "${id}"`);
  const uid = id + suffix;
  return `<svg class="cup cup-${a.k}" viewBox="0 0 200 250" aria-hidden="true" focusable="false">${a.k === "hot" ? hot(a, uid) : cold(a, uid)}</svg>`;
}

/** Wrap a café-supplied single-colour SVG so it replaces the neutral seal on every cup. */
export function markFromSvg(svgSource) {
  const vb = /viewBox="([^"]+)"/.exec(svgSource)?.[1] ?? "0 0 40 40";
  const inner = svgSource.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  return `<symbol id="brand-mark" viewBox="${vb}" fill="currentColor">${inner}</symbol>`;
}

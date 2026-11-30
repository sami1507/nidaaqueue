// Builds the menu page markup from the menu data and the brand layer.
import { ZONES, PICKS, BADGES, SIZES, EXTRAS, CHOICES, AS_OF, allItems } from "./menu.mjs";
import { DESC } from "./descriptions.mjs";
import { cupSvg, cupStyle, defs, markFromSvg } from "./art.mjs";
import brand from "../brand/brand.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** One piece of text in both languages; CSS shows the one that matches <html lang>. */
const t = (ar, en, cls = "") =>
  `<span class="${cls ? cls + " " : ""}when-ar" lang="ar">${esc(ar)}</span><span class="${cls ? cls + " " : ""}when-en" lang="en">${esc(en)}</span>`;

/** Same folding the search box applies in the browser. */
export const norm = (s) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();

const ICON = {
  search: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  pause: `<svg class="i-pause" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg><svg class="i-play" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>`,
  snow: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.6 4.4L12 6.6l2.4-2.2M9.6 19.6l2.4-2.2 2.4 2.2M4.2 10.6l3-.9-.8-3M19.8 13.4l-3 .9.8 3M19.8 10.6l-3-.9.8-3M4.2 13.4l3 .9-.8 3"/></svg>`,
  steam: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 21c-2.6-3 2.6-5.4 0-8.4S9.6 7.2 7 4M12 21c-2.6-3 2.6-5.4 0-8.4S14.6 7.2 12 4M17 21c-2.6-3 2.6-5.4 0-8.4S19.6 7.2 17 4"/></svg>`,
  spark: `<svg class="spark" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2c.9 5.2 2.9 7.1 8 8-5.1.9-7.1 2.8-8 8-.9-5.2-2.9-7.1-8-8 5.1-.9 7.1-2.8 8-8Z"/></svg>`,
  minus: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>`,
  info: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.4v.2"/></svg>`,
};
const ILS = `<svg class="ils" viewBox="0 0 20 16" aria-hidden="true" focusable="false"><use href="#ils"/></svg>`;

const amount = (p) => `<bdi class="amt" dir="ltr">${ILS}${p}</bdi>${t("شيكل", "shekels", "vh")}`;
// The size sits above its price. Where a section mixes sized and unsized drinks, an empty line keeps the prices level.
const priceRow = (prices, pad = false) =>
  `<p class="prices">${prices.map(({ size, price }) => `<span class="price">${size ? t(SIZES[size].ar, SIZES[size].en, "size") : pad ? `<span class="size" aria-hidden="true">&nbsp;</span>` : ""}${amount(price)}</span>`).join("")}</p>`;

/** A product photo in two sizes and two formats. `p` comes from photos/manifest.json through the build. */
export function picture(p, size = "card") {
  const f = p[size] ?? p.card;
  const [w, h] = size === "detail" && p.detail ? [800, 1000] : [400, 500];
  const detail = p.detail ? ` data-detail-webp="${esc(p.detail.webp)}"${p.detail.avif ? ` data-detail-avif="${esc(p.detail.avif)}"` : ""}` : "";
  return `<picture class="photo"${p.concept ? " data-concept" : ""}>${f.avif ? `<source type="image/avif" srcset="${esc(f.avif)}">` : ""}<img src="${esc(f.webp)}" alt="${esc(p.alt?.ar ?? "")}"${p.alt ? ` data-alt-ar="${esc(p.alt.ar)}" data-alt-en="${esc(p.alt.en)}"` : ""} width="${w}" height="${h}" loading="lazy" decoding="async"${detail}></picture>`;
}

/**
 * One drink. When photos/manifest.json has a photo for it, the photo is shown; the drawing stays underneath
 * as the fallback if the file fails to load. `available: false` greys the card and says so.
 */
export function card(it, n = 0, pad = false, photoOf = () => null) {
  const [dAr, dEn] = DESC[it.id];
  const q = norm(`${it.ar} ${it.en} ${it.cat.ar} ${it.cat.en} ${dAr} ${dEn}`);
  const prices = JSON.stringify(it.prices.map((p) => [p.size, p.price]));
  const photo = photoOf(it.id);
  const off = it.available === false;
  const opts = `${it.extras ? ` data-extras="${it.extras.join(",")}"` : ""}${it.choice ? ` data-choice="${it.choice}"` : ""}`;
  const tag = off
    ? `<p class="off">${t("غير متوفر الآن", "Not available now")}</p>`
    : it.badge ? `<p class="badge badge-${it.badge}">${t(BADGES[it.badge].ar, BADGES[it.badge].en)}</p>` : "";
  return `<li class="card${off ? " is-off" : ""}" id="i-${it.id}" data-q="${esc(q)}" data-prices='${prices}'${opts} style="${cupStyle(it.id)};--n:${n}">
<div class="art"><span class="halo"></span>${cupSvg(it.id)}${photo ? picture(photo) : ""}</div>${tag}
<h4 class="name"><button type="button" class="open" aria-haspopup="dialog">${t(it.ar, it.en)}</button></h4><p class="desc" hidden>${t(dAr, dEn)}</p>${priceRow(it.prices, pad)}</li>`;
}

function pick(it, n, photoOf = () => null) {
  const photo = photoOf(it.id);
  return `<li class="pick" data-item="${it.id}" style="${cupStyle(it.id)}"><div class="pick-inner">
<div class="pick-art"><span class="halo"></span>${cupSvg(it.id, "-p")}${photo ? picture(photo) : ""}</div>
<div class="pick-text">${n === 0 ? `<p class="first">${ICON.spark}${t("اختيارنا الأول", "Our first pick")}</p>` : ""}<h3 class="pick-name"><button type="button" class="open" aria-haspopup="dialog">${t(it.ar, it.en)}</button></h3>${priceRow(it.prices)}</div></div></li>`;
}

const countAr = (n) => (n === 1 ? "صنف واحد" : n === 2 ? "صنفان" : n <= 10 ? `${n} أصناف` : `${n} صنفًا`);

/**
 * `overrides`: the owner's saved changes (item id → { prices: { s, l, _ }, available }), when the order server renders the page.
 * The static build passes none and shows the menu file as it is.
 */
export function page({ head, tail, marks = {}, photoOf = () => null, overrides = null }) {
  const items = allItems().map((it) => {
    const o = overrides?.get(it.id);
    if (!o) return it;
    return { ...it, prices: o.prices ? it.prices.map((p) => ({ ...p, price: o.prices[p.size ?? "_"] ?? p.price })) : it.prices, available: o.available ?? it.available };
  });
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  // what the footer may honestly say about the pictures: none yet, some, or all are illustrative and not yet approved
  const conceptCount = items.filter((i) => photoOf(i.id)?.concept).length;
  const pictures = conceptCount === 0 ? null : conceptCount === items.length ? "all" : "some";
  const title = {
    ar: `${brand.name} — قائمة المشروبات${brand.concept ? " (اقتراح تصميم غير رسمي)" : ""}`,
    en: `${brand.name} — Drinks menu${brand.concept ? " (unofficial design concept)" : ""}`,
  };
  // "orders" is false in the static build. The order server switches it on when it serves this page.
  const cfg = { tz: brand.timeZone, hours: brand.hours, title, sizes: SIZES, extras: EXTRAS, choices: CHOICES, orders: false };

  const wordmark = marks.wordmark
    ? `<span class="brand-slot brand-mark-svg" aria-hidden="true">${marks.wordmark}</span>`
    : `<span class="emblem" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="0.1 5.136"/><use href="#brand-mark" x="11" y="11" width="42" height="42" style="--cut:#0e2c22"/></svg></span><span class="brand-slot" aria-hidden="true">${[...brand.name].map((ch, i) => `<span class="l" style="--i:${i}">${esc(ch)}</span>`).join("")}</span>`;

  const chips = `<a class="chip chip-zone" href="#picks">${ICON.spark}${t("اقتراحات", "Picks")}</a>` + ZONES.map((z) =>
    `<a class="chip chip-zone" href="#g-${z.id}">${z.id === "cold" ? ICON.snow : ICON.steam}${t(z.id === "cold" ? "باردة" : "ساخنة", z.id === "cold" ? "Cold" : "Hot")}</a>` +
    z.cats.map((c) => `<a class="chip" href="#c-${c.id}">${t(c.ar, c.en)}</a>`).join("")).join("");

  let n = 0;
  const zones = ZONES.map((z) => {
    const total = z.cats.reduce((s, c) => s + c.items.length, 0);
    return `<section class="zone" data-zone="${z.id}" aria-labelledby="g-${z.id}">
<header class="zone-head" data-enter><h2 class="zone-title" id="g-${z.id}" tabindex="-1">${t(z.ar, z.en)}</h2>
<p class="zone-sub">${t(`${countAr(total)} · ${z.cats.length} أقسام`, `${total} drinks · ${z.cats.length} sections`)}</p>
<span class="belt" aria-hidden="true"><i></i></span></header>
${z.cats.map((c) => `<section class="cat" id="c-${c.id}" tabindex="-1" aria-labelledby="h-${c.id}">
<header class="cat-head" data-enter><h3 id="h-${c.id}">${t(c.ar, c.en)}</h3><span class="count" aria-hidden="true">${c.items.length}</span></header>
<ul class="grid">${c.items.map((it) => card(byId[it.id], n++, c.items.some((x) => x.prices.some((p) => p.size)), photoOf)).join("\n")}</ul></section>`).join("\n")}
</section>`;
  }).join("\n");

  const hours = brand.hoursRows.map((r) =>
    `<div class="hrow" data-days="${r.days.join(",")}"><dt>${t(r.ar, r.en)}<span class="today">${t("اليوم", "Today")}</span></dt><dd>${r.text.map((x) => `<bdi dir="ltr">${x}</bdi>`).join("")}</dd></div>`).join("");

  const asOf = AS_OF.split("-").reverse().join("/");
  const concept = brand.concept;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title.ar)}</title>
<meta name="description" content="قائمة مشروبات ${esc(brand.name)}: مشروبات باردة وساخنة بالأسعار والأحجام.${concept ? " اقتراح تصميم غير رسمي." : ""}">
<meta name="theme-color" content="#0b251c">
${concept ? `<meta name="robots" content="noindex, nofollow">` : ""}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='9' fill='%230b251c'/%3E%3Cg transform='rotate(28 20 20)'%3E%3Cellipse cx='20' cy='20' rx='7.5' ry='11.5' fill='%23e9cf84'/%3E%3Cpath d='M20 9c-4 6 4 16 0 22' fill='none' stroke='%230b251c' stroke-width='2'/%3E%3C/g%3E%3C/svg%3E">
<script>(function(){var d=document.documentElement,l=null;try{l=new URLSearchParams(location.search).get("lang")}catch(e){}try{l=l||localStorage.getItem("menu-lang")}catch(e){}if(l==="en"){d.lang="en";d.dir="ltr"}if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("motion");setTimeout(function(){if(!window.__menuReady)d.classList.remove("motion")},4000)}})();</script>
${head}
</head>
<body>
${defs(marks.cupMark ? markFromSvg(marks.cupMark) : undefined)}
<div class="backdrop" aria-hidden="true"></div>
<a class="skip" href="#menu">${t("تخطَّ إلى القائمة", "Skip to the menu")}</a>

<header class="top">
<div class="top-row">
<div class="lang" role="group" aria-label="اللغة / Language"><button type="button" data-set-lang="ar" aria-pressed="true" lang="ar"><span aria-hidden="true">ع</span><span class="vh">العربية</span></button><button type="button" data-set-lang="en" aria-pressed="false" lang="en"><span aria-hidden="true">EN</span><span class="vh">English</span></button></div>
${concept ? `<p class="concept">${t("اقتراح تصميم · غير رسمي", "Design concept · unofficial")}</p>` : `<span></span>`}
<button type="button" class="icon-btn motion-toggle" id="motion-toggle" aria-pressed="false" aria-label="إيقاف الحركة" data-l10n="aria-label" data-ar="إيقاف الحركة" data-en="Pause motion">${ICON.pause}</button>
</div>
<h1 class="brand"><span class="vh">${esc(brand.name)} — ${t("قائمة المشروبات", "Drinks menu")}</span>${wordmark}</h1>
<a class="status" id="status" href="#info"><span class="dot"></span><span id="status-text" role="status">&nbsp;</span>${ICON.info}</a>
</header>

<main>
<section class="picks" id="picks" tabindex="-1" aria-labelledby="picks-title">
<h2 class="picks-title" id="picks-title">${ICON.spark}${t("اقتراحات اليوم", "Today's picks")}<small>${t(`من اختيار فريق ${brand.nameAr}`, `Chosen by the ${brand.name} team`)}</small></h2>
<ul class="reel" id="reel">${PICKS.map((id, i) => pick(byId[id], i, photoOf)).join("\n")}</ul>
</section>

<nav class="rail" aria-label="أقسام القائمة" data-l10n="aria-label" data-ar="أقسام القائمة" data-en="Menu sections">
<div class="rail-scroll" id="rail">${chips}</div>
<button type="button" class="icon-btn search-btn" id="search-btn" aria-expanded="false" aria-controls="search" aria-label="بحث في القائمة" data-l10n="aria-label" data-ar="بحث في القائمة" data-en="Search the menu">${ICON.search}</button>
<div class="search" id="search" hidden>
<label class="vh" for="q">${t("ابحث في القائمة", "Search the menu")}</label>
<input id="q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="لاتيه، كراميل، عصير…" data-l10n="placeholder" data-ar="لاتيه، كراميل، عصير…" data-en="latte, caramel, juice…">
<p class="search-count" id="search-count" role="status"></p>
</div>
</nav>

<div class="menu" id="menu">
${zones}
<p class="empty" id="empty" hidden>${t("لا يوجد صنف بهذا الاسم. جرّب كلمة أخرى.", "Nothing on the menu matches that. Try another word.")}</p>
</div>
</main>

<footer class="foot" id="info" tabindex="-1">
<div class="foot-in">
<section aria-labelledby="hours-title"><h2 id="hours-title">${t("ساعات العمل", "Opening hours")}</h2><dl class="hours">${hours}</dl></section>
<section aria-labelledby="find-title"><h2 id="find-title">${t("أين تجدنا", "Find us")}</h2>
<p class="addr">${t(brand.address.ar, brand.address.en)}</p>
<p><a class="ig" href="https://www.instagram.com/${esc(brand.instagram)}/" rel="noopener"><span class="vh">${t("إنستغرام", "Instagram")} </span><bdi dir="ltr">@${esc(brand.instagram)}</bdi></a></p></section>
</div>
<p class="fine">${t(`اختر مشروباتك واعرضها للكاشير؛ الاختيارات ليست طلبًا حتى يؤكدها. الأسعار بالشيكل (₪) كما وردت في القائمة الحالية بتاريخ ${asOf}.`, `Pick your drinks and show them to the cashier; picks are not an order until the cashier confirms. Prices in shekels (₪) as listed on the current menu on ${asOf}.`)}</p>
${concept ? `<p class="fine disclaimer">${t(`هذه الصفحة اقتراح تصميم غير رسمي أُعدّ للعرض على إدارة ${brand.name}، وليست قائمتهم الرسمية. ${pictures ? `صور المشروبات ${pictures === "all" ? "" : "بعضها رسوم مؤقتة وبعضها "}توضيحية، وليست صورًا لمنتجات المحل، إلى أن يعتمدها أصحابه أو تُستبدل بصور حقيقية.` : "صور المشروبات رسوم تصوّرية مؤقتة إلى أن تُعتمد صور المنتجات."}`, `This page is an unofficial design concept prepared to show to ${brand.name}'s owners. It is not their official menu. ${pictures ? `The drink pictures are ${pictures === "all" ? "" : "partly placeholder drawings and partly "}illustrative. They are not photos of the café's products until the owners approve them or real photos replace them.` : "The drink pictures are placeholder illustrations until product photos are approved."}`)}</p>` : ""}
</footer>

<dialog class="sheet" id="sheet" closedby="any" aria-labelledby="sheet-title">
<div class="sheet-body">
<form method="dialog" class="sheet-x"><button class="icon-btn" autofocus aria-label="إغلاق" data-l10n="aria-label" data-ar="إغلاق" data-en="Close">${ICON.close}</button></form>
<div class="sheet-art" id="sheet-art"><span class="halo"></span></div>
<p class="photo-note" id="sheet-photo-note" hidden>${t("صورة توضيحية، ليست صورة المنتج في المحل", "Illustrative picture, not a photo of the café's product")}</p>
<p class="badge sheet-badge" id="sheet-badge" hidden></p>
<h2 class="sheet-title" id="sheet-title"></h2>
<p class="sheet-alt" id="sheet-alt"></p>
<p class="sheet-desc" id="sheet-desc"></p>
<fieldset class="sizes" id="sheet-sizes" hidden><legend class="vh">${t("الحجم", "Size")}</legend><div class="seg" id="sheet-seg"></div></fieldset>
<p class="sheet-price" id="sheet-price"></p>
<p class="off sheet-off" id="sheet-off" hidden>${t("غير متوفر الآن", "Not available now")}</p>
<fieldset class="sizes opt" id="sheet-choice" hidden><legend class="opt-legend" id="sheet-choice-legend"></legend><div class="seg" id="sheet-choice-seg"></div></fieldset>
<div class="extras" id="sheet-extras" hidden></div>
<div class="add-row" id="sheet-add-row">
<p class="add-hint" id="sheet-add-hint" role="status"></p>
<div class="qty" role="group" aria-label="الكمية" data-l10n="aria-label" data-ar="الكمية" data-en="Quantity"><button type="button" class="qty-btn" id="qty-minus" aria-label="أقل" data-l10n="aria-label" data-ar="أقل" data-en="Fewer">${ICON.minus}</button><output class="qty-val" id="qty-val">1</output><button type="button" class="qty-btn" id="qty-plus" aria-label="أكثر" data-l10n="aria-label" data-ar="أكثر" data-en="More">${ICON.plus}</button></div>
<button type="button" class="btn btn-gold" id="sheet-add">${t("أضف إلى اختياراتي", "Add to my picks")}<span class="btn-amt" id="sheet-add-total"></span></button>
</div>
</div>
</dialog>

<dialog class="sheet order" id="order" closedby="any" aria-labelledby="order-title">
<div class="sheet-body order-body">
<form method="dialog" class="sheet-x"><button class="icon-btn" aria-label="إغلاق" data-l10n="aria-label" data-ar="إغلاق" data-en="Close">${ICON.close}</button></form>
<section id="order-edit">
<h2 class="order-title" id="order-title" tabindex="-1">${t("اختياراتي", "My picks")}</h2>
<p class="order-note">${t("هذه اختيارات وليست طلبًا بعد؛ الطلب يتأكد عند الكاشير.", "These are picks, not an order yet. The cashier confirms the order.")}</p>
<ul class="lines" id="order-lines"></ul>
<p class="order-empty" id="order-empty" hidden>${t("لم تختر شيئًا بعد.", "Nothing picked yet.")}</p>
<div class="order-foot" id="order-foot">
<p class="order-sum"><span>${t("المجموع", "Total")}</span><strong id="order-total"></strong></p>
<p class="order-unpriced" id="order-unpriced" hidden>${t("المجموع بلا سعر الإضافات؛ يضيفه الكاشير.", "Total without extras; the cashier adds their price.")}</p>
<div class="order-actions"><button type="button" class="btn btn-ghost" id="order-clear">${t("امسح الكل", "Clear all")}</button><button type="button" class="btn btn-gold" id="order-show-btn">${t("اعرض للكاشير", "Show the cashier")}</button></div>
</div>
</section>
<section id="order-show" hidden>
<h2 class="order-title" id="show-title" tabindex="-1">${t("اعرض هذه الشاشة للكاشير", "Show this screen to the cashier")}</h2>
<div class="show-code" id="show-code" hidden><span class="show-code-label">${t("رمز الاختيارات", "Picks code")}</span><bdi class="show-code-val" id="show-code-val" dir="ltr"></bdi></div>
<p class="show-status" id="show-status" role="status"></p>
<ul class="lines lines-show" id="show-lines"></ul>
<p class="order-sum"><span>${t("المجموع", "Total")}</span><strong id="show-total"></strong></p>
<p class="order-unpriced" id="show-unpriced" hidden>${t("المجموع بلا سعر الإضافات؛ يضيفه الكاشير.", "Total without extras; the cashier adds their price.")}</p>
<div class="order-actions"><button type="button" class="btn btn-ghost" id="show-edit">${t("تعديل الاختيارات", "Edit my picks")}</button><button type="button" class="btn btn-ghost" id="show-retry" hidden>${t("أعد المحاولة", "Try again")}</button></div>
</section>
</div>
</dialog>

<div class="selbar" id="selbar" hidden>
<div class="selbar-in">
<button type="button" class="selbar-sum" id="selbar-open" aria-haspopup="dialog"><span class="selbar-count" id="selbar-count">0</span><span class="selbar-text"><span class="selbar-label">${t("اختياراتي", "My picks")}</span><strong class="selbar-total" id="selbar-total"></strong></span></button>
<button type="button" class="btn btn-gold selbar-cta" id="selbar-show" aria-haspopup="dialog">${t("اعرض للكاشير", "Show the cashier")}</button>
</div>
</div>
<a class="track-chip" id="track-chip" hidden></a>
<p class="vh" id="sel-live" role="status"></p>

<script type="application/json" id="cfg">${JSON.stringify(cfg).replace(/</g, "\\u003c")}</script>
${tail}
</body>
</html>
`;
}

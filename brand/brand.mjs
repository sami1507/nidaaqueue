// The brand layer. Everything the café owns lives here, so it can be filled in after they approve.
export default {
  name: "LOCO",
  nameAr: "لوكو",

  // true  → the page carries a visible "unofficial design concept" label and is not indexed.
  // false → set only once the café has approved and the real marks below are in place.
  concept: true,

  // Path (relative to the project root) of the café's own wordmark as a single-colour SVG.
  // null → the name is set as plain text in the header slot.
  wordmarkSvg: null,

  // Path of a single-colour SVG mark to print on every cup.
  // null → a neutral coffee-bean seal is used.
  cupMarkSvg: null,

  instagram: "loco.coffee.official",
  address: { ar: "شارع القدس", en: "Al-Quds Street" },
  timeZone: "Asia/Jerusalem",

  // Opening hours as published on the current menu. 0 = Sunday … 6 = Saturday.
  // Minutes from that day's midnight; an end past 1440 runs into the next day.
  hours: {
    0: [[420, 1380]],
    1: [[420, 1380]],
    2: [[420, 1380]],
    3: [[420, 1380]],
    4: [[420, 1500]],
    5: [[420, 720], [840, 1500]],
    6: [[420, 1380]],
  },
  hoursRows: [
    { days: [6, 0, 1, 2, 3], ar: "السبت – الأربعاء", en: "Saturday – Wednesday", text: ["07:00 – 23:00"] },
    { days: [4], ar: "الخميس", en: "Thursday", text: ["07:00 – 01:00"] },
    { days: [5], ar: "الجمعة", en: "Friday", text: ["07:00 – 12:00", "14:00 – 01:00"] },
  ],
};

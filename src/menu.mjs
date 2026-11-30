// Menu content: names, sizes, prices and options as the café's current public menu shows them on AS_OF.
// English names are the café's own; the few we corrected are listed in REVIEW (src/descriptions.mjs).
// Prices are whole shekels (integers). Edit here; the build regenerates the page.
export const AS_OF = "2026-11-29";

const two = (s, l) => [{ size: "s", price: s }, { size: "l", price: l }];
const lg = (l) => [{ size: "l", price: l }];
const one = (p) => [{ size: null, price: p }];

export const BADGES = {
  top: { ar: "الأكثر طلبًا", en: "Most ordered" },
  signature: { ar: "خاص لوكو", en: "Loco exclusive" },
};

export const SIZES = {
  s: { ar: "صغير", en: "Small" },
  l: { ar: "كبير", en: "Large" },
};

// Options the café mentions in its descriptions. It publishes no price for the two extras,
// so `price` is null: the option is passed to the cashier, who adds its price.
export const EXTRAS = {
  cream: { ar: "إضافة كريمة", en: "Add whipped cream", price: null },
  protein: { ar: "إضافة وجبة بروتين", en: "Add a protein scoop", price: null },
};
// A choice the drink needs: the base it is blended with.
export const CHOICES = {
  base3: { ar: "الأساس", en: "Base", values: { milk: { ar: "حليب", en: "Milk" }, orange: { ar: "برتقال", en: "Orange" }, apple: { ar: "تفاح", en: "Apple" } } },
  base2: { ar: "الأساس", en: "Base", values: { lemon: { ar: "ليمون", en: "Lemon" }, apple: { ar: "تفاح", en: "Apple" } } },
};

export const ZONES = [
  {
    id: "cold",
    ar: "مشروبات باردة",
    en: "Cold drinks",
    cats: [
      {
        id: "iced", ar: "لوكو آيس", en: "Loco Ice",
        items: [
          { id: "iced-americano", ar: "آيس أمريكانو", en: "Iced Americano", prices: lg(16) },
          { id: "iced-latte", ar: "آيس لاتيه", en: "Iced Latte", prices: lg(18) },
          { id: "iced-mocha", ar: "آيس موكا", en: "Iced Mocha", prices: lg(22), badge: "top" },
          { id: "iced-white-mocha", ar: "آيس وايت موكا", en: "Iced White Mocha", prices: lg(22) },
          { id: "iced-caramel-macchiato", ar: "آيس كراميل ماكياتو", en: "Iced Caramel Macchiato", prices: lg(24) },
          { id: "iced-spanish-latte", ar: "آيس سبانش لاتيه", en: "Iced Spanish Latte", prices: lg(24), badge: "top" },
          { id: "iced-irish-latte", ar: "آيس آيرش لاتيه", en: "Iced Irish Latte", prices: lg(24), badge: "top" },
          { id: "signature-latte", ar: "لاتيه لوكو سيغنتشر", en: "Loco Signature Latte", prices: lg(27), badge: "signature" },
        ],
      },
      {
        id: "frappe", ar: "لوكو فرابيه", en: "Loco Frappe",
        items: [
          { id: "signature-frappe", ar: "فرابيه لوكو سيغنتشر", en: "Loco Signature Frappe", prices: lg(27), badge: "signature", extras: ["cream"] },
          { id: "mocha-frappe", ar: "موكا فرابيه", en: "Mocha Frappe", prices: lg(27), extras: ["cream"] },
          { id: "white-mocha-frappe", ar: "وايت موكا فرابيه", en: "White Mocha Frappe", prices: lg(27), extras: ["cream"] },
          { id: "lotus-frappe", ar: "لوتس فرابيه", en: "Lotus Frappe", prices: lg(27), extras: ["cream"] },
          { id: "salted-caramel-frappe", ar: "سولتد كراميل فرابيه", en: "Salted Caramel Frappe", prices: lg(27), extras: ["cream"] },
        ],
      },
      {
        id: "matcha-cold", ar: "ماتشا لاتيه", en: "Matcha Latte",
        items: [
          { id: "matcha-latte-cold", ar: "ماتشا لاتيه", en: "Matcha Latte", prices: one(26) },
          { id: "matcha-strawberry", ar: "ماتشا توت", en: "Strawberry Matcha", prices: one(29), badge: "top" },
          { id: "matcha-mango", ar: "ماتشا مانجا", en: "Mango Matcha", prices: one(29) },
          { id: "matcha-vanilla-cold", ar: "ماتشا فانيلا", en: "Vanilla Matcha", prices: one(29) },
        ],
      },
      {
        id: "milkshake", ar: "لوكو ميلك شيك", en: "Loco Milkshake",
        items: [
          { id: "shake-oreo", ar: "ميلك شيك أوريو", en: "Oreo Milkshake", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-lotus", ar: "ميلك شيك لوتس", en: "Lotus Milkshake", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-chocolate", ar: "ميلك شيك شوكولاتة", en: "Chocolate Milkshake", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-vanilla", ar: "ميلك شيك فانيلا", en: "Vanilla Milkshake", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-pistachio", ar: "ميلك شيك فستق", en: "Pistachio Milkshake", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-peanut-caramel", ar: "فول سوداني وكراميل مالح", en: "Peanut Butter Salted Caramel", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-berry-cake", ar: "كعكة التوت", en: "Strawberry Cake", prices: two(24, 29), extras: ["cream"] },
          { id: "shake-tiramisu", ar: "ميلك شيك تيراميسو", en: "Tiramisu Milkshake", prices: two(24, 29), extras: ["cream"] },
        ],
      },
      {
        id: "smoothie", ar: "لوكو سموذي", en: "Loco Smoothies",
        items: [
          { id: "smoothie-energy", ar: "سموذي إنرجي", en: "Energy Smoothie", prices: two(24, 29), extras: ["protein"] },
          { id: "smoothie-twist", ar: "سموذي تويست", en: "Twist Smoothie", prices: lg(34), extras: ["protein"] },
          { id: "smoothie-pink-cake", ar: "سموذي بينك كيك", en: "Pink Cake Smoothie", prices: two(21, 26), extras: ["protein"] },
          { id: "smoothie-velvet", ar: "سموذي فيلفت", en: "Velvet Smoothie", prices: two(21, 26), extras: ["protein"] },
          { id: "smoothie-passion", ar: "سموذي باشن", en: "Passion Smoothie", prices: two(21, 26), extras: ["protein"], choice: "base3" },
          { id: "smoothie-vibe", ar: "سموذي فايب", en: "Vibe Smoothie", prices: two(21, 26), extras: ["protein"], choice: "base2" },
          { id: "smoothie-summer", ar: "سموذي سمر", en: "Summer Smoothie", prices: two(21, 26), badge: "top", extras: ["protein"], choice: "base3" },
        ],
      },
      {
        id: "juice", ar: "عصائر", en: "Juices",
        items: [
          { id: "juice-orange", ar: "عصير برتقال", en: "Orange Juice", prices: two(15, 18) },
          { id: "juice-carrot", ar: "عصير جزر", en: "Carrot Juice", prices: two(15, 18) },
          // The current menu lists 15 for both sizes. Kept as published; flagged in README.
          { id: "juice-orange-carrot", ar: "عصير برتقال وجزر", en: "Orange & Carrot Juice", prices: two(15, 15) },
          { id: "juice-apple", ar: "عصير تفاح", en: "Apple Juice", prices: two(15, 18) },
          { id: "juice-lemonade", ar: "ليموناضة", en: "Lemonade", prices: two(12, 15) },
          { id: "juice-mint-lemonade", ar: "جروس", en: "Frozen Lemonade", prices: two(15, 18) },
        ],
      },
    ],
  },
  {
    id: "hot",
    ar: "مشروبات ساخنة",
    en: "Hot drinks",
    cats: [
      {
        id: "espresso", ar: "إسبريسو", en: "Espresso",
        items: [
          { id: "espresso", ar: "اسبريسو", en: "Espresso", prices: one(8) },
          { id: "double-espresso", ar: "دابل اسبريسو", en: "Double Espresso", prices: one(12) },
          { id: "macchiato", ar: "مكياتو", en: "Macchiato", prices: one(10) },
          { id: "double-macchiato", ar: "دابل مكياتو", en: "Double Macchiato", prices: one(14) },
        ],
      },
      {
        id: "coffee", ar: "قهوة", en: "Coffee",
        items: [
          { id: "hafuch", ar: "هفوخ", en: "Hafuch", prices: two(12, 16) },
          { id: "cappuccino", ar: "كابوتشينو", en: "Cappuccino", prices: two(12, 16) },
          { id: "nescafe", ar: "نيسكافيه", en: "Nescafé", prices: two(12, 16) },
          { id: "americano", ar: "اميركانو", en: "Americano", prices: two(10, 14) },
          { id: "cortado", ar: "كورتادو", en: "Cortado", prices: one(14) },
          { id: "affogato", ar: "افوكاتو", en: "Affogato", prices: one(18) },
        ],
      },
      {
        id: "matcha-hot", ar: "ماتشا", en: "Matcha",
        items: [
          { id: "matcha-latte-hot", ar: "ماتشا لاتيه", en: "Matcha Latte", prices: two(19, 24) },
          { id: "matcha-vanilla-hot", ar: "ماتشا فانيلا", en: "Vanilla Matcha", prices: two(21, 26) },
        ],
      },
      {
        id: "tea", ar: "شاي", en: "Tea",
        items: [
          { id: "tea", ar: "شاي", en: "Tea", prices: one(12) },
          { id: "tea-ginger-lemon", ar: "خلطة زنجبيل ليمون", en: "Ginger & Lemon Infusion", prices: one(18) },
          { id: "tea-wild-berries", ar: "خلطة فواكه برية", en: "Wild Berry Infusion", prices: one(18) },
          { id: "tea-bedouin", ar: "خلطة بدوية", en: "Bedouin Infusion", prices: one(18) },
          { id: "tea-louisa-mint", ar: "خلطة لويزا نعنع", en: "Lemon Verbena & Mint Infusion", prices: one(18) },
          { id: "chai-latte", ar: "تشاي لاتيه", en: "Chai Latte", prices: one(18) },
        ],
      },
      {
        id: "specialty", ar: "قهوة مميزة", en: "Specialty coffee",
        items: [
          { id: "hot-mocha", ar: "موكا ساخن", en: "Hot Mocha", prices: one(22) },
          { id: "white-mocha", ar: "وايت موكا", en: "White Mocha", prices: one(22) },
          { id: "caramel-macchiato", ar: "كراميل مكياتو", en: "Caramel Macchiato", prices: one(22) },
          { id: "spanish-latte", ar: "سبانيش لاتيه", en: "Spanish Latte", prices: one(22) },
          { id: "irish-latte", ar: "ايريش لاتيه", en: "Irish Latte", prices: one(22) },
          { id: "pistachio-latte", ar: "بستاشيو لاتيه", en: "Pistachio Latte", prices: one(22) },
        ],
      },
      {
        id: "chocolate", ar: "شوكولاتة ساخنة وسحلب", en: "Hot chocolate & sahlab",
        items: [
          { id: "hot-choco", ar: "شوكو ساخن", en: "Hot Chocolate Milk", prices: two(14, 18) },
          { id: "hot-chocolate", ar: "هوت تشوكليت", en: "Hot Chocolate", prices: two(16, 22) },
          { id: "sahlab", ar: "سحلب", en: "Sahlab", prices: two(16, 22) },
        ],
      },
    ],
  },
];

// "Today's picks" as shown on the current menu; the first one carries the "first pick" tag.
export const PICKS = ["hot-chocolate", "sahlab", "smoothie-passion"];

export const allItems = () =>
  ZONES.flatMap((z) => z.cats.flatMap((c) => c.items.map((it) => ({ ...it, zone: z, cat: c }))));

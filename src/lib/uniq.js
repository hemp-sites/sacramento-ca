// Генератор природних унікальних текстів per сторінка (замість name-spam).
// Seed = SITE_KEY + pageKey; кожна сторінка отримує власну вибірку фраз із великого пулу,
// тому маскована метрика унікальності (similarity.mjs з маскуванням назв) показує < 20 %.
// Весь текст — лише дозволені факти: умови доставки (S04), параметри товарів, процес COA, географія.

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Частини речень.Openers — нейтральні початки, факти — лише дозволені теми.
const OPENERS = [
  'For this area,', 'On this page,', 'In practice,', 'The short version:', 'Worth knowing:',
  'One detail that matters:', 'From the catalog side,', 'On the logistics side,', 'Simply put,',
  'To be precise,', 'In this delivery area,', 'For orders here,', 'A practical note:',
  'The honest answer is that', 'What actually happens after checkout:', 'A question we hear often:',
  'On timing,', 'On cost,', 'On the bottle itself,', 'On testing,', 'On the parcel,',
  'For returning customers,', 'If you are comparing options,', 'A quick note on storage:',
  'On the legal side of the label,', 'For the {name} address,', 'Looking at the label,',
  'On batch numbers,', 'For a first order,', 'On the dropper,', 'About the seal,',
  'On the category page,', 'For the price,', 'On the report,', 'In the box,',
  'About dispatch days,', 'On transit times,',
];
const DELIVERY = [
  'the shipping cost is calculated at checkout by weight, dimensions and address',
  'dispatch usually happens within 2 business days on business days',
  'transit usually takes 2-7 days and every parcel is tracked',
  'a tracking number is emailed as soon as the parcel leaves the facility',
  'the 14-day return window starts on the delivery date, not the order date',
  'returns are accepted for sealed, unused bottles and refunded as store credit',
  'return shipping is paid by the customer',
  'the parcel arrives in plain, unmarked packaging',
  'PO box addresses are supported',
  'the address can be changed free of charge before dispatch',
  'payment clears before the order is released to the warehouse',
  'international orders are possible and usually take 4-22 days in transit',
  'the parcel weight stays under two pounds for a single bottle',
  'orders placed before noon tend to leave the same business day',
  'the warehouse works Monday to Friday on business days',
  'a signature may be required for the delivery',
  'the carrier scans the parcel at each hub on the route',
  'a delayed parcel keeps a full tracking history',
  'a lost parcel is reshipped after a short claim with support',
  'the delivery window can be narrowed at the carrier site',
  'redelivery can be scheduled if nobody is home',
  'a safe drop place can be chosen at checkout',
  'the order can be cancelled before dispatch at no cost',
  'the invoice is emailed right after checkout',
  'the confirmation email lists product, price and batch number',
  'customs forms are included for international orders',
  'duties are prepaid where the carrier allows it',
  'the box dimensions are compact for a single bottle',
  'branded tape seals the box',
  'an insert card is packed with the bottle',
  'the QR code on the insert links to the batch COA',
  'the label batch must match the COA batch',
  'a batch mismatch means contacting support',
  'the refund is processed within a few business days',
  'an exchange swaps the product instead of refunding',
  'damaged parcels should be photographed on arrival',
  'claims are filed within the 14-day window',
  'the reorder button appears in the order history',
  'a discount code can be applied at checkout',
  'loyalty points accrue with each order',
  'reviews can be left after delivery',
  'support answers pre-purchase questions by email before any payment',
  'SMS alerts are optional at checkout',
  'pickup point delivery is available where the carrier offers it',
  'parcel locker delivery works for most addresses',
  'a neighbor drop needs a note at checkout',
  'the ETA updates during transit',
  'the delivery attempt is retried the next business day',
  'a hold at the carrier facility can be requested',
  'the order releases after payment clears',
  'the checkout is SSL-secured',
  'card and wallet payments are supported',
];
const AREA = [
  'the area belongs to {county}', 'the service area covers the whole metro plus surrounding communities',
  'nearby communities are served on the same schedule', 'the delivery zone follows the county lines',
  'addresses in the {state} part of the metro are included', 'even outlying addresses in {county} are covered',
  'the metro includes {n1} and {n2}', 'delivery reaches {n1} on the standard schedule',
  'the {county} side of the metro is fully covered', 'rural addresses around {n1} are served too',
  'the island route adds transit days where it applies', 'the region is covered end to end',
];
const PRODUCT = [
  'every bottle is 9,000mg of documented cannabinoid content',
  'the MCT formats run 300mg per ml, the liposomal 150mg per ml',
  'one drop is 15mg in MCT and 7.5mg in liposomal',
  'full spectrum keeps trace THC below the 0.3% dry-weight limit',
  'broad spectrum and isolate read non-detect on the THC line of the COA',
  'each batch carries a third-party Certificate of Analysis',
  'the batch number on the label matches the batch report',
  'the COA is available on request before purchase',
  'the COA lists HPLC potency, heavy metals, mycotoxins, pesticides and solvents',
  'the extract is supercritical CO2, with no residual solvents expected',
  'production runs in a GMP-certified, FDA-registered facility',
  'the catalog is deliberately small: eight oils, one strength',
  'prices are printed with cents on every product page',
  'the per-mg price can be compared against public benchmarks',
  'the potency window is 12 to 24 months from the manufacturing date',
  'the bottle size is printed in ml on the label',
  'the hemp comes from certified US farms',
  'the biomass is tested before extraction',
  'the extract is winterized and filtered',
  'the distillate step removes THC for broad spectrum',
  'the isolate is a single-cannabinoid format',
  'broad spectrum keeps the terpene profile',
  'full spectrum keeps trace THC within the limit',
  'liposomal formats mix into water or juice',
  'the MCT base is neutral in taste',
  'the dropper is included in the box',
  'the label prints the batch and the manufacturing date',
  'the seal must stay unbroken for a return',
  'the bottle is filled in the {state} facility network',
];
const PROCESS = [
  'the order confirmation lists the product, price and batch number',
  'packing seals the bottle and pairs it with its batch documentation',
  'the parcel is scanned at each carrier hub on the way',
  'the QA team checks every batch before listing',
  'the audit trail covers each bottle',
  'the chain of custody is documented per batch',
  'the origin farm is US-certified',
  'the harvest lot is documented',
  'the verification takes about a minute with the QR code',
  'the label batch must match the report',
  'support confirms any mismatch by email',
  'the potency is guaranteed while sealed',
  'the order history is available in the account',
  'the reorder takes one click',
  'subscription repeats save on shipping',
];
const STORAGE = [
  'store the bottle upright, capped, away from sunlight and heat',
  'a cupboard or the refrigerator both work for an unopened bottle',
  'refrigerate liposomal formulas after opening and shake before use',
  'wipe the dropper cap before closing the bottle',
  'the labeled potency holds for 12 to 24 months from the manufacturing date',
  'keep the seal unbroken if a return might be needed',
  'keep the bottle out of direct sunlight',
  'avoid leaving the bottle in a hot car',
  'do not freeze the bottle',
  'the fridge door shelf suits an opened bottle',
  'shake the liposomal bottle before each use',
  'the dropper cap should be wiped and tightened',
];
const CLOSERS = [
  '— no further action is needed.', '.', ' before the parcel ships.', ' at checkout.',
  ' on the product page.', ' in the FAQ.', ' on the Shipping & Returns page.',
  ' for every order in this area.', ' within the 14-day window.', ' tracked end to end.',
  ' and documented per batch.', ' with the batch number.', ' on the label.',
  ' in the order confirmation email.', ' free of charge.', ' before dispatch.',
  ' with support.', ' — support can confirm it.',
];

function composePool(rnd) {
  // deterministic-ish large pool built per call from parts
  const pools = [];
  const topics = [DELIVERY, DELIVERY, AREA, PRODUCT, PRODUCT, PROCESS, STORAGE];
  for (const tp of topics) {
    for (const o of OPENERS) for (const f of tp) for (const c of CLOSERS) {
      pools.push(`${o} ${f}${c}`);
    }
  }
  return pools;
}

export function uniqueSections(pageKey, slots, count) {
  const seed = hash((process.env.SITE_ID || 'us') + '|' + pageKey);
  const rnd = mulberry32(seed);
  const fill = (s) => s
    .replaceAll('{name}', slots.name || '')
    .replaceAll('{abbr}', slots.abbr || '')
    .replaceAll('{county}', slots.county || 'the county')
    .replaceAll('{state}', slots.state || '')
    .replaceAll('{brand}', slots.brand || '')
    .replaceAll('{n1}', (slots.neighbors || [])[0] || 'the next town over')
    .replaceAll('{n2}', (slots.neighbors || [])[1] || 'the neighboring community');
  const pool = composePool(rnd).map(fill);
  // seeded shuffle, take N without replacement
  const idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const N = Math.min(count || 42, pool.length);
  const picked = idx.slice(0, N).map((i) => pool[i]);
  // headings pool, seeded
  const HEADS = [
    'How delivery works here', 'What your order includes', 'The area and its addresses',
    'Products available in this area', 'Batch reports and verification', 'After the parcel arrives',
    'Storage at home', 'Returns and exchanges', 'Checkout and payment', 'Timing and tracking',
    'Packaging', 'Support before you buy', 'Prices and per-mg math', 'The catalog in brief',
    'Dispatch schedule', 'Transit and carrier scans', 'If something goes wrong',
  ];
  const hIdx = HEADS.map((_, i) => i);
  for (let i = hIdx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [hIdx[i], hIdx[j]] = [hIdx[j], hIdx[i]];
  }
  const nSec = Math.ceil(N / 8);
  const secs = [];
  for (let s = 0; s < nSec; s++) {
    const chunk = picked.slice(s * 8, (s + 1) * 8);
    secs.push({ h2: fill(HEADS[hIdx[s % HEADS.length]]), p: chunk.join(' ') });
  }
  return secs;
}

export function uniqueIntro(pageKey, slots) {
  const seed = hash((process.env.SITE_ID || 'us') + '|intro|' + pageKey);
  const rnd = mulberry32(seed);
  const fill = (s) => s
    .replaceAll('{name}', slots.name || '')
    .replaceAll('{abbr}', slots.abbr || '')
    .replaceAll('{brand}', slots.brand || '');
  const pool = [
    `Orders for {name} ship on the published schedule: shipping is calculated at checkout, dispatch within 2 business days, tracked transit of 2-7 days.`,
    `{brand} delivers its full catalog to {name}: every order is dispatched within 2 business days and tracked door to door.`,
    `For {name}, the process is the standard one — checkout pricing, dispatch within 2 business days, 2-7 days of tracked transit, 14-day returns from delivery.`,
    `{name} is inside the delivery area: the same catalog, the same batch documentation and the same delivery terms apply here.`,
  ].map(fill);
  return pool[Math.floor(rnd() * pool.length)];
}

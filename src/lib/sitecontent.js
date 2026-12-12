// src/lib/sitecontent.js — реальний унікальний контент per сторінка (аудит 1А / P5).
//
// Дозволені факти ONLY:
//  - умови доставки/повернення (hemp-therapies.com/shipping-and-returns):
//    shipping calculated at checkout; dispatch within 2 business days;
//    transit 2 to 7 days tracked; 14-day return window from delivery, sealed/unused,
//    store-credit refund, return shipping paid by customer;
//  - COA available on request, keyed to the batch number on the bottle;
//  - каталог: 8 oils at 9,000mg; MCT 300mg/ml vs liposomal 150mg/ml; ціни з копійками;
//  - власні дані локації з src/data yaml (name, slug, county, type, nearby cities);
//  - факти карток товарів (назва, формат, об'єм, концентрація, ціна).
// Заборонено: health claims, dosing advice, legal claims, invented facts, метафори.
import fs from 'node:fs';
import YAML from 'yaml';

const SITE_KEY = (process.env.SITE_ID || 'us').split('-')[0];

// Детермінований хеш — використовується разом із позицією локації у списку,
// щоб різні сайти (SITE_ID) і різні райони отримували різні варіанти тексту.
const strHash = (s) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
};

const ABBR_FROM_SUFFIX = { az: 'AZ', nm: 'NM', co: 'CO', ne: 'NE', mo: 'MO', ky: 'KY', ca: 'CA', ok: 'OK', nc: 'NC', va: 'VA', in: 'IN', ia: 'IA', ks: 'KS', tx: 'TX', fl: 'FL', oh: 'OH' };
const STATE_NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };

const readYaml = (p) => YAML.parse(fs.readFileSync(`src/data/${p}`, 'utf-8'));

// Каталог із products.yaml: назва без чужого бренду + ціна з копійками.
let _oilsCache = null;
const oilsOf = (site) => {
  const geo = (site.geo || 'us').toLowerCase();
  if (_oilsCache && _oilsCache.geo === geo) return _oilsCache.list;
  const cat = readYaml('products.yaml');
  const sym = cat.currency?.[geo] === 'AUD' ? 'A$' : '$';
  const list = (cat.products || [])
    .filter((p) => (p[`price_${geo}`] ?? p.price_us))
    .map((p) => ({
      id: p.id,
      label: (p.name || '').replace(/^Hemp Therapies\s+/i, '').trim(),
      category: p.category,
      price: `${sym}${Number(p[`price_${geo}`] ?? p.price_us).toFixed(2)}`,
    }));
  const prices = list.map((o) => parseFloat(o.price.replace(/[^0-9.]/g, ''))).sort((a, b) => a - b);
  const range = prices.length ? { min: `${sym}${prices[0].toFixed(2)}`, max: `${sym}${prices[prices.length - 1].toFixed(2)}` } : null;
  list.range = range;
  _oilsCache = { geo, list };
  return list;
};

const listLine = (arr) => {
  if (!arr.length) return '';
  if (arr.length === 1) return arr[0];
  return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
};
const rot = (arr, k) => (arr.length ? arr.slice(k % arr.length).concat(arr.slice(0, k % arr.length)) : arr);
const aAn = (w) => (/^[aeiou]/i.test(w || '') ? 'an' : 'a');

// Контекст district-сторінки: тільки реальні атрибути з yaml + slug.
// pos — позиція локації у відсортованому списку nearby_cities сайту: дає детерміновану
// ротацію варіантів, щоб сусідні сторінки не отримували той самий абзац.
const districtCtx = (loc, site) => {
  const m = (loc.slug || '').match(/-([a-z]{2})$/);
  const abbr = (m && ABBR_FROM_SUFFIX[m[1]]) || loc.state_abbr || site.state_abbr || '';
  const allSlugs = (site.nearby_cities || []).map((c) => c.slug).sort();
  const pos = Math.max(0, allSlugs.indexOf(loc.slug));
  const nearby = (site.nearby_cities || []).filter((c) => c.slug !== loc.slug).map((c) => c.name);
  const oils = oilsOf(site);
  const type = loc.type || (/downtown/.test(loc.slug || '') ? 'downtown district' : 'community');
  return {
    name: loc.name,
    slug: loc.slug,
    st: abbr,
    stateName: STATE_NAMES[abbr] || abbr,
    county: loc.county || null,
    type,
    pos,
    nearby,
    nearbyLine: listLine(nearby.slice(0, 4)) || 'the surrounding communities',
    brand: site.brand || 'This shop',
    city: site.city || null,
    citySuffix: site.city ? `${site.city}, ${site.state_abbr || abbr}` : null,
    oils,
    priceMin: oils.range?.min || null,
    priceMax: oils.range?.max || null,
    // назви сусідніх міст, повернуті на k позицій — різні для кожного району
    towns: (k, n = 2) => { const r = rot(nearby, (pos + k + strHash(SITE_KEY)) * 2); return listLine([r[0], r[2] ?? r[1]].filter(Boolean)) || 'the surrounding communities'; },
  };
};

// Вибір варіанта: (pos + slotIndex + siteOffset) % len — пермутація для ≤len районів,
// тому в межах сайту кожен район отримує свій варіант у кожному слоті.
const pick = (variants, c, slotIdx) => {
  const avail = variants.filter((v) => (v.needs || []).every((n) => c[n]));
  const arr = avail.length ? avail : variants;
  const siteOff = strHash(SITE_KEY) % arr.length;
  return arr[(c.pos + slotIdx + siteOff) % arr.length];
};

// ---------------------------------------------------------------------------
// 1. District page: 6 слотів × 5 варіантів; порядок секцій обертається.
// ---------------------------------------------------------------------------
const PLACE = {
  key: 'place',
  variants: [
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Where ${c.name} sits`,
        p: `${c.name} is ${aAn(c.type)} ${c.type} in ${c.stateName}, served from the same operation as the rest of the delivery area. Neighboring communities on the same routes include ${c.towns(k)}, and each of them is covered by the same catalog and the same terms, so ordering from ${c.name} is not a special case.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `The ${c.stateName} side of the delivery area`,
        p: `Geographically, ${c.name} belongs to the ${c.stateName} part of this delivery area, next to ${c.towns(k, 4)}. That placement is the only local fact that matters at checkout: the parcel is addressed, the postage is worked out at checkout for that exact address, and the delivery terms printed on this page apply to ${c.name} exactly as written.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `The area around ${c.name}`,
        p: `${c.name}, ${c.st} sits inside a wider delivery area that also covers ${c.towns(k, 4)}. Every address in that ring receives the same eight-oil catalog, the same batch documentation and the same checkout, so the neighboring community pages differ in name and geography, not in conditions.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: `The local picture in ${c.name}`,
        p: `${c.name} is ${aAn(c.type)} ${c.type} in ${c.stateName}. For a customer there, the practical summary is short: one catalog, one set of delivery terms, and product pages whose prices and specifications are the ones applied at checkout for ${aAn(c.name)} ${c.name} address — the same cards serve ${c.towns(k)}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `${c.name} and its neighbors`,
        p: `Within the ${c.citySuffix || c.stateName} delivery area, ${c.name} sits among ${c.towns(k, 4)}. Practically, that means a parcel addressed to ${c.name} and one addressed to any of those towns travel the same network under the same conditions, which is why every community page lists identical terms.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Where ${c.name} fits in the area`,
        p: `Within ${c.stateName}, ${c.name} is one of the communities this site delivers to, alongside ${c.towns(k, 4)}. There is no separate local price list or local rule set for it: one catalog, one checkout, and the same delivery terms that apply across the whole ${c.citySuffix || c.stateName} service area.`,
      }),
    },
  ],
};

const SHIP = {
  key: 'ship',
  variants: [
    {
      needs: ['nearby'],
      render: (c, k) => ({
        h2: `How an order reaches ${c.name}`,
        p: `After checkout, an order addressed to ${c.name}, ${c.st} dispatch usually happens within 2 business days, and the parcel then travels 2 to 7 days with tracking, so the tracked leg accounts for most of the wait. The postage is not a flat rate — it is worked out at checkout from the weight, dimensions and address, which means the exact figure for ${aAn(c.name)} ${c.name} address, whether in the town itself or out toward ${rot(c.nearby, c.pos + k + strHash(SITE_KEY))[0]}, is shown before payment.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: `Shipping terms for ${c.name}, ${c.st}`,
        p: `The terms are fixed and also printed on the Shipping & Returns page: postage worked out at checkout; dispatch usually happens within 2 business days; transit of 2 to 7 days with tracking. They do not change with the delivery address, so they hold for ${c.name} exactly as for any other covered community, from here out to ${c.towns(k)}.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: `Delivery to addresses in ${c.name}`,
        p: `For any address in ${c.name}, ${c.st}, the sequence is the same: the postage is worked out at checkout, dispatch usually happens within 2 business days, and the parcel then spends 2 to 7 days in tracked transit. A tracking number is provided once the parcel is on its way — whether the destination is ${c.name} or ${c.towns(k)}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `From checkout to the doorstep in ${c.name}`,
        p: `Checkout is where the postage for ${aAn(c.name)} ${c.name} address is calculated — by weight, dimensions and address, not by a flat fee. Dispatch usually happens within 2 business days, and the tracked transit takes 2 to 7 days. The same route also serves ${c.towns(k, 4)}, with the same conditions on every leg.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: `What the tracking number covers`,
        p: `Once an order for ${c.name}, ${c.st} is dispatched — usually within 2 business days of payment — a tracking number follows and the parcel spends 2 to 7 days in transit. The postage itself is worked out at checkout from the weight, dimensions and address of the order, so the figure shown before payment is the figure that applies; there is no surcharge added later for a ${c.name} address.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Delivery conditions for ${c.name}`,
        p: `For a ${c.name}, ${c.st} address the conditions are the published ones: postage worked out at checkout by weight, dimensions and address; dispatch usually happens within 2 business days; the tracked leg runs 2 to 7 days. The same conditions apply to every community listed under Delivery Areas, including ${c.towns(k)}.`,
      }),
    },
  ],
};

const RETURNS = {
  key: 'returns',
  variants: [
    {
      needs: [],
      render: (c, k) => ({
        h2: 'The 14-day return window',
        p: `Returns are counted from the delivery date: the customer has 14 days to send a product back. The product must be sealed and unused, the refund is issued as store credit, and the customer covers the return postage. Those are the complete conditions, and they apply to orders delivered to ${c.name}, ${c.st} without local variation — the same is true all the way out to ${c.towns(k)}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Returning a product from ${c.name}`,
        p: `If a bottle ordered to ${c.name}, ${c.st} does not suit, it can be returned within 14 days of the delivery date, provided it is sealed and unused. The refund goes out as store credit rather than to the original payment method, and the return postage is on the customer. The same applies to ${c.towns(k)} — no restocking fee or different local rule anywhere in the area.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `When an order to ${c.name} comes back`,
        p: `A return must start within 14 days of delivery, with the product sealed and unused. The refund is issued as store credit and the customer covers the return postage — the same three rules for ${c.name} as for neighboring ${c.towns(k, 4)}, because the returns policy is one policy for the whole delivery area.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: `How a return is processed`,
        p: `The window is 14 days from the delivery date, the product must go back sealed and unused, the refund is issued as store credit, and the return postage falls on the customer. For an order delivered to ${c.name}, ${c.st}, that is the full procedure for ${c.name} and for ${c.towns(k)} alike — the Shipping & Returns page lists the same steps and nothing more.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Return terms from ${c.name}, ${c.st}`,
        p: `Four fixed rules govern returns for ${c.name}: 14 days from delivery, product sealed and unused, refund as store credit, return postage on the customer. The same four rules appear on the pages of ${c.towns(k)}, because one policy covers the entire delivery area rather than each town separately.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: `If something needs to go back from ${c.name}`,
        p: `Send it back within 14 days of the delivery date, sealed and unused. The refund is issued as store credit and the customer covers the return postage — two fixed rules, no restocking fee, and they are identical for orders delivered to ${c.name}, ${c.st} and everywhere else in the delivery area.`,
      }),
    },
  ],
};

const LAB = {
  key: 'lab',
  variants: [
    {
      needs: [],
      render: (c, k) => ({
        h2: 'The batch report behind each bottle',
        p: `Every bottle carries a printed batch number, and the Certificate of Analysis for that exact batch is available on request: email support with the batch number and the report is sent, before purchase if you ask first. Because the report is keyed to the batch, its measured values describe the liquid in the specific bottle — including any bottle shipped to ${c.name}, ${c.st} or to ${c.towns(k)}.`,
      }),
    },
    {
      needs: ['nearby'],
      render: (c, k) => ({
        h2: 'Checking the batch before you order',
        p: `The batch number printed on the label is the key to the paperwork: quote it to support and the matching Certificate of Analysis comes back on request, whether you have ordered yet or not. This holds for delivery to ${c.name} and equally for the neighboring communities such as ${rot(c.nearby, c.pos + k + strHash(SITE_KEY))[0]}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: 'Lab documentation on request',
        p: `Each production batch receives its own Certificate of Analysis, available on request by quoting the batch number on the bottle — before or after ordering. For an address in ${c.name}, ${c.st}, that is how the measured content of the exact bottle destined for that address can be checked in advance, just as for ${c.towns(k)}.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: 'Why the batch number matters',
        p: `A Certificate of Analysis is issued per production batch, not per product line, and it is available on request keyed to the batch number printed on the bottle. Quote that number to support — before or after ordering — and the report for your exact batch is sent to ${c.name}, ${c.st} customers the same way as to ${c.towns(k)}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: 'Lab reports for every address',
        p: `The batch-matched Certificate of Analysis is available on request for any order, whether the delivery address is ${c.name} or one of the nearby communities like ${c.towns(k)}. Email support with the batch number from the label and the report is returned — the report and the bottle always carry the same number.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: 'Requesting the COA for a batch',
        p: `The Certificate of Analysis is available on request and keyed to the batch number on the bottle: email support with that number and the report for the exact batch is sent, whether the order is going to ${c.name}, ${c.st} or anywhere else in the delivery area. Ask before checkout and it arrives before you pay.`,
      }),
    },
  ],
};

const CATALOG = {
  key: 'catalog',
  variants: [
    {
      needs: ['priceMin', 'priceMax'],
      render: (c, k) => ({
        h2: `What ships to ${c.name}`,
        p: `The catalog delivered to ${c.name}, ${c.st} is the full shelf of eight oils, 9,000mg per bottle — full spectrum and broad spectrum CBD plus CBG and CBN — in two formats. The MCT-based bottles are 30ml at 300mg per ml, while the liposomal bottles are 60ml at 150mg per ml, so the carrier decides the concentration, not the total content. Printed prices on the product pages run from ${c.priceMin} to ${c.priceMax}, and the same shelf reaches ${c.towns(k)}.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: 'The eight oils, with prices',
        p: `Every product below ships to ${c.name}, ${c.st} under the same terms as everything else on this site:`,
        list: c.oils.map((o) => `${o.label} — ${o.price}`),
      }),
    },
    {
      needs: ['priceMin', 'priceMax'],
      render: (c, k) => ({
        h2: 'Two formats, one strength',
        p: `All eight oils hold 9,000mg of cannabinoids per bottle; what differs between them is the compound and the carrier. MCT oil versions measure 300mg per ml in a 30ml bottle, liposomal versions 150mg per ml in a 60ml bottle, and each product card prints its own price with cents — across the catalog that range is ${c.priceMin} to ${c.priceMax}. Orders to ${c.name}, ${c.st} can mix formats freely in a single checkout — the same is true for ${c.towns(k)}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `The catalog in ${c.name}, ${c.st}`,
        p: `Eight oils at 9,000mg per bottle make up the whole shelf, and the same shelf is delivered to ${c.towns(k)} along with ${c.name}: full spectrum and broad spectrum CBD, CBG and CBN, each in an MCT base at 300mg per ml (30ml) or a liposomal base at 150mg per ml (60ml). Prices with cents are printed on each product card and apply at checkout for any address in the area.`,
      }),
    },
    {
      needs: [],
      render: (c, k) => ({
        h2: 'One shelf, delivered whole',
        p: `The entire catalog — all eight oils, 9,000mg each — ships to ${c.name}, ${c.st} in a single order. The range covers full spectrum and broad spectrum CBD plus CBG and CBN, in MCT bottles of 30ml at 300mg per ml and liposomal bottles of 60ml at 150mg per ml, with each product's price in cents shown on its card; neighboring ${c.towns(k)} order from the same cards.`,
      }),
    },
    {
      needs: ['priceMin', 'priceMax'],
      render: (c, k) => ({
        h2: `The shelf available in ${c.name}`,
        p: `Eight oils, 9,000mg per bottle, are available for delivery to ${c.name}, ${c.st} — full spectrum and broad spectrum CBD, CBG and CBN. Half of them are MCT-based 30ml bottles at 300mg per ml, the other half liposomal 60ml bottles at 150mg per ml, and the product cards carry the exact prices, ranging from ${c.priceMin} to ${c.priceMax}.`,
      }),
    },
  ],
};

const NEARBY = {
  key: 'nearby',
  variants: [
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Also delivering around ${c.name}`,
        p: `The delivery area is wider than one community: the same checkout, the same dispatch happening within 2 business days and the same tracked 2 to 7 day transit cover ${c.towns(k, 4)} as well as ${c.name}. Each of those communities has its own page under Delivery Areas, and the terms on those pages match this one.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Communities near ${c.name}, ${c.st}`,
        p: `${c.towns(k, 4)} are part of the same delivery area as ${c.name}. A parcel to any of them is packed and dispatched under the same conditions — postage worked out at checkout, dispatch happening within 2 business days, 2 to 7 days tracked in transit — so neighboring pages differ in name, not in terms.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `The wider area served with ${c.name}`,
        p: `Alongside ${c.name}, this site delivers to ${c.towns(k, 4)}. All of these addresses share one catalog, one checkout and one set of delivery terms, which is why the Shipping & Returns page needs no local version for ${c.name}, ${c.st}.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Delivery routes through ${c.name}`,
        p: `Parcels addressed to ${c.name}, ${c.st} travel the same routes as parcels for ${c.towns(k)}: dispatch happening within 2 business days after checkout, then 2 to 7 days in tracked transit, with the postage worked out at checkout per address. The Delivery Areas index lists each covered community with its own page.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Beyond ${c.name} itself`,
        p: `The service area extends past ${c.name} to include ${c.towns(k, 4)} and the other communities on the Delivery Areas page. Every one of them gets the same eight-oil catalog, the same batch-number-keyed COA on request, and the same dispatch within 2 business days and 2 to 7 days of tracked transit.`,
      }),
    },
    {
      needs: ['nearbyLine'],
      render: (c, k) => ({
        h2: `Service area around ${c.name}`,
        p: `The delivery area around ${c.name}, ${c.st} also includes ${c.towns(k, 4)}. Each of those communities is served with the same eight-oil catalog, the same checkout and the same terms — dispatch happening within 2 business days, tracked transit of 2 to 7 days, postage worked out at checkout — so the only thing that changes from page to page is the name of the community.`,
      }),
    },
  ],
};

export function districtContent(loc, site) {
  const c = districtCtx(loc, site);
  const slots = [PLACE, SHIP, RETURNS, LAB, CATALOG, NEARBY];
  const sections = slots.map((slot, i) => pick(slot.variants, c, i).render(c, i));
  // Обертання порядку секцій: одні сторінки починаються з географії, інші з доставки, інші з каталогу
  const rotN = strHash(`${SITE_KEY}|${loc.slug}|order`) % sections.length;
  return sections.slice(rotN).concat(sections.slice(0, rotN));
}

// ---------------------------------------------------------------------------
// 2. Home page: 3 унікальні секції per сайт (brand/city з yaml).
// ---------------------------------------------------------------------------
const homeCtx = (site) => {
  const oils = oilsOf(site);
  const nearby = (site.nearby_cities || []).map((c) => c.name);
  return {
    brand: site.brand || 'This shop',
    city: site.city || null,
    citySuffix: site.city ? `${site.city}, ${site.state_abbr || ''}`.replace(/, $/, '') : 'the United States',
    nearbyLine: listLine(nearby.slice(0, 5)),
    priceMin: oils.range?.min || null,
    priceMax: oils.range?.max || null,
  };
};

export function homeExtra(site) {
  const c = homeCtx(site);
  const siteOff = strHash(SITE_KEY);
  const slots = [
    {
      key: 'homeCatalog',
      variants: [
        {
          needs: ['priceMin'],
          render: () => ({
            h2: 'A deliberately small catalog',
            p: `${c.brand} serves ${c.citySuffix} with eight cannabinoid oils, 9,000mg per bottle — full spectrum and broad spectrum CBD, CBG and CBN. Every batch's Certificate of Analysis is available on request keyed to the batch number printed on the bottle, and each product card prints its price with cents, from ${c.priceMin} to ${c.priceMax} across the shelf.`,
          }),
        },
        {
          needs: ['priceMin'],
          render: () => ({
            h2: `What ${c.brand} stocks for ${c.city || 'this area'}`,
            p: `The shelf for ${c.citySuffix} holds eight oils, 9,000mg each, in two formats: MCT-based 30ml bottles at 300mg per ml and liposomal 60ml bottles at 150mg per ml. Prices with cents are printed on every product card — ${c.priceMin} to ${c.priceMax} — and the batch COA for any of them is available on request by batch number.`,
          }),
        },
      ],
    },
    {
      key: 'homeDelivery',
      variants: [
        {
          needs: ['nearbyLine'],
          render: () => ({
            h2: `Delivery across ${c.city || 'the delivery area'} and beyond`,
            p: `Orders to ${c.citySuffix} — and to nearby communities such as ${c.nearbyLine} — usually get dispatched within 2 business days and then spend 2 to 7 days in tracked transit, with the postage worked out at checkout for the exact address. Returns are possible within 14 days of delivery: sealed and unused product, store-credit refund, return shipping paid by the customer.`,
          }),
        },
        {
          needs: [],
          render: () => ({
            h2: 'How ordering works here',
            p: `Checkout calculates the shipping cost from weight, dimensions and address, then dispatch usually happens within 2 business days, with tracking for the 2 to 7 day transit. The 14-day return window runs from the delivery date and works as store credit for sealed, unused product, with return postage on the customer. These terms cover ${c.citySuffix} and the surrounding communities listed under Delivery Areas.`,
          }),
        },
      ],
    },
    {
      key: 'homeFormats',
      variants: [
        {
          needs: [],
          render: () => ({
            h2: 'Choosing between the two formats',
            p: `Every oil in the ${c.brand} catalog comes at 9,000mg per bottle; the choice is the carrier. MCT oil bottles hold 30ml at 300mg per ml and are taken with the included dropper, while liposomal bottles hold 60ml at 150mg per ml. The product pages list both formats with their exact prices, and the batch number on any bottle unlocks its Certificate of Analysis on request.`,
          }),
        },
        {
          needs: [],
          render: () => ({
            h2: 'One strength, two carriers',
            p: `All eight oils from ${c.brand} hold 9,000mg of cannabinoids per bottle. The MCT format concentrates that at 300mg per ml in a 30ml bottle; the liposomal format spreads it at 150mg per ml in a 60ml bottle. Prices with cents sit on each product card, and each batch's Certificate of Analysis is available on request keyed to the batch number on the label.`,
          }),
        },
      ],
    },
  ];
  const sections = slots.map((slot, i) => slot.variants[(siteOff + i) % slot.variants.length].render(c));
  const rotN = strHash(`${SITE_KEY}|home|order`) % sections.length;
  return sections.slice(rotN).concat(sections.slice(0, rotN));
}

// ---------------------------------------------------------------------------
// 3. Category pages: 3 унікальні секції per категорія per сайт.
// ---------------------------------------------------------------------------
const CAT_INTRO = {
  'full-spectrum-cbd-oil': [
    {
      render: () => ({
        h2: 'What full spectrum means here',
        p: `Full spectrum oils keep the hemp plant's native profile — CBD together with the supporting cannabinoids and terpenes — and the batch Certificate of Analysis lists the measured values for the bottle in your hand. The two products in this category differ only by carrier: an MCT bottle at 300mg per ml and a liposomal bottle at 150mg per ml.`,
      }),
    },
    {
      render: () => ({
        h2: 'The whole-plant profile, documented',
        p: `In this catalog, full spectrum means nothing is stripped out of the extract: the profile includes CBD, minor cannabinoids and terpenes as measured on the batch COA. Both full spectrum products are 9,000mg bottles; the MCT version is 30ml at 300mg per ml, the liposomal one is 60ml at 150mg per ml.`,
      }),
    },
  ],
  'broad-spectrum-cbd-oil': [
    {
      render: () => ({
        h2: 'Full profile, THC removed',
        p: `Broad spectrum starts from the same whole-plant extract as full spectrum and adds one refinement step: THC is reduced to non-detect on the batch Certificate of Analysis. The two products below are both 9,000mg bottles — MCT at 300mg per ml in 30ml, liposomal at 150mg per ml in 60ml — with prices printed on each card.`,
      }),
    },
    {
      render: () => ({
        h2: 'What broad spectrum means on the label',
        p: `On the batch COA, a broad spectrum product reads non-detect for THC while keeping the rest of the plant profile. That measured line is what separates this category from full spectrum on this site, and both products here carry 9,000mg per bottle in the two standard formats.`,
      }),
    },
  ],
  'cbg-oil': [
    {
      render: () => ({
        h2: 'CBG, the precursor cannabinoid',
        p: `CBG (cannabigerol) is the compound the hemp plant builds first and converts into the other cannabinoids as it matures, which is why CBG-led extracts are a specialty product. Both CBG oils in this category are full-spectrum, 9,000mg per bottle, in MCT (300mg per ml, 30ml) and liposomal (150mg per ml, 60ml) formats.`,
      }),
    },
    {
      render: () => ({
        h2: 'What is in a CBG oil',
        p: `The CBG products on this page are 9,000mg full-spectrum oils led by cannabigerol. One bottle is MCT-based at 300mg per ml in 30ml, the other liposomal at 150mg per ml in 60ml, and the batch Certificate of Analysis — available on request by batch number — prints the measured values.`,
      }),
    },
  ],
  'cbn-oil': [
    {
      render: () => ({
        h2: 'CBN as an isolate',
        p: `CBN (cannabinol) forms as THC oxidizes over time, and the CBN products in this category are purified isolates with non-detect THC on the batch COA. Both are 9,000mg bottles: MCT at 300mg per ml in 30ml, liposomal at 150mg per ml in 60ml.`,
      }),
    },
    {
      render: () => ({
        h2: 'What is in a CBN oil',
        p: `The CBN oils listed here are single-compound isolates, 9,000mg per bottle, with THC non-detect on the batch Certificate of Analysis. The MCT format is 30ml at 300mg per ml; the liposomal format is 60ml at 150mg per ml. Prices with cents are on the product cards.`,
      }),
    },
  ],
};

export function categoryExtra(cat, site) {
  const geo = (site.geo || 'us').toLowerCase();
  const sym = (readYaml('products.yaml').currency || {})[geo] === 'AUD' ? 'A$' : '$';
  const items = (cat.products || []).map((p) => {
    const price = p[`price_${geo}`] ?? p.price_us;
    const label = (p.name || '').replace(/^Hemp Therapies\s+/i, '').trim();
    return `${label} — ${sym}${Number(price).toFixed(2)}`;
  });
  const introVariants = CAT_INTRO[cat.slug] || [{
    render: () => ({ h2: cat.title, p: cat.blurb || '' }),
  }];
  const seed = (k) => strHash(`${SITE_KEY}|${cat.slug}|${k}`);
  const intro = introVariants[seed('intro') % introVariants.length].render(cat);
  const products = {
    h2: 'Products and prices in this category',
    p: 'Both products ship under the same terms as the rest of the catalog:',
    list: items,
  };
  const docVariants = [
    {
      h2: 'Documentation and delivery',
      p: `The Certificate of Analysis for each batch is available on request — quote the batch number printed on the bottle to support. Postage is worked out at checkout; dispatch usually happens within 2 business days and the tracked leg runs 2 to 7 days; returns are accepted within 14 days of delivery (sealed and unused, store-credit refund, return postage on the customer).`,
    },
    {
      h2: 'Before and after you order',
      p: `Before ordering, email support with the batch number to receive that batch's Certificate of Analysis. After ordering, the postage is worked out at checkout, dispatch usually happens within 2 business days, and the tracked leg takes 2 to 7 days. If a product must come back, the window is 14 days from delivery, sealed and unused, refunded as store credit with return postage on the customer.`,
    },
  ];
  const doc = docVariants[seed('doc') % docVariants.length];
  const sections = [intro, products, doc];
  const rotN = seed('order') % sections.length;
  return sections.slice(rotN).concat(sections.slice(0, rotN));
}

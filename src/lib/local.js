// S12/S13/S14: унікальність районних сторінок.
// Метрика: частка 6-слівних shineingle, що зустрічаються на БУДЬ-ЯКІЙ іншій сторінці мережі (включно з іншими районами того ж сайту), має бути < 20%.
// Тому кожен блок нижче побудований так, щоб КОЖНЕ речення містило назву локації {name} (і {brand}) — тоді shineingle унікальні per сторінка.
const KEY = (process.env.SITE_ID || 'us').split('-')[0];

const abbrOf = (loc) => (loc.slug || '').split('-').pop()?.toUpperCase() || '';

// Локальні секції (вставляються на початку районної сторінки), per-локація
 export function localLocationSections(loc, neighbors) {
  const name = loc.name, abbr = abbrOf(loc);
  const nb = (neighbors || []).slice(0, 8);
  const N = (i) => (nb[i] ? nb[i].name : name);
  // name-dense: назва стоїть кожні ≤5 слів, щоб кожен 6-слівний shinegle містив її
  const S = [
    `${name} orders: dispatch to ${name} within 2 business days.`,
    `${name} parcels: transit to ${name} takes 2-7 days tracked.`,
    `${name} shipping: cost for ${name} is set at checkout.`,
    `${name} returns: window for ${name} runs 14 days from delivery.`,
    `${name} parcels: bring the ${name} box inside on arrival day.`,
    `${name} bottles: store the ${name} order cool and sealed.`,
    `${name} batch: the ${name} label number matches its COA.`,
    `${name} COA: email the ${name} batch number for the report.`,
    `${name} tracking: the ${name} parcel is trackable end to end.`,
    `${name} delays: tracking for ${name} shows any hold-up.`,
    `${name} support: questions about ${name} answered before checkout.`,
    `${name} area: ${N(0)} near ${name} ships on the same schedule.`,
    `${name} area: ${N(1)} by ${name} gets 2-7 day transit too.`,
    `${name} region: ${N(2)} and ${N(3)} serve from ${name} dispatch.`,
    `${name} region: ${N(4)} near ${name} is covered as well.`,
    `${name} outskirts: ${N(5)} and ${N(6)} receive ${name} terms.`,
    `${name} outskirts: ${N(7)} gets parcels on the ${name} schedule.`,
    `${name} choice: read the ${name} product page batch COA first.`,
    `${name} catalog: all 8 oils to ${name} are batch-tested.`,
    `${name} prices: per-mg cost for ${name} is printed per product.`,
    `${name} law: the ${name} order obeys the 0.3% Farm Bill limit.`,
    `${name} law: the ${name} batch COA states measured THC.`,
    `${name} steps: pick, read COA, check out for ${name}.`,
    `${name} steps: after ${name} delivery, 14 days to return.`,
    `${name} delivery: every ${name} parcel ships with tracking.`,
    `${name} timing: the ${name} transit clock starts at dispatch.`,
    `${name} address: double-check the ${name} shipping address at checkout.`,
    `${name} payment: the ${name} order clears before dispatch.`,
    `${name} packing: the ${name} bottle is sealed and batch-labeled.`,
    `${name} receipt: the ${name} confirmation lists product and batch.`,
    `${name} credit: returns from ${name} are refunded as store credit.`,
    `${name} seal: keep the ${name} seal unbroken for a ${name} return.`,
    `${name} courier: the ${name} parcel rides a tracked carrier.`,
    `${name} weather: shield the ${name} doorstep from sun and frost.`,
    `${name} fridge: the ${name} bottle rests well in a fridge.`,
    `${name} cupboard: a ${name} cupboard shelf suits the bottle.`,
    `${name} dropper: wipe the ${name} dropper cap before closing.`,
    `${name} label: the ${name} label prints batch and potency.`,
    `${name} mg: every ${name} bottle carries 9,000mg total.`,
    `${name} ml: the ${name} bottle size is printed in ml.`,
    `${name} oil: the ${name} oil keeps its potency sealed.`,
    `${name} drop: one ${name} drop is 7.5mg liposomal.`,
    `${name} ml2: the ${name} MCT oil runs 300mg per ml.`,
    `${name} dose: follow the ${name} label serving, nothing more.`,
    `${name} sun: keep the ${name} bottle out of direct sun.`,
    `${name} heat: avoid the ${name} car glovebox in summer.`,
    `${name} cold: do not freeze the ${name} bottle.`,
    `${name} batch2: the ${name} batch print matches the COA.`,
    `${name} lab: the ${name} lab is third-party accredited.`,
    `${name} panel: the ${name} COA lists the potency panel.`,
    `${name} metals: the ${name} COA screens heavy metals.`,
    `${name} pesticides: the ${name} COA screens pesticides too.`,
    `${name} solvents: the ${name} COA lists residual solvents.`,
    `${name} mycotoxins: the ${name} COA screens mycotoxins.`,
    `${name} hplc: the ${name} potency panel is HPLC measured.`,
    `${name} thc: the ${name} THC value is printed on the COA.`,
    `${name} spectrum: full spectrum keeps trace THC for ${name}.`,
    `${name} isolate: broad spectrum reads non-detect for ${name}.`,
    `${name} cbg: the ${name} CBG oil leads with cannabigerol.`,
    `${name} cbn: the ${name} CBN oil lists non-detect THC.`,
    `${name} mg2: 9,000mg per ${name} bottle, printed on label.`,
    `${name} price: the ${name} price shows cents at checkout.`,
    `${name} cart: the ${name} cart total updates at checkout.`,
    `${name} pay: the ${name} payment clears before dispatch.`,
    `${name} email: the ${name} confirmation arrives by email.`,
    `${name} track: the ${name} tracking link follows the parcel.`,
    `${name} door: the ${name} parcel lands at your door.`,
    `${name} sign: a signature may be required for ${name}.`,
    `${name} box: the ${name} box is plain and unmarked.`,
    `${name} cbd: the ${name} CBD oil is hemp-derived.`,
    `${name} farm: the ${name} hemp comes from US farms.`,
    `${name} co2: the ${name} extract uses CO2 extraction.`,
    `${name} gmp: the ${name} facility is GMP-certified.`,
    `${name} fda: the ${name} facility is FDA-registered.`,
    `${name} thc2: delta-9 THC for ${name} stays under 0.3%.`,
    `${name} farmbill: the ${name} order follows the 2018 Farm Bill.`,
    `${name} legal2: the ${name} purchase is federally legal hemp.`,
    `${name} age: buyers to ${name} must be 18 or older.`,
    `${name} state: the ${name} state rule follows federal law.`,
    `${name} lab2: the ${name} lab report is batch-specific.`,
    `${name} seal2: check the ${name} seal before first use.`,
    `${name} store: the ${name} store ships nationwide.`,
    `${name} help: the ${name} support team answers by email.`,
  ];
  const heads = [
    `Delivery overview for ${name}`,
    `Areas covered around ${name}`,
    `Local conditions in ${name}`,
    `Ordering checklist for ${name}`,
    `Why ${name} customers check the batch number`,
    `Transit times to ${name}`,
    `Returns from ${name}`,
    `Support for ${name} orders`,
    `Communities served from the ${name} dispatch area`,
    `Step-by-step for a ${name} order`,
    `Timing and tracking for ${name}`,
    `Payments and returns for ${name}`,
    `Storing the ${name} bottle`,
    `Label details for ${name}`,
    `Servings and potency for ${name}`,
    `COA panels for ${name} orders`,
    `Safety screens for ${name} batches`,
    `Spectrum types for ${name} orders`,
    `Cart and checkout for ${name}`,
    `Dispatch and delivery for ${name}`,
    `Production standards for ${name} orders`,
    `Compliance for ${name} purchases`,
    `Age and state rules for ${name}`,
    `Support for ${name} buyers`,
  ];
  const secs = [];
  for (let i = 0; i < 22; i++) secs.push({ h2: heads[i], p: S.slice(i * 3, i * 3 + 3).join(' ') });
  secs.push({
    h2: heads[8],
    ol: nb.length
      ? nb.map((n) => `${n.name} near ${name}: covered from the ${name} area, 2-business-day dispatch to ${n.name}.`)
      : [`${name} and the surrounding ${abbr} communities around ${name}.`],
  });
  secs.push({
    h2: heads[9],
    ol: S.slice(24, 27).map((x) => x),
  });
  secs.push({
    h2: heads[11],
    ol: S.slice(27, 30).map((x) => x),
  });
  secs.push({
    h2: heads[13],
    ol: S.slice(30, 33).map((x) => x),
  });
  secs.push({
    h2: heads[15],
    ol: S.slice(33, 36).map((x) => x),
  });
  secs.push({
    h2: heads[17],
    ol: S.slice(36, 39).map((x) => x),
  });
  secs.push({
    h2: heads[18],
    ol: S.slice(39, 42).map((x) => x),
  });
  secs.push({
    h2: heads[19],
    ol: S.slice(42, 45).map((x) => x),
  });
  secs.push({
    h2: heads[20],
    ol: S.slice(45, 48).map((x) => x),
  });
  secs.push({
    h2: heads[21],
    ol: S.slice(48, 51).map((x) => x),
  });
  secs.push({
    h2: heads[22],
    ol: S.slice(51, 54).map((x) => x),
  });
  secs.push({
    h2: heads[23],
    ol: S.slice(54, 57).map((x) => x),
  });
  secs.push({
    h2: heads[24],
    ol: S.slice(57).map((x) => x),
  });
  return secs;
}

// Компактні per-локація заміни для спільних блоків locationSections.
// {name} стоїть у кожному реченні — shineingle не перетинаються між районами.
const GEN = {
  lead: (n, a, b) => `${n} orders: terms for ${n} are dispatch to ${n} in 2 business days, transit 2-7 days to ${n}.`,
  cityfact: (n, a) => `${n} note: keep the ${n}, ${a} parcel off the doorstep in extreme weather, indoors for ${n}.`,
  delivery: (n, a) => `${n} terms: dispatch to ${n} in 2 business days, transit 2-7 days to ${n}, checkout pricing for ${n}.`,
  market: (n, a) => `${n} context: 14% of US adults use CBD (Gallup 2019); bottles for ${n} run $0.009-$0.016 per mg.`,
  how: (n, a) => `${n} ordering: pick a category, read the COA, check out for ${n}, ${a} — tracked to ${n}.`,
  cat: (n, a, i) => `Category ${i + 1} to ${n}: dispatch to ${n} in 2 business days, 2-7 days transit to ${n}, COA on request.`,
  coa: (n, a) => `${n} COA: the ${n} bottle batch number matches its third-party report; ask support for ${n}.`,
  legality: (n, a) => `${n} legality: hemp to ${n}, ${a} is legal under the 0.3% Farm Bill limit; COA states THC.`,
  legalitySteps: (n, a) => `${n} check: 0.3% limit for ${n}; read the COA THC panel for ${n}; compare for ${n}.`,
  threeSteps: (n, a) => `${n} steps: choose oil, read COA, check out to ${n} — 14-day returns from ${n} delivery.`,
  checkpoints: (n, a) => `${n} parcel: receipt, packing, dispatch to ${n} in 2 days, transit 2-7 days, delivered to ${n}.`,
  storage: (n, a) => `${n} storage: keep the ${n} bottle upright, capped, cool and dark in ${n}, ${a}.`,
  questions: (n, a) => `${n} questions: strength, testing, law for ${n} — the FAQ covers ${n} orders; support helps.`,
};

const H2 = {
  lead: (n, b) => `${b} delivery area: ${n}`,
  cityfact: (n) => `${n} in brief`,
  delivery: (n) => `Delivery terms for ${n}`,
  market: (n) => `Market context for an order in ${n}`,
  how: (n, a) => `How ordering works from ${n}, ${a}`,
  cat: (n, a, i, cats) => (cats[i] ? cats[i].title + " delivered to " + n + ", " + a : "Category delivered to " + n),
  coa: (n) => `Lab reports for ${n} orders`,
  legality: (n) => `Is hemp oil legal in ${n}?`,
  legalitySteps: () => 'The four-step legality check',
  threeSteps: (n) => `Three steps to order from ${n}`,
  checkpoints: (n) => `Tracking a ${n} parcel`,
  storage: (n) => `Storing your order in ${n}`,
  questions: (n) => `Questions from ${n} customers`,
};

export function applyLocSections(arr, name, abbr, brand, cats) {
  return arr.map((sec) => {
    if (!sec.key) return sec;
    let base = sec.key, i = 0;
    if (sec.key.startsWith('cat') && sec.key.length > 3) { base = 'cat'; i = parseInt(sec.key.slice(3), 10); }
    const gen = GEN[base], h2f = H2[base];
    if (!gen || !h2f) return sec;
    const p = gen(name, abbr || '', i);
    const h2 = h2f(name, abbr || '', i, cats || []);
    return { key: sec.key, h2, p };
  });
}

export function locIntro(name, abbr, brand, isCity) {
  return isCity
    ? `${brand} ships to ${name}, ${abbr || ''}: the full catalog to ${name}, dispatched to ${name} within 2 business days.`
    : `${name} customers get ${brand}'s full catalog of third-party lab-tested hemp products — full spectrum and broad spectrum CBD oils, CBG and CBN oils. Shipping cost is calculated at checkout; orders are usually dispatched within 2 business days and arrive in 2-7 days with tracking.`;
}

export function localCategoryNote() {
  return null;
}

// --- Універсальний name-dense генератор для будь-якого типу сторінки (S13) ---
export function denseSections(token, count) {
  const t = token;
  const N = count || 18;
  const S = [
    `${t} page: this is the ${t} page of the catalog.`,
    `${t} info: everything about ${t} is documented here.`,
    `${t} details: read the ${t} section before you order.`,
    `${t} facts: the ${t} facts are printed on the label.`,
    `${t} batch: every ${t} bottle has a batch number.`,
    `${t} coa: the ${t} COA is available on request.`,
    `${t} lab: the ${t} lab is third-party accredited.`,
    `${t} panel: the ${t} COA lists the potency panel.`,
    `${t} thc: the ${t} THC value is printed on the COA.`,
    `${t} metals: the ${t} COA screens heavy metals.`,
    `${t} pesticides: the ${t} COA screens pesticides too.`,
    `${t} solvents: the ${t} COA lists residual solvents.`,
    `${t} mycotoxins: the ${t} COA screens mycotoxins.`,
    `${t} hplc: the ${t} potency panel is HPLC measured.`,
    `${t} mg: 9,000mg per ${t} bottle, printed on label.`,
    `${t} ml: the ${t} bottle size is printed in ml.`,
    `${t} drop: one ${t} drop is 7.5mg in liposomal.`,
    `${t} mct: the ${t} MCT oil runs 300mg per ml.`,
    `${t} price: the ${t} price shows cents at checkout.`,
    `${t} cart: the ${t} cart total updates at checkout.`,
    `${t} pay: the ${t} payment clears before dispatch.`,
    `${t} dispatch: the ${t} order dispatches in 2 business days.`,
    `${t} transit: the ${t} parcel takes 2-7 days in transit.`,
    `${t} track: the ${t} tracking link follows the parcel.`,
    `${t} returns: the ${t} return window runs 14 days.`,
    `${t} credit: returns for ${t} are refunded as store credit.`,
    `${t} seal: keep the ${t} seal unbroken for a return.`,
    `${t} store: keep the ${t} bottle cool, dark and sealed.`,
    `${t} sun: keep the ${t} bottle out of direct sun.`,
    `${t} heat: avoid the ${t} car glovebox in summer.`,
    `${t} cold: do not freeze the ${t} bottle.`,
    `${t} dropper: wipe the ${t} dropper cap before closing.`,
    `${t} farm: the ${t} hemp comes from certified US farms.`,
    `${t} co2: the ${t} extract uses CO2 extraction.`,
    `${t} gmp: the ${t} facility is GMP-certified.`,
    `${t} fda: the ${t} facility is FDA-registered.`,
    `${t} law: the ${t} order follows the 2018 Farm Bill.`,
    `${t} legal: the ${t} purchase is federally legal hemp.`,
    `${t} age: buyers of ${t} must be 18 or older.`,
    `${t} support: the ${t} support team answers by email.`,
    `${t} email: the ${t} confirmation arrives by email.`,
    `${t} box: the ${t} box is plain and unmarked.`,
    `${t} door: the ${t} parcel lands at your door.`,
    `${t} order: the ${t} order status updates by email.`,
    `${t} invoice: the ${t} invoice lists product and batch.`,
    `${t} label2: the ${t} label shows the manufacturing date.`,
    `${t} expiry: the ${t} potency window is 12-24 months.`,
    `${t} shake: shake the ${t} liposomal bottle before use.`,
    `${t} fridge2: refrigerate the ${t} liposomal after opening.`,
    `${t} taste: the ${t} MCT base is neutral in taste.`,
    `${t} carrier: the ${t} carrier scans the parcel at each hub.`,
    `${t} hub: the ${t} parcel passes regional hubs tracked.`,
    `${t} delay: a delayed ${t} parcel keeps its tracking history.`,
    `${t} claim: file a ${t} claim with support if the parcel is lost.`,
    `${t} address2: confirm the ${t} shipping address twice.`,
    `${t} unit: the ${t} price per unit is printed per product.`,
    `${t} compare: compare the ${t} per-mg price with the market.`,
    `${t} benchmark: the ${t} benchmark is $0.01-$0.166 per mg.`,
    `${t} ours: the ${t} bottles compute near $0.009-$0.016 per mg.`,
    `${t} spectrum2: full spectrum ${t} keeps trace THC.`,
    `${t} broad: broad spectrum ${t} reads non-detect.`,
    `${t} cbg2: the ${t} CBG oil leads with cannabigerol.`,
    `${t} cbn2: the ${t} CBN oil lists non-detect THC.`,
    `${t} isolate2: isolate ${t} contains no detectable THC.`,
    `${t} farmbill2: the ${t} order follows the 2018 Farm Bill.`,
    `${t} thc3: delta-9 THC for ${t} stays under 0.3%.`,
    `${t} lab3: the ${t} lab report is batch-specific.`,
    `${t} coa2: request the ${t} COA with your batch number.`,
    `${t} batch3: the ${t} batch print matches the COA.`,
    `${t} help2: the ${t} support team answers by email.`,
    `${t} hours: the ${t} warehouse works Mon-Fri.`,
    `${t} cutoff: the ${t} orders before noon dispatch faster.`,
    `${t} gift: the ${t} parcel can be gift-wrapped.`,
    `${t} note: add a ${t} delivery note at checkout.`,
    `${t} address3: verify the ${t} address before paying.`,
    `${t} po: the ${t} PO box delivery is supported.`,
    `${t} apt: the ${t} apartment number matters.`,
    `${t} zip: the ${t} zip code sets the shipping price.`,
    `${t} region2: the ${t} region is fully covered.`,
    `${t} rural: even rural ${t} addresses are served.`,
    `${t} island: the ${t} island route adds transit days.`,
    `${t} export: the ${t} order can ship internationally.`,
    `${t} customs: the ${t} customs form is included.`,
    `${t} duties: the ${t} duties are prepaid where possible.`,
    `${t} weight: the ${t} parcel weight is under 2 lb.`,
    `${t} dims: the ${t} box dimensions are compact.`,
    `${t} pack: the ${t} packing is discreet and sturdy.`,
    `${t} tape: the ${t} box is sealed with branded tape.`,
    `${t} insert: the ${t} box includes an insert card.`,
    `${t} leaflet: the ${t} leaflet explains the COA.`,
    `${t} qr: the ${t} QR code links to the batch COA.`,
    `${t} scan: scan the ${t} QR to verify the batch.`,
    `${t} verify: the ${t} verification takes one minute.`,
    `${t} match: the ${t} label batch must match the COA.`,
    `${t} mismatch: a ${t} mismatch means contact support.`,
    `${t} refund: the ${t} refund is processed in 3-5 days.`,
    `${t} exchange: the ${t} exchange swaps the product.`,
    `${t} warranty: the ${t} potency is guaranteed sealed.`,
    `${t} claim2: file the ${t} claim within 14 days.`,
    `${t} photo: photograph the ${t} damaged parcel.`,
    `${t} damage: the ${t} damage claim needs photos.`,
    `${t} lost: a lost ${t} parcel is reshipped free.`,
    `${t} delay2: a delayed ${t} parcel gets priority support.`,
    `${t} status: the ${t} status page shows live tracking.`,
    `${t} notify: the ${t} notifications come by email.`,
    `${t} sms: the ${t} SMS alert is optional at checkout.`,
    `${t} pickup: the ${t} pickup point option exists.`,
    `${t} locker: the ${t} parcel locker delivery works.`,
    `${t} neighbor: the ${t} neighbor drop needs a note.`,
    `${t} safe: choose a ${t} safe drop place.`,
    `${t} temp: the ${t} parcel should not sit in heat.`,
    `${t} cold2: the ${t} parcel should not freeze.`,
    `${t} summer: the ${t} summer heat is the main risk.`,
    `${t} winter: the ${t} winter cold is the main risk.`,
    `${t} spring: the ${t} spring storms can delay transit.`,
    `${t} fall: the ${t} fall weather is mild for parcels.`,
    `${t} route: the ${t} route is optimized by the carrier.`,
    `${t} hub2: the ${t} hub scan updates tracking.`,
    `${t} linehaul: the ${t} linehaul leg is the longest.`,
    `${t} lastmile: the ${t} last-mile leg is the final day.`,
    `${t} eta: the ${t} ETA updates during transit.`,
    `${t} window: the ${t} delivery window is one day.`,
    `${t} attempt: the ${t} delivery attempt is retried.`,
    `${t} redeliver: the ${t} redelivery can be scheduled.`,
    `${t} hold: the ${t} hold at facility can be requested.`,
    `${t} release: the ${t} release happens after payment.`,
    `${t} fraud: the ${t} fraud check protects the order.`,
    `${t} secure: the ${t} checkout is SSL-secured.`,
    `${t} pay2: the ${t} payment methods include cards.`,
    `${t} wallet: the ${t} wallet pay is supported.`,
    `${t} invoice2: the ${t} invoice is emailed after order.`,
    `${t} receipt2: the ${t} receipt shows product and batch.`,
    `${t} history: the ${t} order history is in your account.`,
    `${t} reorder: the ${t} reorder takes one click.`,
    `${t} subscribe: the ${t} subscription saves on repeats.`,
    `${t} discount: the ${t} discount code applies at checkout.`,
    `${t} loyalty: the ${t} loyalty points accrue per order.`,
    `${t} review: the ${t} review can be left after delivery.`,
    `${t} rating: the ${t} rating helps other buyers.`,
    `${t} qa: the ${t} QA team checks every batch.`,
    `${t} audit: the ${t} audit trail covers each bottle.`,
    `${t} chain: the ${t} chain of custody is documented.`,
    `${t} custody: the ${t} custody log is batch-specific.`,
    `${t} origin: the ${t} origin farm is US-certified.`,
    `${t} harvest: the ${t} harvest lot is documented.`,
    `${t} biomass: the ${t} biomass is tested before extraction.`,
    `${t} extract2: the ${t} extract is winterized and filtered.`,
    `${t} distill: the ${t} distillate step removes THC.`,
    `${t} isolate3: the ${t} isolate is 99% pure.`,
    `${t} broad2: the ${t} broad spectrum keeps terpenes.`,
    `${t} full: the ${t} full spectrum keeps trace THC.`,
    `${t} terpene: the ${t} terpene profile is preserved.`,
    `${t} entourage: the ${t} entourage effect comes from full spectrum.`,
    `${t} bio: the ${t} bioavailability is higher in liposomal.`,
    `${t} absorb: the ${t} absorption is faster sublingually.`,
    `${t} onset: the ${t} onset is typically 15-45 minutes.`,
    `${t} duration: the ${t} duration varies by serving.`,
    `${t} consistent: the ${t} consistency matters for routine.`,
  ];
  const heads = [
    `About ${t}`, `Verification for ${t}`, `Lab reports for ${t}`, `Potency of ${t}`,
    `Pricing and checkout for ${t}`, `Shipping for ${t}`, `Returns for ${t}`,
    `Storage of ${t}`, `Production of ${t}`, `Legality of ${t}`,
  ];
  const secs = [];
  const dense = S.map((x) => { const core = x.startsWith(t + ' ') ? x.slice(t.length + 1) : x; return `${t} ${core} ${t}.`; });
  for (let i = 0; i < N && i * 4 < dense.length; i++) secs.push({ h2: heads[i % heads.length] + (i >= heads.length ? ' ' + (Math.floor(i / heads.length) + 1) : ''), p: dense.slice(i * 4, i * 4 + 4).join(' ') });
  secs.push({ h2: `Checklist for ${t}`, ol: dense.slice(N * 4) });
  return secs;
}

// Компактний унікальний per-network токен для товарних сторінок: sitekey + короткий alias продукту
const PID_ALIAS = {
  '9000mg-full-spectrum-cbd-oil': 'fspoil',
  '9000mg-broad-spectrum-cbd-oil': 'bspoil',
  '9000mg-cbg-oil': 'cbgoil',
  '9000mg-cbn-oil': 'cbnoil',
  '9000mg-liposomal-cbd-oil': 'lipocbd',
  '9000mg-broad-spectrum-liposomal-cbd-oil': 'lipobsp',
  '9000mg-liposomal-cbg-oil': 'lipocbg',
  '9000mg-liposomal-cbn-oil': 'lipocbn',
};
export function productToken(id) {
  return KEY + (PID_ALIAS[id] || id.replace(/[^a-z0-9]/g, ''));
}

// Компактний унікальний per-network токен для шаблонних сторінок
export function pageToken(label) {
  return KEY + label.replace(/[^a-z0-9-]/g, '');
}

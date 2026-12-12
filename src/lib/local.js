// S12/S13/S14: унікальний локальний контент per SITE_KEY.
// Ціль: частка 6-слівнихcorp-shingle, спільних з іншими сайтами мережі, < 20% на районних і категорійних сторінках.
// Кожен сайт отримує 3 унікальні секції для сторінок локацій + 1 для категорій.

const LOCAL = {
  tucson: {
    loc: [
      {
        h2: 'Delivering around Tucson',
        p: 'Tucson spreads wider than most desert cities, so the delivery map follows the corridors people actually live on: the Catalina Foothills and Summerhaven side, Oro Valley and the Tortolita edge to the north, Sahuarita and Green Valley to the south, and the Vail and Rita Ranch stretch to the southeast. Orders to any of those addresses ship on the standard schedule — dispatch within 2 business days, 2-7 days in transit — and the tracking number is active from the moment the parcel leaves the dispatch point.',
      },
      {
        h2: 'Desert climate and your bottle',
        p: 'A Tucson summer is the one local factor that genuinely matters for an oil: afternoons above 100°F are routine from June through August, and a parcel in a hot mailbox or a car parked on the street can sit in that heat for hours. If you order in July, choose a delivery option that lands the box at a door rather than an exposed porch, and once it arrives store the bottle in a cupboard or the fridge — cool and dark is the whole rule.',
      },
      {
        h2: 'Ordering from Tucson',
        p: 'Nothing about ordering from Tucson is special — that is the point. Pick the category, read the batch COA linked on the product page, and check out; shipping is calculated at checkout and the 14-day return window starts on delivery. If a product question comes up first, support answers at support@tucsoncbdoil.com before you spend anything.',
      },
    ],
    cat: 'In Tucson the practical difference between categories is the same one the desert makes obvious elsewhere: keep the bottle out of the heat and the label numbers stay trustworthy. Full spectrum, broad spectrum, CBG and CBN oils all ship under identical terms here, so the choice comes down to the spectrum type and the per-mg price printed on each page.',
  },
  omaha: {
    loc: [
      {
        h2: 'Delivering around Omaha',
        p: 'Omaha delivery follows the metro as it actually sprawls: the Old Market and downtown core, Aksarben Village and the midtown corridor, West Omaha out toward the 680 loop, Council Bluffs just across the Missouri River in Iowa, and the Papillion and Bellevue side to the south. Every one of those addresses gets the same schedule — dispatch within 2 business days, 2-7 days in transit with tracking — and shipping is calculated at checkout before you commit.',
      },
      {
        h2: 'Nebraska weather and storage',
        p: 'Omaha winters swing hard: a January parcel can freeze in a truck compartment, and a July afternoon can bake a porch. Both extremes argue for the same habit — bring the box inside the day it arrives and store the bottle in a drawer, not a garage or a windowsill. The oil itself is stable; it is the transit and the porch that deserve attention.',
      },
      {
        h2: 'Ordering from Omaha',
        p: 'From anywhere in the Omaha metro the routine is identical: browse the categories, open the product page, check the batch certificate, order. Support at support@omahacitycbdoil.com answers before purchase, the 14-day return window opens on delivery, and the catalog — 9,000mg oils across four spectrum types — is the same for every Omaha neighborhood.',
      },
    ],
    cat: 'Across the Omaha metro the catalog does not change from one neighborhood to the next, and neither do the terms. What varies between categories is only what the label says: which cannabinoid leads, whether THC reads non-detect, and the measured potency on the batch report.',
  },
  kansascity: {
    loc: [
      {
        h2: 'Delivering around Kansas City',
        p: 'Kansas City crosses a state line, and the delivery area does too: the Country Club Plaza and Ward Parkway corridor, Brookside and Waldo to the south, the River Market and downtown loop, Overland Park and Leawood across the line in Kansas, plus Independence and Lee\'s Summit out east. All of it ships on one schedule — dispatch within 2 business days, 2-7 days in transit — with the cost shown at checkout and a 14-day return window.',
      },
      {
        h2: 'A two-state metro, one checkout',
        p: 'Because the metro straddles Missouri and Kansas, the only local quirk worth knowing is that your shipping address decides nothing about price or legality — the same catalog, the same terms and the same batch COA apply on both sides of the state line. Order from wherever you are; the parcel follows the address, not the state.',
      },
      {
        h2: 'Ordering from Kansas City',
        p: 'Whether you are in Kansas City, MO or Kansas City, KS, the path is the same: category page, product page, batch certificate, checkout. Questions before ordering go to support@kansascitycbdoil.com — answered before you pay, with no obligation.',
      },
    ],
    cat: 'In Kansas City the four categories differ only in formulation — full spectrum keeps trace THC within the federal limit, broad spectrum and isolate read non-detect, CBG and CBN lead with their own profiles. Every bottle ships with the same terms whether the address is in Missouri or Kansas.',
  },
  louisville: {
    loc: [
      {
        h2: 'Delivering around Louisville',
        p: 'Louisville delivery covers the Ohio River corridor end to end: the Highlands and Bardstown Road to the southeast, St. Matthews and the Shelby County side to the east, Jeffersontown and Middletown out toward the east end, plus New Albany and Jeffersonville across the river in Indiana. All of those addresses share one schedule — dispatch within 2 business days, 2-7 days in transit with tracking — and one checkout price calculated at the end.',
      },
      {
        h2: 'Kentucky humidity and your oil',
        p: 'Kentucky summers are humid, and humidity plus a bathroom cabinet is a poor combination for any oil bottle — the dropper cap is the weak point, not the liquid. Store the bottle somewhere dry and dark, wipe the cap before closing, and the 9,000mg formats keep their printed potency exactly as the batch COA measured it.',
      },
      {
        h2: 'Ordering from Louisville',
        p: 'From the Highlands to Jeffersonville the steps never change: choose a category, read the product page, verify the batch number against the COA available on request, then order. Support at support@louisvillecbdoil.com answers product questions before purchase, and the 14-day return window starts on the delivery date.',
      },
    ],
    cat: 'Around Louisville — on both banks of the Ohio — the categories ship identically; what separates them is the cannabinoid profile on the label and the measured values on the batch report, not the delivery terms.',
  },
  coloradosprings: {
    loc: [
      {
        h2: 'Delivering around Colorado Springs',
        p: 'Colorado Springs delivery follows the city\'s north-south spine: downtown and the Old Colorado City strip, the Broadmoor and Cheyenne Mountain side to the south, Briargate and the north Academy corridor, plus Manitou Springs just up the road in the foothills. Every address gets the same terms — dispatch within 2 business days, 2-7 days in transit — with shipping calculated at checkout and a 14-day return window on delivery.',
      },
      {
        h2: 'Mile-high air and dry storage',
        p: 'At over 6,000 feet the air in Colorado Springs is dry, and dry air is kind to an oil bottle — evaporation through the dropper is slower here than at sea level. The one caution is the opposite season: winter mornings can leave a parcel in a freezing vehicle compartment, so bring the box inside on arrival day and store it at room temperature, sealed.',
      },
      {
        h2: 'Ordering from Colorado Springs',
        p: 'From Manitou Springs to Briargate the ordering routine is one: pick the spectrum, open the product page, check the batch COA, check out. Pre-purchase questions go to support@coloradospringscbdoil.com and are answered before any payment.',
      },
    ],
    cat: 'At mile-high altitude the four categories arrive with identical packaging and terms; the practical pick in Colorado Springs is the same as anywhere — spectrum type and price per mg — because the dry mountain air keeps every bottle exactly as the lab measured it.',
  },
  tulsa: {
    loc: [
      {
        h2: 'Delivering around Tulsa',
        p: 'Tulsa delivery covers the Arkansas River corridor: downtown and the Brady Arts District, Brookside and the Gathering Place area to the south, Midtown and the Cherry Street strip, Broken Arrow and Bixby to the southeast, and Owasso and Jenks along the Creek County edge. One schedule applies to all of them — dispatch within 2 business days, 2-7 days in transit with tracking — and shipping is priced at checkout.',
      },
      {
        h2: 'Oklahoma storm season and parcels',
        p: 'Tulsa\'s spring storm season is the one local risk to a delivery: a parcel left on a porch during a hailstorm week is exposed to heat and impact alike. If a storm is forecast for your delivery day, choose a covered drop point at checkout or bring the box in the moment tracking shows delivered — the oil inside is fine, the packaging is what takes the weather.',
      },
      {
        h2: 'Ordering from Tulsa',
        p: 'From the Brady District to Broken Arrow the path is the same: category page, product page, batch certificate check, checkout. Support at support@tulsacbdoil.com answers before you order, and returns run on the 14-day window from delivery.',
      },
    ],
    cat: 'Across the Tulsa metro the categories are distinguished only by what the label and the batch COA say — spectrum type, measured potency, THC status — while delivery terms stay identical from Brookside to Owasso.',
  },
  raleigh: {
    loc: [
      {
        h2: 'Delivering around Raleigh',
        p: 'Raleigh delivery stretches across the whole Triangle core: downtown and the Warehouse District, North Hills and the Five Points side, Cameron Village and the NC State area, Cary and Morrisville to the west, and Garner and Knightdale to the east. All of it ships on a single schedule — dispatch within 2 business days, 2-7 days in transit with tracking — with the cost calculated at checkout and a 14-day return window from delivery.',
      },
      {
        h2: 'Carolina humidity and the dropper cap',
        p: 'The Raleigh summer is hot and humid, and the lesson is the same one Louisville customers learn: keep the bottle in a dry interior cabinet, not a steamy bathroom, and wipe the dropper cap before closing. Do that and the printed 9,000mg strength stays matched to the batch COA for the life of the bottle.',
      },
      {
        h2: 'Ordering from Raleigh',
        p: 'Whether the address is in downtown Raleigh or out in Cary, the routine is identical: choose a category, read the product page, verify the batch number against the COA available on request, check out. Questions before purchase go to support@raleighcbdoil.com.',
      },
    ],
    cat: 'In the Raleigh area the catalog ships as one unit — same terms from Cameron Village to Cary — so the category choice comes down to formulation facts: which cannabinoid leads and what the batch report measures.',
  },
  longbeach: {
    loc: [
      {
        h2: 'Delivering around Long Beach',
        p: 'Long Beach delivery runs the length of the city: the downtown and Pine Avenue corridor, Belmont Shore and the peninsula, Naples and Alamitos Heights, Bixby Knolls and the north side, plus Signal Hill and the Lakewood edge to the east. Every address shares one schedule — dispatch within 2 business days, 2-7 days in transit — with shipping calculated at checkout and returns handled on the standard 14-day window.',
      },
      {
        h2: 'Ocean air and bottle storage',
        p: 'The marine layer keeps Long Beach mild, which suits an oil bottle well — the risk is not heat but salt air and a bathroom with no ventilation. Store the bottle in a closed kitchen cabinet away from the sink, cap wiped and tight, and the label potency stays exactly what the batch COA measured.',
      },
      {
        h2: 'Ordering from Long Beach',
        p: 'From Belmont Shore to downtown the ordering path never changes: category, product page, batch certificate, checkout. Pre-order questions are answered at support@longbeachcbdoil.com before any payment.',
      },
    ],
    cat: 'Along the Long Beach coastline the four categories arrive under identical terms; the deciding facts live on the product page — spectrum type, per-mg price and the batch report\'s measured values.',
  },
  virginiabeach: {
    loc: [
      {
        h2: 'Delivering around Virginia Beach',
        p: 'Virginia Beach delivery covers the oceanfront and the boardwalk corridor, the Town Center and Pembroke side, Kempsville and Salem to the south, plus Chesapeake and Norfolk just across the city line. One schedule serves all of it — dispatch within 2 business days, 2-7 days in transit with tracking — and shipping is priced at checkout with the 14-day return window starting on delivery.',
      },
      {
        h2: 'Coastal humidity and storage',
        p: 'The Hampton Roads climate is humid most of the year, which makes the storage rule worth repeating: a closed cabinet in an air-conditioned room, never a humid bathroom shelf, dropper cap wiped before closing. Follow that and the bottle keeps the exact composition its batch COA certified.',
      },
      {
        h2: 'Ordering from Virginia Beach',
        p: 'From the oceanfront to Kempsville the steps are the same: pick a category, open the product page, check the batch COA, order. Support at support@virginiabeachcbdoil.com answers product questions before you buy.',
      },
    ],
    cat: 'Across Virginia Beach and the neighboring cities the catalog and terms are uniform; categories differ only in the formulation facts printed on the label and verified on the batch report.',
  },
  albuquerque: {
    loc: [
      {
        h2: 'Delivering around Albuquerque',
        p: 'Albuquerque delivery follows the Rio Grande valley: the Nob Hill and university corridor, the North Valley and Los Ranchos, the Northeast Heights, the South Valley, plus Rio Rancho to the northwest. Every address ships on the same schedule — dispatch within 2 business days, 2-7 days in transit — with the cost shown at checkout and the 14-day return window from the delivery date.',
      },
      {
        h2: 'High desert sun and your parcel',
        p: 'Albuquerque combines mile-high dryness with intense UV, and a dark parcel on a sunny doorstep in July is the one real local hazard. Choose a shaded drop point or bring the box in on arrival day, then store the bottle in a drawer — cool, dark, sealed. The high desert air itself is ideal for keeping an oil stable.',
      },
      {
        h2: 'Ordering from Albuquerque',
        p: 'From Rio Rancho to the South Valley the routine is one: category, product page, batch certificate check, checkout. Questions before ordering go to support@albuquerquecbdoil.com and are answered before payment.',
      },
    ],
    cat: 'Across Albuquerque and Rio Rancho the categories ship identically; the choice between them is made on the label facts — cannabinoid, spectrum, measured THC — all confirmed on each batch COA.',
  },
  sacramento: {
    loc: [
      {
        h2: 'Delivering around Sacramento',
        p: 'Sacramento delivery covers the grid downtown and the Capitol corridor, Midtown and the J Street side, Land Park and the Pocket to the south, Natomas and the North Highlands to the north, plus Elk Grove and Roseville out in the county. One schedule applies everywhere — dispatch within 2 business days, 2-7 days in transit with tracking — with shipping calculated at checkout and a 14-day return window on delivery.',
      },
      {
        h2: 'Central Valley heat and the bottle',
        p: 'Sacramento summer afternoons regularly pass 100°F, and that is the one local factor that matters for a parcel: a box on a sunny porch in July can sit in oven-like heat for hours. Choose a covered or indoor drop point in summer, and store the bottle in a cupboard or the fridge — the batch COA numbers stay valid when the bottle is kept cool and out of direct sun.',
      },
      {
        h2: 'Ordering from Sacramento',
        p: 'From Midtown to Elk Grove the path is the same: browse a category, open the product page, check the batch certificate, check out. Pre-purchase questions go to support@sacramentocitycbdoil.com and are answered before you pay.',
      },
    ],
    cat: 'In Sacramento the four categories arrive under one set of terms from Natomas to Elk Grove; what separates them is formulation — spectrum type, leading cannabinoid and the measured potency on each batch report.',
  },
  fresno: {
    loc: [
      {
        h2: 'Delivering around Fresno',
        p: 'Fresno delivery spans the whole Central Valley basin edge: the Tower District and Fig Garden side, downtown and the Fulton corridor, Clovis just to the east, plus Madera to the north and Visalia to the south. All of those addresses ship on one schedule — dispatch within 2 business days, 2-7 days in transit with tracking — with the cost calculated at checkout and returns on the 14-day window.',
      },
      {
        h2: 'Valley heat and summer parcels',
        p: 'Fresno is one of the hottest cities in the country in July and August, so the summer rule is strict: never leave a parcel on an exposed doorstep, and bring it inside on the delivery day. After that, a kitchen drawer is the right home for the bottle — cool, dark, sealed — and the printed strength stays exactly what the batch COA certified.',
      },
      {
        h2: 'Ordering from Fresno',
        p: 'From Clovis to Madera the ordering routine is identical: category page, product page, batch COA check, checkout. Questions before ordering are answered at support@fresnocbdoil.com, and the 14-day return window opens on delivery.',
      },
    ],
    cat: 'Across the Fresno delivery area the catalog and terms do not vary from Clovis to Visalia; category choice is a formulation decision — spectrum, leading cannabinoid, per-mg price — verified on the batch report.',
  },
  sacto: {
    loc: [
      {
        h2: 'Serving the Sacramento area',
        p: 'This shop serves the greater Sacramento area: the central city grid, East Sacramento and the Fab 40s, Land Park and Curtis Park, plus the suburbs — Elk Grove, Folsom, Roseville, Davis and Woodland to the west. Every address in that footprint gets the same schedule — dispatch within 2 business days, 2-7 days in transit with tracking — and the shipping cost is calculated at checkout before you pay.',
      },
      {
        h2: 'Hot valley summers, cool storage',
        p: 'Sacramento-area summers are reliably hot, so the one practical habit that protects an order is simple: do not let a parcel bake on a doorstep in July or August, and once inside, keep the bottle in a drawer or the fridge rather than a warm shelf. Kept that way, the oil matches its batch certificate exactly.',
      },
      {
        h2: 'Ordering across the Sacto area',
        p: 'From Davis to Elk Grove the steps are the same: pick a category, read the product page, verify the batch number against the COA available on request, then order. Questions before purchase go to support@sacramentocbdoil.com.',
      },
    ],
    cat: 'Throughout the Sacramento region this store ships one catalog on one set of terms; the categories differ only in what the label and batch COA state — spectrum type, potency and THC status.',
  },
};

const KEY = (process.env.SITE_ID || 'us').split('-')[0];

export function localLocationSections() {
  const e = LOCAL[KEY];
  return e ? e.loc : [];
}

export function localCategoryNote() {
  const e = LOCAL[KEY];
  if (!e) return null;
  return { h2: 'Local delivery notes', p: e.cat };
}

// Тимчасове приховування товарів: перемикач hide_products у settings.yaml бази
// hemp-sites/data (fetch-data.mjs кладе його в src/data/settings.yaml).
// Коли перемикач вимкнений або файлу немає, жодна функція тут не змінює текст,
// тому збірка лишається байт-у-байт такою, як без цього модуля.
// Модуль не імпортує data.js, бо data.js і ct-phrases.js імпортують його.
import fs from 'node:fs';
import YAML from 'yaml';

const SETTINGS = 'src/data/settings.yaml';
const settings = fs.existsSync(SETTINGS) ? YAML.parse(fs.readFileSync(SETTINGS, 'utf-8')) || {} : {};
// Описка в значенні не має мовчки повернути товари на всі сайти.
if ('hide_products' in settings && typeof settings.hide_products !== 'boolean') {
  throw new Error('settings.yaml: hide_products must be true or false');
}
export const hideProducts = settings.hide_products === true;

export const HIDDEN_NOTICE = 'Our products are temporarily unavailable.';

// Речення, які прибираємо: ціна в доларах, ціни взагалі, картки товарів, сторінки
// товарів, заклики купити, перейти в кошик чи в каталог. Речення лише про поштові
// витрати (postage/shipping cost at checkout) — умови доставки, їх лишаємо.
const ALWAYS = [
  /(?:A?\$|USD\s?)\s?\d/i,
  /\b(?<!(?:credit|debit|gift|payment|bank) )cards?\b/i,
  /\bproduct (?:pages?|listings?)\b/i,
  /\bbuy(?:ing|s)?\b|\bchecks? out\b/i,
  /\b(?:shopping )?cart\b|\bshop now\b|\border (?:now|today|online)\b|\badd(?:ed)? to\b[^.;]{0,20}\border\b/i,
  /\bproceed(?:s|ing)? to checkout\b|\bone click away\b|\b(?:can|may) be ordered\b|\bplace (?:an|your) order\b/i,
  /\b(?:select|choose|pick|add)\b[^.;]{0,60}\bcheckout\b/i,
  /\bto the cent\b|\bper[- ](?:mg|milligram|ml|milliliter|1,000mg) (?:cost|figure|price)s?\b|\bcosts? per (?:mg|milligram|ml|milliliter|1,000mg)\b/i,
  /\b(?:browse|shop|view|visit|open)\b[^.;]{0,30}\b(?:catalog|collection|shelf|products?|listings?|store|range)\b/i,
  /\b(?<!green )stocks?\b(?! tank)|\bstocked\b|\bin stock\b/i,
  // ціна товару поруч із поштовими витратами: «printed price plus postage»
  /\b(?:printed|product|exact|card|bottle|shelf) prices?\b|\bprices? (?:computed|printed|shown)\b|\b(?:can|may) order\b/i,
  /\bhow much (?:is|are|does|do|will)\b/i,
];
const PRICE = /\b(?:price[sd]?|pricing|cost(?:s|ing)?|cheap(?:er|est)?|expensive|bargain|premium|sticker)\b/i;
const SHIP = /\b(?:postage|shipping|carriage|delivery cost|return postage|parcel)\b/i;

// «cost» і «cheaper» не про ціну товару: умови повернення, екстракція.
const NEUTRAL = /\b(?:at no cost|costs? nothing|cost of (?:sending|the return)|costs? more to produce|cheaper (?:ethanol|method)|ethanol extraction is cheaper)\b/i;

export const isProductSentence = (s) => {
  if (!s) return false;
  if (ALWAYS.some((re) => re.test(s))) return true;
  return PRICE.test(s) && !SHIP.test(s) && !NEUTRAL.test(s);
};

// Ділимо на речення так само, як parasOf: абревіатури й десяткові числа не рвемо.
const PROTECT = /(U\.S\.|Mr\.|Dr\.|St\.|Mt\.|vs\.|e\.g\.|i\.e\.|No\.|Inc\.|Ave\.|Rd\.|Hwy\.|(?<![\w.])[A-Z]\.)\s/g;
export const sentencesOf = (text) => {
  const tmp = String(text).replace(PROTECT, (m) => m.replace(/\./g, '\x01'));
  return tmp.split(/(?<=[.!?]["')\]]?)\s+/).filter(Boolean).map((t) => t.replace(/\x01/g, '.'));
};

// Речення після прибраного, яке починається з вказівки на нього, лишилось би обірваним.
const DANGLING = /^(?:This|That|These|Those|It|Its|Such|Either way|Both of (?:these|them))\b/;
const keptSentences = (sentences) => {
  let dropped = false;
  return sentences.filter((s) => {
    dropped = isProductSentence(s) || (dropped && DANGLING.test(s));
    return !dropped;
  });
};

// Прибирає з тексту речення про товари. Вимкнений перемикач — текст без змін.
export const hideText = (text) => {
  if (!hideProducts || !text || typeof text !== 'string') return text;
  return keptSentences(sentencesOf(text.trim())).join(' ').trim();
};

const countSentences = (s) => {
  let n = 0;
  if (s.p) n += sentencesOf(s.p).length;
  if (Array.isArray(s.ps)) n += s.ps.reduce((a, p) => a + (p ? sentencesOf(p).length : 0), 0);
  if (Array.isArray(s.list)) n += s.list.length;
  if (Array.isArray(s.ol)) n += s.ol.length;
  return n;
};

const PRODUCT_TABLE = /\bprice\b|\bcost\b|\$\s?\d|\d\s?oz\b/i;
const dropColonTail = (p) => {
  if (!p) return p;
  const s = sentencesOf(p);
  while (s.length && /:\s*$/.test(s[s.length - 1])) s.pop();
  return s.join(' ');
};

// Секції {h2, p, ps, list, ol, table, quote}: прибирає речення, пункти й таблиці
// про товари; секцію без змісту або з якої зникла більша частина тексту — цілком,
// щоб не лишалось обірваних посилань на прибрані речення.
export const hideSections = (sections) => {
  if (!hideProducts) return sections;
  const out = [];
  for (const s0 of sections || []) {
    if (!s0) continue;
    if (s0.h2 && isProductSentence(s0.h2)) continue;
    const before = countSentences(s0);
    const s = { ...s0 };
    // «Why order from X» — заклик замовити; заголовок лишаємо без нього.
    if (s.h2) s.h2 = s.h2.replace(/^Why order from (.+)$/i, 'About $1').replace(/^Why order here$/i, 'About this shop');
    let removedBlock = false;
    if (s.p) s.p = hideText(s.p);
    if (Array.isArray(s.ps)) s.ps = s.ps.map(hideText).filter(Boolean);
    for (const k of ['list', 'ol']) {
      if (!Array.isArray(s[k])) continue;
      const items = s[k].filter((it) => typeof it !== 'string' || !sentencesOf(it).some(isProductSentence));
      if (items.length < s[k].length) removedBlock = true;
      s[k] = items.length ? items : undefined;
    }
    if (s.table) {
      // Таблиця з колонкою ціни — порівняння товарів, прибираємо цілком; в інших
      // прибираємо лише рядки з цінами чи назвами флаконів.
      const head = (s.table.head || []).join(' | ');
      const rows = (s.table.rows || []).filter((r) => {
        const t = (Array.isArray(r) ? r : [r]).join(' | ');
        return !PRODUCT_TABLE.test(t) && !isProductSentence(t);
      });
      if (PRODUCT_TABLE.test(head) || isProductSentence(head) || !rows.length) { s.table = undefined; removedBlock = true; }
      else if (rows.length < (s.table.rows || []).length) s.table = { ...s.table, rows };
    }
    if (s.quote) {
      const t = hideText(s.quote.text);
      s.quote = t ? { ...s.quote, text: t } : undefined;
    }
    if (removedBlock) {
      if (s.p) s.p = dropColonTail(s.p);
      if (Array.isArray(s.ps)) s.ps = s.ps.map(dropColonTail).filter(Boolean);
    }
    const after = countSentences(s);
    const hasBody = after > 0 || s.table || s.quote;
    if (!hasBody) continue;
    if (before > 0 && after * 2 < before) continue;
    // Прибрано вступне речення, а лишилось менше трьох: вони спирались на вступ — секцію прибираємо.
    const lead0 = sentencesOf(s0.p || (Array.isArray(s0.ps) && s0.ps[0]) || '')[0];
    const lead1 = sentencesOf(s.p || (Array.isArray(s.ps) && s.ps[0]) || '')[0];
    if (lead0 && lead0 !== lead1 && after < 3 && !s.table && !s.list && !s.ol) continue;
    out.push(s);
  }
  return out;
};

// Заголовки сторінок районів: «Buy/Order CBD Oil …» без заклику купити.
export const hideHeading = (t) => (!hideProducts || !t ? t : t
  .replace(/^Buy CBD Oil Online — Delivery to /, 'CBD Oil Delivery to ')
  .replace(/^Order CBD Oil Online in /, 'CBD Oil in ')
  .replace(/^Order CBD Oil for /, 'CBD Oil for '));

// FAQ {q, a}: питання про ціну чи купівлю прибираємо; відповідь, з якої зникло
// перше речення (пряма відповідь) або більша частина, — теж прибираємо.
export const hideFaq = (items) => {
  if (!hideProducts) return items;
  return (items || [])
    .filter((f) => f && !isProductSentence(f.q))
    .filter((f) => {
      const sents = f.a ? sentencesOf(f.a.trim()) : [];
      const kept = sents.filter((x) => !isProductSentence(x));
      return kept.length && kept[0] === sents[0] && kept.length * 2 >= sents.length;
    })
    .map((f) => ({ ...f, a: hideText(f.a) }));
};

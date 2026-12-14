// Чому окремий файл: кожен текст про повернення мусить називати 90-денну гарантію й те,
// що вартість первинної доставки не повертається, інакше перелік умов виглядає повним без них.

export const RETURN_TERMS = {
  tucson: 'A change-of-mind return needs the item unused, resalable and in its original packaging, and the original shipping charge is not refunded. Damaged or defective items are covered by a separate 90-day warranty: once a claim is confirmed, it is settled by refund, store credit or replacement.',
  omaha: 'For a change-of-mind return, the item has to be unused, resalable and still in its original packaging; what you paid for the first shipment is not returned. A 90-day warranty covers damaged or defective items, with a refund, store credit or replacement after the claim is confirmed.',
  kansascity: 'Change-of-mind returns must arrive unused, resalable and in the original packaging, without a refund of the original shipping cost. Separately, damaged or defective items carry a 90-day warranty that ends in a refund, store credit or replacement once confirmed.',
  louisville: 'The original delivery charge stays unrefunded on a change-of-mind return, which also requires original packaging and an unused, resalable item. Damage and defects fall under a 90-day warranty, resolved after confirmation by refund, store credit or a replacement.',
  coloradosprings: 'Only unused, resalable items in original packaging qualify for a change-of-mind return, and original shipping is not refunded. There is also a 90-day warranty for damaged or defective items, offering a refund, store credit or replacement after approval.',
  tulsa: 'If you simply change your mind, the item must be unused, resalable and in original packaging, and the first shipping fee is kept. If an item is damaged or defective, the 90-day warranty applies instead: refund, store credit or replacement once the claim is confirmed.',
  raleigh: 'Original shipping is not part of a change-of-mind refund, and the item must be in original packaging, unused and resalable. A damaged or defective item can be claimed under the 90-day warranty for a refund, store credit or replacement after confirmation.',
  longbeach: 'A change-of-mind return is limited to unused, resalable items in their original packaging, and outbound shipping is not refunded. The 90-day warranty handles damaged or defective items with a refund, store credit or replacement when the claim is confirmed.',
  virginiabeach: 'To return an item you no longer want, keep it unused, resalable and in its original packaging; the original shipping cost is not paid back. Damaged or defective items have their own 90-day warranty, with refund, store credit or replacement on confirmation.',
  albuquerque: 'Returns for a change of mind require original packaging and an unused, resalable product, and they do not include the first shipping charge. Damaged or defective products are warranted for 90 days, with a refund, store credit or replacement for a confirmed claim.',
  sacramento: 'The money spent on original shipping is not refunded when you change your mind, and the item has to be unused, resalable and in original packaging. Damaged or defective items are under a 90-day warranty: refund, store credit or replacement after the claim is verified.',
  sacto: 'A voluntary return takes an unused, resalable item in its original packaging and does not refund the original shipping. A damaged or defective item is instead a 90-day warranty claim, answered with a refund, store credit or replacement once confirmed.',
  fresno: 'When the return is a change of mind, original packaging and an unused, resalable item are required, and original shipping is not refunded. Items that are damaged or defective have a 90-day warranty that provides a refund, store credit or replacement after confirmation.',
  default: 'Change-of-mind returns must be unused, resalable and in original packaging, and the original shipping cost is not refunded. Damaged or defective items are covered by a 90-day warranty.',
};

export const returnTerms = (key) => RETURN_TERMS[key] || RETURN_TERMS.default;

const textOf = (s) => [s.h2, s.p, ...(s.ps || []), ...(s.list || []), ...(s.ol || [])].filter(Boolean).join(' ');

// Одне доповнення на сторінку: в останній розділ про повернення.
export function withTerms(sections, key) {
  const all = sections.map(textOf);
  const [conditions] = returnTerms(key).split(/(?<=\.)\s+/);
  if (all.some((t) => t.includes(conditions))) return sections;
  const warranted = all.some((t) => /90[- ]day/i.test(t));
  if (warranted && all.some((t) => /original shipping/i.test(t))) return sections;
  const add = warranted ? conditions : returnTerms(key);
  let at = -1;
  all.forEach((t, i) => {
    if (/\breturn(s|ed)?\b/i.test(t) && /14|fourteen|two weeks|store[- ]credit/i.test(t)) at = i;
  });
  if (at < 0) return sections;
  const s = sections[at];
  const next = s.p ? { ...s, p: `${s.p} ${add}` }
    : s.list ? { ...s, list: [...s.list, add] }
      : { ...s, p: add };
  return sections.map((x, i) => (i === at ? next : x));
}

import { GEO } from './geo-coords.js';

const km = ([a, b], [c, d]) => {
  const r = Math.PI / 180;
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

// Сортує місця за відстанню від origin ({slug}). Невідомі координати origin — порядок без змін;
// місця без координат ідуть у кінці у вихідному порядку.
export const byDistance = (list, origin) => {
  const from = origin && GEO[origin.slug];
  if (!from) return list;
  const dist = (l) => (GEO[l.slug] ? km(from, GEO[l.slug]) : Infinity);
  return [...list].sort((x, y) => dist(x) - dist(y) || 0);
};

export const citySlug = (city, stateAbbr) =>
  city ? `${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${(stateAbbr || '').toLowerCase()}` : null;

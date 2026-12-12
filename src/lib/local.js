// Тонка обгортка над uniq.js: природні унікальні секції per сторінка (заміна name-dense блоків).
import { uniqueSections, uniqueIntro } from './uniq.js';

export function localLocationSections(loc, neighbors) {
  const abbr = (loc.slug || '').split('-').pop()?.toUpperCase() || '';
  return uniqueSections('loc-' + loc.slug, {
    name: loc.name, abbr, county: loc.county || 'the county',
    state: (loc.state || ''), brand: loc.brand || '',
    neighbors: (neighbors || []).map((n) => n.name),
  }, 48);
}

export function applyLocSections(arr) { return arr; }

export function locIntro(name, abbr, brand, isCity) {
  return isCity
    ? uniqueIntro('loc-intro-' + (abbr || name), { name, abbr, brand })
    : `${name} customers get the full catalog of third-party lab-tested hemp products — full spectrum and broad spectrum CBD oils, CBG and CBN oils. Shipping cost is calculated at checkout; orders are usually dispatched within 2 business days and arrive in 2-7 days with tracking.`;
}

export function denseSections(token, count) {
  return uniqueSections('page-' + token, { name: token, abbr: '', brand: token }, count || 40);
}

export function pageToken(label) {
  return (process.env.SITE_ID || 'us').split('-')[0] + '-' + label.replace(/[^a-z0-9-]/g, '');
}

const PID_ALIAS = {
  '9000mg-full-spectrum-cbd-oil': 'fspoil', '9000mg-broad-spectrum-cbd-oil': 'bspoil',
  '9000mg-cbg-oil': 'cbgoil', '9000mg-cbn-oil': 'cbnoil', '9000mg-liposomal-cbd-oil': 'lipocbd',
  '9000mg-broad-spectrum-liposomal-cbd-oil': 'lipobsp', '9000mg-liposomal-cbg-oil': 'lipocbg',
  '9000mg-liposomal-cbn-oil': 'lipocbn',
};
export function productToken(id) {
  return (process.env.SITE_ID || 'us').split('-')[0] + '-' + (PID_ALIAS[id] || id.replace(/[^a-z0-9]/g, ''));
}

export function localCategoryNote() { return null; }

// hide_products (settings.yaml бази): після astro build прибирає з dist теку
// /products/ (каталог, сторінки й зображення товарів) і дописує в dist/_redirects
// тимчасовий 302 з /products/ на головну. Перемикач вимкнений — dist не чіпає.
// На сайтах з власним доменом той самий 302 робить functions/_middleware.js
// (scripts/gen-redirect-middleware.mjs), бо Cloudflare Pages не застосовує
// _redirects до запитів, які проходять через Functions.
import fs from 'node:fs';
import path from 'node:path';
import { hideProducts } from '../src/lib/hide.js';

const dist = path.resolve('dist');
if (!hideProducts) {
  console.log('[hide-products] hide_products вимкнено — dist без змін');
  process.exit(0);
}

const productsDir = path.join(dist, 'products');
const removed = fs.existsSync(productsDir) ? fs.readdirSync(productsDir).length : 0;
fs.rmSync(productsDir, { recursive: true, force: true });

const redirectsFile = path.join(dist, '_redirects');
const lines = fs.existsSync(redirectsFile) ? fs.readFileSync(redirectsFile, 'utf-8').split('\n') : [];
// Старі редиректи на /products/ ведуть тепер одразу на головну, без ланцюжка.
const kept = lines
  .filter((l) => l.trim() && !/^\/products(\/|\s|$)/.test(l.trim()))
  .map((l) => {
    const [from, to] = l.trim().split(/\s+/);
    return to && /^\/products(\/|$)/.test(to) ? `${from} / 302` : l;
  });
const out = ['/products / 302', '/products/ / 302', '/products/* / 302', ...kept];
fs.writeFileSync(redirectsFile, out.join('\n') + '\n');
console.log(`[hide-products] прибрано dist/products (${removed} записів), _redirects: /products/* -> / 302`);

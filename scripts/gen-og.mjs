// Генерує public/og-image.png 1200x630 для поточного сайту: назва, місто й штат,
// кольори теми, фото товару. Однакова картинка на всіх сайтах видавала б мережу.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { site, products, imgOf, themeName, layoutName, SITE_KEY, hideProducts } from '../src/lib/data.js';

// [змінна макета, запасне значення] — ті самі, що у src/components/home/*.astro
const LAYOUTS = {
  night: { bg: ['--n-bg', '#0d1420'], ink: ['--n-ink', '#e9e6dc'], accent: ['--n-accent', '#c9a86a'], font: 'Fraunces' },
  market: { bg: ['--m-bg3', '#0b0e11'], ink: ['--m-ink', '#dfe5e6'], accent: ['--m-accent', '#3ddc84'], font: 'Space Grotesk' },
  reserve: { bg: ['--r-bg-mid', '#0b1f17'], ink: ['--r-ink', '#e9e2cf'], accent: ['--r-accent', '#c9972f'], font: 'Cinzel' },
  automat: { bg: ['--a-bg', '#15181d'], ink: ['--a-ink2', '#e8e4da'], accent: ['--a-accent', '#d8a548'], font: 'Archivo' },
  deco: { bg: ['--d-bg', '#0a0a0b'], ink: ['--d-ink', '#e6dfc8'], accent: ['--d-accent', '#caa02f'], font: 'Cinzel' },
  shelf: { bg: ['--s-paper2', '#f7f1e5'], ink: ['--s-ink', '#33302a'], accent: ['--s-accent', '#b3542e'], font: 'Fraunces' },
  labsheet: { bg: ['--l-paper2', '#f2f2ef'], ink: ['--l-ink', '#17181a'], accent: ['--l-accent', '#0f6b4f'], font: 'Space Grotesk' },
};

// librsvg/pango не розуміють oklch(), тому кольори тем переводимо в hex
const hex = (color) => {
  const m = String(color).match(/oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)/);
  if (!m) return color;
  const L = m[1] / 100, a = m[2] * Math.cos((m[3] * Math.PI) / 180), b = m[2] * Math.sin((m[3] * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ].map((v) => {
    const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0');
  }).join('');
};

const palette = () => {
  const vars = site.theme?.vars ?? {};
  const lv = LAYOUTS[layoutName];
  if (lv) {
    const pick = ([name, fallback]) => hex(vars[name] ?? fallback);
    return { bg: pick(lv.bg), ink: pick(lv.ink), accent: pick(lv.accent), font: lv.font };
  }
  const css = fs.readFileSync('src/styles/themes.css', 'utf8') + fs.readFileSync('src/styles/global.css', 'utf8');
  const block = css.match(new RegExp(`html\\[data-theme='${themeName}'\\] \\{([^}]*)\\}`))?.[1]
    ?? css.match(/@plugin "daisyui\/theme" \{([^}]*)\}/)[1];
  const token = (name) => block.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1];
  return {
    bg: hex(site.theme?.base ?? token('--color-base-100')),
    ink: hex(site.theme?.content ?? token('--color-base-content')),
    accent: hex(site.theme?.primary ?? token('--color-primary')),
    font: token('--font-display')?.match(/['"]([^'"]+)['"]/)?.[1] ?? 'Fraunces',
  };
};

// Без User-Agent браузера Google Fonts віддає TTF, який приймає pango.
// Системних шрифтів на машині збірки може не бути, тому збій тут зупиняє збірку.
// Один збій мережі не має зупиняти деплой, а тіло помилки не має стати «шрифтом».
const get = async (url) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw new Error(`[gen-og] ${url}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
};
const fontFile = async (family) => {
  const css = String(await get(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@700`));
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
  if (!url) throw new Error(`[gen-og] немає TTF для ${family}`);
  const file = path.join(os.tmpdir(), `og-${family.replace(/ /g, '-')}-${process.pid}.ttf`);
  fs.writeFileSync(file, await get(url));
  return file;
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const { bg, ink, accent, font } = palette();
const file = await fontFile(font);
const text = async (value, color, width, height) => {
  const input = await sharp({ text: { text: `<span foreground="${color}">${esc(value)}</span>`, font: `${font} Bold`, fontfile: file, width, height, rgba: true } }).png().toBuffer();
  return { input, ...(await sharp(input).metadata()) };
};

const hash = [...SITE_KEY].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0) >>> 0;
// hide_products: товари сховані — картинка без фото товару й без рамки під нього.
const photos = hideProducts ? [] : products.map(imgOf).filter(Boolean).map((p) => `public${p}`).filter((p) => fs.existsSync(p));
if (!photos.length && !hideProducts) throw new Error('[gen-og] немає фото товарів у public/products');
const photo = hideProducts ? null : await sharp(photos[hash % photos.length]).flatten({ background: '#ffffff' })
  .resize(420, 500, { fit: 'contain', background: '#ffffff' }).png().toBuffer();

const flip = hash % 2 === 1;
const textX = flip && !hideProducts ? 560 : 80;
const cardX = flip ? 60 : 680;
const title = await text(site.brand, ink, 560, 210);
const place = site.city ? `${site.city}, ${site.state_abbr || site.state}` : '';
const sub = place ? await text(place, accent, 560, 56) : null;
const line = await text('CBD · CBG · CBN oils', ink, 440, 36);
const top = Math.round((630 - (title.height + 34 + (sub ? sub.height + 28 : 0) + line.height)) / 2);
const subTop = top + title.height + 34;

const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect x="0" y="${flip ? 610 : 0}" width="1200" height="20" fill="${accent}"/>
${hideProducts ? '' : `<rect x="${cardX}" y="45" width="460" height="540" rx="16" fill="#ffffff" stroke="${accent}" stroke-width="4"/>\n`}</svg>`;

await sharp({ create: { width: 1200, height: 630, channels: 4, background: bg } })
  .composite([
    { input: Buffer.from(frame), left: 0, top: 0 },
    ...(photo ? [{ input: photo, left: cardX + 20, top: 65 }] : []),
    { input: title.input, left: textX, top },
    ...(sub ? [{ input: sub.input, left: textX, top: subTop }] : []),
    { input: line.input, left: textX, top: sub ? subTop + sub.height + 28 : subTop },
  ])
  .png({ palette: true, quality: 90 })
  .toFile('public/og-image.png');
fs.rmSync(file);
console.log(`[gen-og] public/og-image.png: ${site.brand} (${layoutName}/${themeName}, ${font})`);

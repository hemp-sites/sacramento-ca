// Кладе в public/ значок лише поточного сайту (icons/<SITE_KEY>.svg): favicon.svg,
// favicon.ico і apple-touch-icon.png. Значки інших сайтів у збірку не потрапляють,
// щоб сайти не виглядали однією мережею.
import fs from 'node:fs';
import sharp from 'sharp';

const key = (process.env.SITE_ID || 'us').split('-')[0];
const source = fs.existsSync(`icons/${key}.svg`) ? `icons/${key}.svg` : 'icons/default.svg';
const svg = fs.readFileSync(source);
const png = (size) => sharp(svg, { density: (72 * size) / 64 }).resize(size, size).png().toBuffer();

fs.writeFileSync('public/favicon.svg', svg);
fs.writeFileSync('public/apple-touch-icon.png', await png(180));

// ICO з однією PNG-картинкою 32x32: заголовок 6 байтів і один запис каталогу 16 байтів.
const image = await png(32);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6);
head.writeUInt8(32, 7);
head.writeUInt16LE(1, 10);
head.writeUInt16LE(32, 12);
head.writeUInt32LE(image.length, 14);
head.writeUInt32LE(head.length, 18);
fs.writeFileSync('public/favicon.ico', Buffer.concat([head, image]));
console.log(`[gen-icons] ${source}`);

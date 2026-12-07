// Writes cat-bouquet/intro/cat-sheet.png: every frame, 32x32, in frame order,
// 8 per row, 1 px per pixel (import into Pixelorama as a spritesheet, 32x32 grid).
// Node built-ins only.  Usage: node cat-bouquet/tools/export-sprites.js [--scale=N] [--out=path]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { W, H, FRAMES, FRAME_NAMES, colorAt } from '../intro/sprites.js';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const scale = Math.max(1, parseInt(arg('scale', '1'), 10));
const out = arg('out', fileURLToPath(new URL('../intro/cat-sheet.png', import.meta.url)));
const COLS = 8;
const rows = Math.ceil(FRAME_NAMES.length / COLS);
const pw = COLS * W * scale,
  ph = rows * H * scale;

const px = Buffer.alloc(pw * ph * 4); // RGBA, transparent by default
FRAME_NAMES.forEach((name, n) => {
  const ox = (n % COLS) * W,
    oy = Math.floor(n / COLS) * H;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const hex = colorAt(FRAMES[name], x, y);
      if (!hex) continue;
      const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      for (let sy = 0; sy < scale; sy++)
        for (let sx = 0; sx < scale; sx++) {
          const i = (((oy + y) * scale + sy) * pw + (ox + x) * scale + sx) * 4;
          px[i] = rgb[0];
          px[i + 1] = rgb[1];
          px[i + 2] = rgb[2];
          px[i + 3] = 255;
        }
    }
});

const CRC = new Int32Array(256).map((_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const crc32 = (buf) => {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(pw, 0);
ihdr.writeUInt32BE(ph, 4);
ihdr[8] = 8;
ihdr[9] = 6; // 8-bit RGBA
const raw = Buffer.alloc((pw * 4 + 1) * ph);
for (let y = 0; y < ph; y++) px.copy(raw, y * (pw * 4 + 1) + 1, y * pw * 4, (y + 1) * pw * 4); // filter 0
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0)),
]);
writeFileSync(out, png);
console.log(`wrote ${out} (${pw}x${ph}, ${FRAME_NAMES.length} frames, ${COLS} per row)`);
console.log(FRAME_NAMES.map((n, i) => `${i}:${n}`).join(' '));

// The World Today — Saturday, 5 December 2026.
// A make.fun news-image entry (Node 22, standard library only).
// The program draws a one-page newspaper front page from real news of
// 5 December 2026 and writes it, deterministically, to /output/entry.png
// (or $MAKEFUN_OUTPUT_DIR/entry.png outside the grader container).
// No network, no clock, no randomness: the same run always makes the
// same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

// ---------------------------------------------------------------- font --
// A 5x7 pixel font, drawn from scratch for this page. '#' is ink, '.' is
// blank. Every glyph is 5 columns wide and 7 rows tall; text is laid out
// with one blank column between glyphs and scaled by whole factors.

const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.###.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.###.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  b: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.'],
  c: ['.....', '.....', '.###.', '#...#', '#....', '#...#', '.###.'],
  d: ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####'],
  e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.'],
  f: ['..##.', '.#..#', '.#...', '####.', '.#...', '.#...', '.#...'],
  g: ['.....', '.####', '#...#', '#...#', '.####', '....#', '.###.'],
  h: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#'],
  i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  j: ['...#.', '.....', '..##.', '...#.', '...#.', '#..#.', '.##..'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.'],
  l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  m: ['.....', '.....', '##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
  n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'],
  p: ['.....', '.....', '####.', '#...#', '#...#', '####.', '#....'],
  q: ['.....', '.....', '.####', '#...#', '#...#', '.####', '....#'],
  r: ['.....', '.....', '#.#.#', '##..#', '#....', '#....', '#....'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.'],
  t: ['..#..', '..#..', '####.', '..#..', '..#..', '..#..', '..##.'],
  u: ['.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#'],
  v: ['.....', '.....', '#...#', '#...#', '#...#', '.###.', '..#..'],
  w: ['.....', '.....', '#...#', '#.#.#', '#.#.#', '#.#.#', '.###.'],
  x: ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  y: ['.....', '.....', '#...#', '#...#', '.####', '....#', '.###.'],
  z: ['.....', '.....', '#####', '...#.', '..#..', '.#...', '#####'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '..#..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.#.#.', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '/': ['....#', '...#.', '...#.', '..#..', '..#..', '.#...', '#....'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '%': ['##..#', '##.#.', '....#', '...#.', '..#..', '.#.##', '#..##'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '@': ['.###.', '#...#', '#.#.#', '#.#.#', '#..#.', '#....', '.###.'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '*': ['.....', '..#..', '#.#.#', '.###.', '#.#.#', '..#..', '.....'],
  _: ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
  '•': ['.....', '.....', '..#..', '.###.', '.###.', '..#..', '.....'],
};

// Normalise the few characters the font does not carry.
function norm(ch: string): string {
  if (ch === '’' || ch === '‘') return "'";
  if (ch === '—' || ch === '–') return '-';
  if (ch === '“' || ch === '”') return '"';
  return ch;
}

// -------------------------------------------------------------- canvas --
const W = 1024;
const H = 1024;
const PAPER: [number, number, number] = [248, 243, 230];
const INK: [number, number, number] = [20, 20, 20];
const RED: [number, number, number] = [163, 22, 33];
const SKY: [number, number, number] = [178, 208, 226];
const SEA: [number, number, number] = [96, 138, 168];
const BUILD: [number, number, number] = [74, 74, 82];
const BUILD2: [number, number, number] = [52, 52, 60];
const WHITE: [number, number, number] = [250, 250, 246];
const GREY: [number, number, number] = [90, 86, 76];

type RGB = [number, number, number];

const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = PAPER[0];
  px[i * 3 + 1] = PAPER[1];
  px[i * 3 + 2] = PAPER[2];
}

function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w);
  const y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) setPixel(xx, yy, c);
  }
}

function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  fillRect(x, y, w, t, c);
}

function vline(x: number, y: number, h: number, c: RGB, t = 1): void {
  fillRect(x, y, t, h, c);
}

// Bresenham line.
function drawLine(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    for (let x = cx - dx; x <= cx + dx; x++) setPixel(x, cy + dy, c);
  }
}

// Filled triangle by scanline interpolation.
function fillTriangle(
  x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB,
): void {
  const pts = [[x0, y0], [x1, y1], [x2, y2]].sort((a, b) => a[1] - b[1]);
  const [ax, ay] = pts[0] as [number, number];
  const [bx, by] = pts[1] as [number, number];
  const [cx, cy] = pts[2] as [number, number];
  const lerp = (y: number, xa: number, ya: number, xb: number, yb: number): number =>
    yb === ya ? xa : xa + ((xb - xa) * (y - ya)) / (yb - ya);
  for (let y = ay; y <= cy; y++) {
    const xa = lerp(y, ax, ay, cx, cy);
    const xb = y < by ? lerp(y, ax, ay, bx, by) : lerp(y, bx, by, cx, cy);
    const x0f = Math.ceil(Math.min(xa, xb));
    const x1f = Math.floor(Math.max(xa, xb));
    for (let x = x0f; x <= x1f; x++) setPixel(x, y, c);
  }
}

// ---------------------------------------------------------------- text --
// Text is drawn one glyph at a time: 6*scale pixels per character
// (5 glyph columns plus one blank column), 7*scale tall.

function textWidth(s: string, scale: number): number {
  let w = 0;
  for (const ch of s) {
    if (FONT[norm(ch)]) w += 6 * scale;
  }
  return w === 0 ? 0 : w - scale; // no trailing gap after the last glyph
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): number {
  let cx = x;
  for (const raw of s) {
    const g = FONT[norm(raw)];
    if (!g) {
      cx += 6 * scale;
      continue;
    }
    for (let r = 0; r < 7; r++) {
      const row = g[r] as string;
      for (let col = 0; col < 5; col++) {
        if (row[col] === '#') fillRect(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
  return cx;
}

function drawTextCentered(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}

// Greedy word wrap into lines no wider than maxW pixels.
function wrapText(s: string, maxW: number, scale: number): string[] {
  const words = s.split(/\s+/).filter((w) => w.length > 0);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur === '' ? w : `${cur} ${w}`;
    if (textWidth(trial, scale) <= maxW || cur === '') {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

// Draw wrapped text; returns the y just below the last line.
function drawPara(x: number, y: number, s: string, maxW: number, scale: number, c: RGB, gap = 3): number {
  const lines = wrapText(s, maxW, scale);
  let yy = y;
  for (const line of lines) {
    drawText(x, yy, line, scale, c);
    yy += 7 * scale + gap;
  }
  return yy;
}

// ------------------------------------------------------------------ png --
// Minimal deterministic PNG writer: RGB, filter 0 on every scanline,
// zlib level 9. No ancillary chunks, so the bytes depend only on the
// pixels drawn above.

const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------- illustration --
// Havana skyline under a leaflet-dropping plane: sky, sun, sea, the
// Capitol dome, rooftops, and white leaflets drifting down.

function drawIllustration(bx: number, by: number, bw: number, bh: number): void {
  const SKYC: RGB = SKY;
  const x0 = bx + 2;
  const y0 = by + 2;
  const x1 = bx + bw - 2;
  const y1 = by + bh - 2;
  // Sky and sea.
  fillRect(x0, y0, x1 - x0, 128, SKYC);
  fillRect(x0, y0 + 128, x1 - x0, y1 - (y0 + 128), SEA);
  // Sun.
  fillCircle(x0 + 830, y0 + 34, 22, [250, 214, 110]);
  // Clouds.
  fillCircle(x0 + 120, y0 + 30, 14, WHITE);
  fillCircle(x0 + 142, y0 + 26, 18, WHITE);
  fillCircle(x0 + 164, y0 + 32, 12, WHITE);
  // Rooftops along the waterfront.
  const roofs: [number, number, number, RGB][] = [
    [20, 70, 66, BUILD], [100, 96, 48, BUILD2], [158, 58, 84, BUILD],
    [252, 88, 56, BUILD2], [318, 62, 76, BUILD], [404, 84, 44, BUILD2],
    [640, 80, 64, BUILD], [714, 104, 52, BUILD2], [776, 66, 78, BUILD],
    [864, 92, 60, BUILD2],
  ];
  for (const [rx, rh, rw, rc] of roofs) {
    fillRect(x0 + rx, y0 + 128 - rh, rw, rh, rc);
  }
  // Windows: a few lit panes on the taller blocks.
  for (const [rx, rh, rw] of roofs) {
    for (let wy = y0 + 128 - rh + 10; wy < y0 + 118; wy += 16) {
      for (let wx = x0 + rx + 8; wx < x0 + rx + rw - 6; wx += 14) {
        fillRect(wx, wy, 4, 6, [250, 226, 140]);
      }
    }
  }
  // The Capitol dome, centre-left.
  const dome: RGB = [238, 232, 214];
  fillRect(x0 + 452, y0 + 84, 96, 44, dome);
  fillCircle(x0 + 500, y0 + 84, 34, dome);
  fillRect(x0 + 494, y0 + 44, 12, 12, dome);
  drawLine(x0 + 500, y0 + 44, x0 + 500, y0 + 30, INK);
  fillTriangle(x0 + 500, y0 + 30, x0 + 500, y0 + 40, x0 + 512, y0 + 35, RED);
  // The mystery plane, upper right.
  const px0 = x0 + 690;
  const py0 = y0 + 52;
  fillRect(px0, py0, 52, 6, WHITE);
  fillTriangle(px0 + 52, py0, px0 + 52, py0 + 6, px0 + 64, py0 + 3, WHITE);
  fillTriangle(px0 + 18, py0 + 6, px0 + 34, py0 + 6, px0 + 26, py0 + 22, WHITE);
  fillTriangle(px0 + 6, py0, px0 + 14, py0, px0 + 8, py0 - 12, WHITE);
  fillRect(px0 + 40, py0 + 2, 4, 2, INK);
  // Leaflets drifting down behind the plane.
  const leaves: [number, number][] = [
    [640, 84], [668, 104], [700, 92], [724, 116], [612, 108], [688, 132],
    [652, 138], [716, 150], [628, 148], [676, 162], [706, 172], [644, 176],
  ];
  for (const [lx, ly] of leaves) {
    fillTriangle(x0 + lx, y0 + ly, x0 + lx + 7, y0 + ly + 2, x0 + lx + 2, y0 + ly + 9, WHITE);
  }
  // Birds.
  drawLine(x0 + 300, y0 + 40, x0 + 306, y0 + 46, INK);
  drawLine(x0 + 306, y0 + 46, x0 + 312, y0 + 40, INK);
  drawLine(x0 + 340, y0 + 58, x0 + 345, y0 + 63, INK);
  drawLine(x0 + 345, y0 + 63, x0 + 350, y0 + 58, INK);
}

// -------------------------------------------------------------- layout --
// Front page, top to bottom: rules, masthead, date line, kicker,
// three-line lead headline, subhead, illustration, caption, two
// columns (lead body left, three short stories right), IN BRIEF,
// sources footer.

const MX = 36; // side margin
const CW = W - 2 * MX; // content width, 952

// Top rules.
hline(MX, 22, CW, INK, 3);
hline(MX, 28, CW, INK, 1);

// Masthead.
drawTextCentered(W / 2, 40, 'THE WORLD TODAY', 8, INK);

// Date line.
drawText(MX, 108, 'EST. 2026', 1, GREY);
drawTextCentered(W / 2, 104, 'SATURDAY, 5 DECEMBER 2026', 2, INK);
const rightTag = 'WORLD SOIL DAY';
drawText(W - MX - textWidth(rightTag, 1), 108, rightTag, 1, GREY);

// Rules under the date line.
hline(MX, 128, CW, INK, 3);
hline(MX, 134, CW, INK, 1);

// Lead kicker and headline.
drawText(MX, 148, 'HAVANA - LEAFLETS FROM THE SKY', 2, RED);
drawText(MX, 174, 'MYSTERY PLANE', 5, INK);
drawText(MX, 217, 'DROPS FREEDOM', 5, INK);
drawText(MX, 260, 'LEAFLETS OVER HAVANA', 5, INK);

// Subhead.
drawPara(
  MX,
  306,
  "Cuba calls the flight a 'flagrant violation' of its airspace as a military jet scrambles - the pilot livestreamed the run from Florida.",
  CW,
  2,
  INK,
);

// Illustration.
fillRect(MX, 344, CW, 200, INK);
drawIllustration(MX, 344, CW, 200);
drawPara(
  MX,
  552,
  'A small plane flew over central Havana on Friday, dropping leaflets over the Capitol while a Cuban jet scrambled in pursuit. (Illustration)',
  CW,
  1,
  GREY,
);

// Columns.
const COL_Y = 584;
const LEFT_W = 584;
const RIGHT_X = 644;
const RIGHT_W = W - MX - RIGHT_X; // 344
vline(632, COL_Y, 288, INK, 1);

// Lead body, left column.
drawPara(
  MX,
  COL_Y,
  "A small plane flew over Havana on Friday morning, dropping leaflets calling for freedom of the Cuban people. President Miguel Diaz-Canel denounced the flight as a 'flagrant violation' of Cuban airspace and a 'clear counterrevolutionary provocation', and a Cuban military jet scrambled in pursuit as residents watched from rooftops. The pilot livestreamed the flight on Facebook from inside the cockpit. The plane took off from Summerland Key, Florida, and later landed back there; no group has claimed responsibility. The flight came as Washington steps up economic and military pressure on Havana.",
  LEFT_W,
  2,
  INK,
);

// Short stories, right column.
function shortStory(y: number, kicker: string, headline: string, body: string): number {
  drawText(RIGHT_X, y, kicker, 1, RED);
  let yy = y + 14;
  for (const line of wrapText(headline, RIGHT_W, 2)) {
    drawText(RIGHT_X, yy, line, 2, INK);
    yy += 17;
  }
  yy += 2;
  yy = drawPara(RIGHT_X, yy, body, RIGHT_W, 1, INK, 2);
  return yy + 10;
}

let ry = COL_Y;
ry = shortStory(
  ry,
  'KYIV',
  'BERLIN SENDS MISSILES AFTER EMBASSY HIT',
  "Russian strikes killed at least 25 people across Ukraine on Wednesday and damaged the German embassy in Kyiv. Germany summoned Moscow's ambassador and promised more IRIS-T air-defence missiles. Fresh strikes on Thursday killed at least eight more.",
);
hline(RIGHT_X, ry - 4, RIGHT_W, GREY, 1);
ry = shortStory(
  ry + 6,
  'MARKETS',
  'BITCOIN SLIDES BELOW $50,000',
  'Bitcoin fell below $50,000 on Friday for the first time since August 2024, its worst week since 2022, after a US warning that AI advances could threaten the cryptography securing digital assets. No attack has been shown.',
);
hline(RIGHT_X, ry - 4, RIGHT_W, GREY, 1);
shortStory(
  ry + 6,
  'WASHINGTON',
  'BOLTON GETS SIX MONTHS IN PRISON',
  'Former US national security adviser John Bolton was sentenced on Friday to six months in prison for mishandling classified material. He must also pay a $2.25 million fine and report to prison by 8 February.',
);

// IN BRIEF band.
hline(MX, 880, CW, INK, 2);
drawText(MX, 890, 'IN BRIEF', 2, RED);
const briefs: [string, string][] = [
  ['CHINA', 'Kim Jong Un ends his first state visit to China.'],
  ['AID', 'UN appeals for $2.8bn to fight hunger in the Horn of Africa.'],
  ['LEBANON', 'Grenade attack wounds three soldiers in Lebanon.'],
  ['PAPUA', 'At least 62 killed in unrest in Papua, police say.'],
];
for (let i = 0; i < briefs.length; i++) {
  const [tag, text] = briefs[i] as [string, string];
  const bx = MX + (i % 2) * 484;
  const by = 916 + Math.floor(i / 2) * 26;
  drawText(bx, by, `${tag} -`, 1, RED);
  drawText(bx + textWidth(`${tag} - `, 1), by, text, 1, INK);
}

// Footer.
hline(MX, 972, CW, INK, 1);
drawTextCentered(
  W / 2,
  982,
  'Sources: Reuters, CNN, BBC, WSJ, AP - 5 December 2026 - theworldtoday',
  1,
  GREY,
);

// ----------------------------------------------------------------- main --
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const png = encodePNG();
const outPath = join(outDir, 'entry.png');
writeFileSync(outPath, png);
console.log(`entry.png: ${png.length} bytes, ${W}x${H} pixels -> ${outPath}`);
if (png.length > 1048576) {
  console.error(`picture cap: entry.png is ${png.length.toLocaleString('en-US')} bytes (max 1,048,576)`);
  process.exitCode = 1;
}

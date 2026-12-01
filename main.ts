import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 4);

type Color = [number, number, number, number];
const C = {
  cream: [255, 243, 223, 255] as Color,
  fur: [255, 248, 236, 255] as Color,
  orange: [255, 166, 88, 255] as Color,
  orangeDark: [232, 122, 54, 255] as Color,
  pink: [255, 145, 171, 255] as Color,
  pinkSoft: [255, 183, 197, 190] as Color,
  ink: [38, 50, 56, 255] as Color,
  white: [255, 255, 255, 255] as Color,
  box: [217, 154, 91, 255] as Color,
  boxLight: [238, 183, 116, 255] as Color,
  boxDark: [143, 92, 52, 255] as Color,
  yarn: [255, 127, 165, 255] as Color,
  yarnDark: [218, 82, 125, 255] as Color,
  mint: [178, 242, 213, 160] as Color,
  sky: [186, 225, 255, 150] as Color,
  shadow: [160, 105, 80, 80] as Color,
};

function setPx(x: number, y: number, c: Color) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  const a = c[3] / 255;
  px[i] = Math.round(c[0] * a + px[i] * (1 - a));
  px[i + 1] = Math.round(c[1] * a + px[i + 1] * (1 - a));
  px[i + 2] = Math.round(c[2] * a + px[i + 2] * (1 - a));
  px[i + 3] = 255;
}

function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: Color) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(W - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(x, y, c);
    }
  }
}

function fillCircle(cx: number, cy: number, r: number, c: Color) {
  fillEllipse(cx, cy, r, r, c);
}

function fillPolygon(points: [number, number][], c: Color) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)));
  const x1 = Math.min(W - 1, Math.ceil(Math.max(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys)));
  const y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i];
        const [xj, yj] = points[j];
        const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
        if (crosses) inside = !inside;
      }
      if (inside) setPx(x, y, c);
    }
  }
}

function thickLine(x1: number, y1: number, x2: number, y2: number, width: number, c: Color) {
  const steps = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    fillCircle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, width / 2, c);
  }
}

function heart(cx: number, cy: number, s: number, c: Color) {
  fillCircle(cx - s * 0.42, cy - s * 0.18, s * 0.42, c);
  fillCircle(cx + s * 0.42, cy - s * 0.18, s * 0.42, c);
  fillPolygon([[cx - s * 0.82, cy], [cx + s * 0.82, cy], [cx, cy + s * 1.05]], c);
}

function sparkle(cx: number, cy: number, s: number, c: Color) {
  thickLine(cx - s, cy, cx + s, cy, 7, c);
  thickLine(cx, cy - s, cx, cy + s, 7, c);
  fillCircle(cx, cy, 6, c);
}

// Soft pastel room.
for (let y = 0; y < H; y++) {
  const t = y / (H - 1);
  const r = Math.round(255 - 18 * t);
  const g = Math.round(248 - 38 * t);
  const b = Math.round(232 - 8 * t);
  for (let x = 0; x < W; x++) setPx(x, y, [r, g, b, 255]);
}
fillCircle(150, 150, 120, C.sky);
fillCircle(880, 170, 150, C.mint);
fillCircle(830, 430, 80, [255, 205, 220, 130]);
fillCircle(170, 470, 70, [255, 230, 180, 140]);
sparkle(190, 260, 28, [255, 190, 90, 220]);
sparkle(842, 300, 24, [255, 160, 190, 220]);
heart(205, 360, 34, [255, 145, 171, 210]);
fillEllipse(512, 872, 370, 72, C.shadow);

// Kitten body and head, peeking out of a cardboard box.
fillEllipse(512, 625, 218, 196, C.fur);
fillPolygon([[365, 342], [302, 168], [478, 252]], C.fur);
fillPolygon([[659, 342], [722, 168], [546, 252]], C.fur);
fillPolygon([[372, 318], [336, 218], [438, 268]], C.pinkSoft);
fillPolygon([[652, 318], [688, 218], [586, 268]], C.pinkSoft);
fillCircle(512, 438, 196, C.fur);
fillEllipse(604, 292, 72, 38, C.orange);
fillEllipse(430, 282, 48, 28, [255, 205, 150, 230]);
thickLine(474, 258, 482, 292, 8, C.orangeDark);
thickLine(512, 252, 512, 292, 8, C.orangeDark);
thickLine(550, 258, 542, 292, 8, C.orangeDark);
heart(512, 300, 18, [255, 145, 171, 190]);

// Face: big glossy eyes, tiny nose, whiskers and blush.
fillEllipse(444, 452, 37, 50, C.ink);
fillEllipse(580, 452, 37, 50, C.ink);
fillCircle(432, 434, 12, C.white);
fillCircle(568, 434, 12, C.white);
fillCircle(455, 466, 6, C.white);
fillCircle(591, 466, 6, C.white);
thickLine(416, 404, 444, 394, 6, [120, 90, 80, 200]);
thickLine(580, 394, 608, 404, 6, [120, 90, 80, 200]);
fillEllipse(512, 508, 22, 15, C.pink);
thickLine(512, 522, 512, 536, 6, C.ink);
thickLine(512, 536, 488, 548, 6, C.ink);
thickLine(512, 536, 536, 548, 6, C.ink);
fillEllipse(392, 525, 48, 24, C.pinkSoft);
fillEllipse(632, 525, 48, 24, C.pinkSoft);
thickLine(350, 500, 252, 478, 6, [120, 90, 80, 220]);
thickLine(352, 528, 258, 536, 6, [120, 90, 80, 220]);
thickLine(674, 500, 772, 478, 6, [120, 90, 80, 220]);
thickLine(672, 528, 766, 536, 6, [120, 90, 80, 220]);

// Cardboard box in front, with paws resting on the rim.
fillPolygon([[250, 650], [774, 650], [732, 902], [292, 902]], C.box);
fillPolygon([[774, 650], [732, 902], [664, 902], [690, 650]], C.boxDark);
fillPolygon([[250, 650], [150, 585], [305, 552], [370, 650]], C.boxLight);
fillPolygon([[774, 650], [874, 585], [719, 552], [654, 650]], C.boxLight);
fillEllipse(512, 650, 264, 52, C.boxDark);
fillEllipse(512, 642, 238, 38, [112, 70, 40, 255]);
fillEllipse(392, 662, 76, 40, C.fur);
fillEllipse(632, 662, 76, 40, C.fur);
thickLine(370, 650, 370, 676, 6, [170, 120, 90, 255]);
thickLine(396, 648, 396, 678, 6, [170, 120, 90, 255]);
thickLine(608, 648, 608, 678, 6, [170, 120, 90, 255]);
thickLine(634, 650, 634, 676, 6, [170, 120, 90, 255]);
fillEllipse(392, 674, 18, 10, C.pinkSoft);
fillEllipse(632, 674, 18, 10, C.pinkSoft);
thickLine(330, 760, 694, 760, 8, [190, 125, 72, 180]);
thickLine(352, 826, 672, 826, 8, [190, 125, 72, 140]);

// Yarn ball and a loose string for the small story.
fillCircle(800, 800, 82, C.yarn);
thickLine(735, 760, 862, 828, 9, C.yarnDark);
thickLine(742, 824, 856, 748, 9, C.yarnDark);
thickLine(792, 722, 812, 878, 9, C.yarnDark);
thickLine(718, 800, 882, 800, 8, [255, 170, 195, 220]);
thickLine(724, 846, 650, 884, 8, C.yarnDark);
thickLine(650, 884, 560, 852, 8, C.yarnDark);
heart(828, 610, 26, [255, 145, 171, 220]);

function crc32(buf: Uint8Array): number {
  let table: number[] | undefined = (crc32 as unknown as { table?: number[] }).table;
  if (!table) {
    table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    (crc32 as unknown as { table?: number[] }).table = table;
  }
  let crc = 0xffffffff;
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set(typeBytes, 4);
  out.set(data, 8);
  const crcInput = new Uint8Array(4 + data.length);
  crcInput.set(typeBytes, 0);
  crcInput.set(data, 4);
  view.setUint32(8 + data.length, crc32(crcInput));
  return out;
}

function encodePng(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    const row = y * (1 + W * 4);
    raw[row] = 0;
    raw.set(px.subarray(y * W * 4, (y + 1) * W * 4), row + 1);
  }
  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, W);
  view.setUint32(4, H);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array()),
  ];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const png = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    png.set(part, offset);
    offset += part.length;
  }
  return png;
}

const outPath = process.argv[2] || "/output/entry.png";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, encodePng());

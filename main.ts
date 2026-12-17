// Deny Everything: The Golden Retriever Sofa Cushion Contest
// A golden retriever sits proudly in the middle of an exploded sofa cushion,
// white fluff everywhere, wearing the smuggest innocent face imaginable.
// Painted entirely by code: Node standard library only, no external images,
// no fonts (a small 5x7 bitmap font is drawn by hand), no network.
// Deterministic: a seeded PRNG drives the fluff, so every run is identical.

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette
const C = {
  bg: [16, 58, 56], // deep teal wall
  bgTop: [22, 76, 72],
  floor: [122, 78, 44], // warm wood floor
  floorLine: [96, 58, 32],
  sofa: [214, 48, 64], // punchy red sofa
  sofaDark: [158, 30, 46],
  sofaLight: [238, 92, 104],
  cushionIn: [246, 220, 180], // pale torn lining
  gold: [242, 178, 62], // golden retriever coat
  goldLight: [255, 216, 122],
  goldDark: [196, 116, 28],
  cream: [255, 240, 200], // chest / snout
  black: [24, 20, 18],
  white: [255, 255, 255],
  fluffShade: [226, 232, 236],
  stitch: [255, 240, 200],
};

// The denial, in three short lines (68 chars with newlines, well under 140).
const BUBBLE_LINES = [
  "I DID NOT EAT THE SOFA.",
  "IT EXPLODED. ON ITS OWN.",
  "I WAS NAPPING HERE.",
];

// ---------------------------------------------------------------- canvas
const px = new Uint8Array(W * H * 3);

function setPx(x: number, y: number, col: number[]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = col[0];
  px[i + 1] = col[1];
  px[i + 2] = col[2];
}

function fillRect(x0: number, y0: number, x1: number, y1: number, col: number[]): void {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) setPx(x, y, col);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, col: number[]): void {
  const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(x, y, col);
    }
}

function roundRect(x0: number, y0: number, x1: number, y1: number, r: number, col: number[]): void {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const cx = Math.max(x0 + r, Math.min(x1 - 1 - r, x));
      const cy = Math.max(y0 + r, Math.min(y1 - 1 - r, y));
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r * r || (x >= x0 + r && x < x1 - r) || (y >= y0 + r && y < y1 - r))
        setPx(x, y, col);
    }
}

function polygon(pts: [number, number][], col: number[]): void {
  const ys = pts.map((p) => p[1]);
  const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= y && by > y) || (by <= y && ay > y))
        xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) setPx(x, y, col);
  }
}

function thickLine(x0: number, y0: number, x1: number, y1: number, t: number, col: number[]): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.ceil(len * 2) + 1;
  for (let s = 0; s <= steps; s++) {
    const x = x0 + ((x1 - x0) * s) / steps;
    const y = y0 + ((y1 - y0) * s) / steps;
    ellipse(x, y, t / 2, t / 2, col);
  }
}

// seeded PRNG (mulberry32) so the fluff is identical on every run
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ fluff
function fluffPuff(cx: number, cy: number, r: number, rand: () => number): void {
  // a cluster of overlapping white circles with a shaded underside
  const n = 5 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.55;
    ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, r * (0.35 + rand() * 0.3), r * (0.3 + rand() * 0.25), C.fluffShade);
  }
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.45;
    ellipse(cx + Math.cos(a) * d, cy - r * 0.12 + Math.sin(a) * d * 0.6, r * (0.3 + rand() * 0.28), r * (0.26 + rand() * 0.22), C.white);
  }
}

function fluffField(count: number, cx: number, cy: number, spreadX: number, spreadY: number, rMin: number, rMax: number, seed: number): void {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = cx + (rand() - 0.5) * 2 * spreadX;
    const y = cy + (rand() - 0.5) * 2 * spreadY;
    fluffPuff(x, y, rMin + rand() * (rMax - rMin), rand);
  }
}

// ------------------------------------------------------------- bitmap font
// 5x7 glyphs, rows top-to-bottom, '#' = ink. Uppercase set: big, bold and
// legible at thumbnail size, like a classic cartoon speech balloon.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "01010", "00100", "00100", "00100", "01010", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "01100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function drawText(text: string, cx: number, cy: number, scale: number, col: number[]): void {
  const cw = 5 * scale;
  const gap = scale; // tight tracking so long lines fit the balloon
  const totalW = text.length * cw + (text.length - 1) * gap;
  let x = Math.round(cx - totalW / 2);
  const y0 = Math.round(cy - (7 * scale) / 2);
  for (const ch of text) {
    const glyph = FONT[ch.toUpperCase()] ?? FONT[" "];
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++)
        if (glyph[r][c] === "1") fillRect(x + c * scale, y0 + r * scale, x + (c + 1) * scale, y0 + (r + 1) * scale, col);
    x += cw + gap;
  }
}

// ------------------------------------------------------------------- PNG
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
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type 2: truecolor RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0; // no interlace
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0; // filter: none
    Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------------ scene
function paint(): void {
  // wall + floor
  fillRect(0, 0, W, 800, C.bg);
  fillRect(0, 0, W, 260, C.bgTop);
  fillRect(0, 800, W, H, C.floor);
  for (let y = 856; y < H; y += 56) fillRect(0, y, W, y + 5, C.floorLine);
  for (let x = 120; x < W; x += 260) fillRect(x, 800, x + 5, H, C.floorLine);

  // ---- sofa backrest: three cushions, the middle one burst open ----------
  polygon([[70, 470], [360, 420], [380, 660], [90, 700]], C.sofa);
  polygon([[70, 470], [360, 420], [366, 472], [86, 522]], C.sofaLight);
  thickLine(96, 512, 352, 466, 8, C.sofaDark); // piping
  polygon([[664, 420], [954, 470], [934, 700], [644, 660]], C.sofa);
  polygon([[658, 472], [948, 522], [954, 470], [664, 420]], C.sofaLight);
  thickLine(672, 466, 928, 512, 8, C.sofaDark);
  roundRect(330, 400, 694, 640, 46, C.sofaDark); // middle cushion behind dog
  for (const [bx, by] of [[180, 560], [270, 545], [754, 545], [844, 560]] as [number, number][])
    ellipse(bx, by, 13, 13, C.sofaDark);

  // ---- dog body: sitting proudly upright ----------------------------------
  ellipse(512, 645, 188, 228, C.gold); // torso
  ellipse(512, 690, 98, 160, C.cream); // chest (narrow, so the legs read)
  // front legs: dark outline first so they never read as chest slots
  roundRect(412, 630, 474, 820, 26, C.goldDark);
  roundRect(550, 630, 612, 820, 26, C.goldDark);
  roundRect(420, 638, 466, 812, 22, C.gold);
  roundRect(558, 638, 604, 812, 22, C.gold);

  // ---- head -----------------------------------------------------------------
  // long floppy ears hanging beside the skull, tips at jaw level
  ellipse(348, 415, 50, 132, C.goldDark);
  ellipse(676, 415, 50, 132, C.goldDark);
  ellipse(356, 435, 28, 104, C.gold);
  ellipse(668, 435, 28, 104, C.gold);
  ellipse(358, 460, 13, 66, C.goldLight); // subtle inner ear, same family
  ellipse(666, 460, 13, 66, C.goldLight);
  // skull
  ellipse(512, 358, 160, 148, C.gold);
  ellipse(512, 332, 118, 94, C.goldLight); // forehead sheen
  // scalloped cheek ruff along the jaw (same coat color, just silhouette)
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.15 + i * 0.12);
    ellipse(512 + Math.cos(a) * 128, 358 + Math.sin(a) * 118, 34, 30, C.gold);
  }
  // snout: one cream mass, chin only slightly paler
  ellipse(512, 446, 96, 68, C.cream);
  ellipse(512, 478, 58, 34, [255, 246, 214]);
  // nose
  ellipse(512, 410, 36, 26, C.black);
  ellipse(499, 401, 12, 8, [120, 120, 125]);
  // flat innocent mouth
  thickLine(512, 436, 512, 490, 6, C.black);
  thickLine(486, 492, 538, 492, 8, C.black);
  // side-eye: sclera with pupils slid hard to the viewer's left, away from the mess
  ellipse(436, 340, 36, 32, C.white);
  ellipse(588, 340, 36, 32, C.white);
  ellipse(415, 345, 14, 18, C.black);
  ellipse(567, 345, 14, 18, C.black);
  // smug half-lids: thin gold-dark bars high on each eye + black top outline
  thickLine(406, 320, 466, 316, 8, C.goldDark);
  thickLine(558, 316, 618, 320, 8, C.goldDark);
  thickLine(404, 332, 468, 328, 4, C.black);
  thickLine(556, 328, 620, 332, 4, C.black);
  // raised brows: high, thick, almost horizontal (smug, not worried)
  thickLine(396, 278, 468, 268, 13, C.goldDark);
  thickLine(556, 268, 628, 278, 13, C.goldDark);

  // ---- seat cushions + base rail --------------------------------------------
  polygon([[60, 720], [340, 690], [360, 830], [80, 880]], C.sofa);
  polygon([[60, 720], [340, 690], [346, 736], [72, 764]], C.sofaLight);
  thickLine(88, 756, 338, 728, 8, C.sofaDark);
  polygon([[684, 690], [964, 720], [944, 880], [664, 830]], C.sofa);
  polygon([[678, 736], [958, 764], [964, 720], [684, 690]], C.sofaLight);
  thickLine(686, 728, 936, 756, 8, C.sofaDark);
  fillRect(70, 828, 954, 900, C.sofaDark);
  fillRect(70, 828, 954, 850, C.sofa);
  fillRect(120, 900, 168, 940, C.floorLine);
  fillRect(856, 900, 904, 940, C.floorLine);

  // ---- the burst: lining mound + peeled flaps --------------------------------
  ellipse(512, 858, 235, 62, C.cushionIn);
  polygon([[326, 798], [442, 842], [348, 886], [296, 838]], C.sofaLight);
  polygon([[698, 798], [582, 842], [676, 886], [728, 838]], C.sofaLight);
  polygon([[326, 798], [442, 842], [420, 864], [320, 824]], C.sofa);
  polygon([[698, 798], [582, 842], [604, 864], [704, 824]], C.sofa);

  // fluff first (low, around the base)...
  fluffField(16, 512, 892, 360, 38, 20, 42, 1101);
  fluffField(12, 512, 952, 430, 28, 16, 34, 3303);
  fluffField(8, 512, 660, 320, 130, 10, 22, 2202);
  // ...then the burst seam ON TOP so the tear stays readable.
  // Dark stitches on the pale lining, cream stitches up on the red flaps.
  const tear: [number, number][] = [
    [392, 846], [440, 820], [476, 848], [512, 822], [548, 850], [584, 824], [632, 848],
  ];
  for (let i = 0; i + 1 < tear.length; i++)
    thickLine(tear[i][0], tear[i][1], tear[i + 1][0], tear[i + 1][1], 11, C.black);
  for (const [tx, ty] of tear) {
    thickLine(tx - 16, ty - 28, tx + 12, ty - 36, 8, C.stitch);
    thickLine(tx - 12, ty + 30, tx + 16, ty + 22, 8, C.goldDark);
  }
  // small puffs escaping low (kept off the tear itself)
  fluffPuff(368, 906, 30, rng(8808));
  fluffPuff(656, 908, 32, rng(9909));
  // one heroic tuft stuck to the chest, still denying everything
  fluffPuff(590, 616, 24, rng(6606));

  // front paws planted where the legs meet the lining mound (connected!)
  ellipse(443, 816, 50, 24, C.goldLight);
  ellipse(581, 816, 50, 24, C.goldLight);
  thickLine(428, 808, 428, 826, 7, C.goldDark);
  thickLine(458, 810, 458, 828, 7, C.goldDark);
  thickLine(566, 810, 566, 828, 7, C.goldDark);
  thickLine(596, 808, 596, 826, 7, C.goldDark);

  // ---- speech bubble ---------------------------------------------------------
  const bx0 = 392, by0 = 24, bx1 = 994, by1 = 214;
  // short wide tail ending just above the right brow (black, then white)
  polygon([[540, 208], [662, 208], [606, 256]], C.black);
  polygon([[552, 206], [650, 206], [604, 246]], C.white);
  // balloon: black rounded rect behind a white one = clean outline ring
  roundRect(bx0 - 9, by0 - 9, bx1 + 9, by1 + 9, 52, C.black);
  roundRect(bx0, by0, bx1, by1, 44, C.white);

  const scale = 4;
  const lineH = 7 * scale + 18;
  const cyMid = (by0 + by1) / 2;
  BUBBLE_LINES.forEach((line, i) => {
    drawText(line, (bx0 + bx1) / 2, cyMid + (i - 1) * lineH, scale, C.black);
  });
}

// -------------------------------------------------------------------- main
function main(): void {
  paint();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, png);
  const bubble = BUBBLE_LINES.join("\n");
  console.log(`wrote ${outPath} (${png.length} bytes)`);
  console.log(`bubble text (${bubble.length} chars):\n${bubble}`);
}

main();

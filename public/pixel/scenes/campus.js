// Campus at sunset: curved college building, winding path, cherry blossom, bench with a sleeping cat.
import { E, FULL, H, MARGIN, P, R, W, cat, foliage, gradient, layer, rng, speckle } from '../draw.js';

const LEAF = ['#183641', '#33684a', '#86a043'];
const LEAF_FAR = ['#3b2d6e', '#4d3a80', '#6b4c93'];
const LEAF_LIT = ['#24473f', '#4f7c42', '#d1ac3e'];
const BLOSSOM = ['#a93a98', '#e766bd', '#ffa6dc'];
const LEFT = -MARGIN;
const RIGHT = W + MARGIN;

function glow(g, x, y, r, rgb, a) {
  for (let i = 3; i >= 1; i--) E(g, x, y, Math.round((r * i) / 3), Math.round((r * i) / 3), `rgba(${rgb},${a})`);
}

// Many small clumps inside an ellipse, so tree crowns get a ragged, layered outline.
function crown(g, cx, cy, rx, ry, colors, seed) {
  const r = rng(seed);
  foliage(g, cx, cy, rx * 0.8, ry * 0.8, colors, seed + 1);
  const n = Math.round((rx * ry) / 40) + 6;
  const clumps = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = 0.35 + r() * 0.55;
    clumps.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]);
  }
  clumps.sort((a, b) => a[1] - b[1]);
  clumps.forEach(([x, y], i) => foliage(g, x, y, 5 + Math.round(r() * 4), 4 + Math.round(r() * 3), colors, seed + i + 2));
}

function tree(g, x, base, cy, rx, ry, seed, colors = LEAF) {
  R(g, x - 2, cy, 5, base - cy, '#3a1d35');
  R(g, x + 1, cy, 1, base - cy, '#8a4650');
  P(g, [[x - 1, cy + ry + 6], [x - rx * 0.5, cy], [x - rx * 0.5 + 3, cy]], '#3a1d35');
  P(g, [[x + 1, cy + ry + 6], [x + rx * 0.5, cy], [x + rx * 0.5 - 3, cy]], '#3a1d35');
  E(g, x, base, Math.round(rx * 0.7), 2, 'rgba(30,10,50,0.35)');
  crown(g, x, cy, rx, ry, colors, seed);
}

function hedge(g, x0, x1, top, h, seed) {
  // top: function x -> y
  const r = rng(seed);
  for (let x = x0; x < x1; x += 2) {
    const y = Math.round(top(x) + r() * 2);
    R(g, x, y, 2, h, '#1b3a38');
    R(g, x, y + h - 4, 2, 4, '#12262f');
    R(g, x, y, 2, 2, r() < 0.5 ? '#a6b246' : '#e3bd45');
  }
  for (let i = 0; i < (x1 - x0) * h * 0.07; i++) {
    const x = x0 + r() * (x1 - x0 - 2);
    const d = r();
    R(g, x, top(x) + 2 + d * (h - 5), 2, 1, d < 0.35 ? '#86a043' : d < 0.7 ? '#3d7048' : '#102730');
  }
}

// Piecewise-linear y for x.
const line = (pts) => (x) => {
  let i = 1;
  while (i < pts.length - 1 && x > pts[i][0]) i++;
  const [ax, ay] = pts[i - 1];
  const [bx, by] = pts[i];
  return ay + ((x - ax) / (bx - ax)) * (by - ay);
};

function paintSky(g) {
  gradient(g, 0, 160, ['#4c42ae', '#5c49bd', '#7250c6', '#8c57cb', '#aa60c8', '#c96bc2', '#e579b8', '#f78caa', '#ffa29c', '#ffb690']);
  R(g, LEFT, 160, FULL, 110, '#ffb690');
  // striped sun
  glow(g, 178, 70, 36, '255,170,150', 0.1);
  for (let dy = -19; dy <= 19; dy++) {
    if (dy > 4 && dy % 4 === 0) continue;
    if (dy > 12 && dy % 4 === 1) continue;
    const w = Math.round(21 * Math.sqrt(1 - (dy * dy) / 400));
    R(g, 178 - w, 70 + dy, w * 2, 1, dy < -8 ? '#ffd08a' : dy < 5 ? '#ffb77e' : '#ff9a86');
  }
  const r = rng(11);
  for (let i = 0; i < 70; i++) R(g, LEFT + r() * FULL, r() * 55, 1, 1, r() < 0.3 ? '#ffe9ff' : '#a98fe0');
  // thin streak clouds
  for (let i = 0; i < 46; i++) {
    const x = LEFT + r() * FULL;
    const y = 35 + r() * 85;
    const w = 8 + r() * 30;
    R(g, x, y, w, 1, y < 70 ? '#8a5cc4' : '#f08bb6');
    R(g, x + 4, y + 1, w * 0.6, 1, y < 70 ? '#7a50bb' : '#c565b4');
  }
}

function cloud(g, x, y, s, seed) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const cx = x + (i - 4) * 7 * s + r() * 5;
    const rr = (9 - Math.abs(i - 4) * 1.4) * s * (0.7 + r() * 0.5);
    const cy = y - rr * 0.45;
    E(g, cx, cy, Math.round(rr * 1.3), Math.round(rr * 0.7), '#c566b8');
    E(g, cx - 1, cy - 2, Math.round(rr), Math.round(rr * 0.5), '#ee86b4');
    E(g, cx - 2, cy - 3, Math.round(rr * 0.6), Math.max(1, Math.round(rr * 0.25)), '#ffb0b6');
  }
  R(g, x - 36 * s, y, 72 * s, 2, '#9a55bb');
  R(g, x - 22 * s, y + 2, 52 * s, 1, '#9a55bb');
}

function paintFar(g) {
  const r = rng(21);
  for (let x = LEFT; x < RIGHT; x += 11) {
    const high = x < 120 || x > 400;
    crown(g, x, (high ? 150 : 172) + r() * 18, 13 + r() * 8, 13 + r() * 10, LEAF_FAR, 100 + x + MARGIN);
  }
  R(g, LEFT, 178, FULL, 30, '#3b2d6e');
  speckle(g, LEFT, 165, FULL, 30, ['#6b4c93', '#4d3a80', '#ff9fb0'], 300, 5);
}

// Roof line of the whole building, left wing -> drum -> right block.
const roof = line([[96, 119], [130, 108], [164, 101], [164, 92], [200, 82], [250, 74], [300, 71], [334, 71], [420, 73]]);

function glass(g, x, y, w, h, cols, rows, lit) {
  R(g, x - 1, y - 1, w + 2, h + 2, '#2c1c48');
  const cw = w / cols;
  const rh = h / rows;
  const r = rng(Math.round(x * 7 + y) + 3);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const warm = (j + 0.5) / rows > 1 - lit;
      const px = Math.round(x + i * cw);
      const py = Math.round(y + j * rh);
      const pw = Math.max(1, Math.round(x + (i + 1) * cw) - px - 1);
      const ph = Math.max(1, Math.round(y + (j + 1) * rh) - py - 1);
      R(g, px, py, pw, ph, warm ? ['#ffb347', '#ffd166', '#f08a45'][Math.floor(r() * 3)] : ['#4a3f8f', '#5c4a9e', '#7a55a6'][Math.floor(r() * 3)]);
      if (warm) {
        R(g, px, py, pw, 1, '#ffe9a3');
        if (r() < 0.5) R(g, px, py + ph - 3, pw, 3, '#b4533f');
      } else if (r() < 0.45) R(g, px + 1, py + 1, Math.max(1, pw - 2), 1, '#c777b4');
    }
  }
}

function paintBuilding(g) {
  // left wing (curving away)
  P(g, [[96, 119], [130, 108], [166, 101], [166, 192], [96, 192]], '#8c5078');
  P(g, [[96, 119], [130, 108], [166, 101], [166, 110], [130, 117], [96, 127]], '#e8a59c');
  P(g, [[96, 127], [130, 117], [166, 110], [166, 113], [130, 120], [96, 130]], '#6a3560');
  for (const [x, w, y] of [[100, 6, 138], [108, 10, 134], [130, 14, 125], [157, 7, 120]]) {
    glass(g, x, y, w, 24, w > 8 ? 3 : 2, 3, 0.7);
    glass(g, x, 168, w, 17, 2, 2, 0.6);
  }
  for (const [x, w] of [[120, 8], [146, 9]]) {
    R(g, x, roof(x) + 12, w, 192 - roof(x) - 12, '#d9948f');
    R(g, x, roof(x) + 12, 2, 192 - roof(x) - 12, '#f4b8a0');
    R(g, x + w - 2, roof(x) + 12, 2, 192 - roof(x) - 12, '#9c5a7c');
  }
  R(g, 96, 160, 70, 3, '#6a3560');

  // curved central drum
  for (let x = 164; x < 336; x++) {
    const y = Math.round(roof(x + 0.5));
    R(g, x, y, 1, 192 - y, '#c98189');
    R(g, x, y, 1, 18, '#7e2f4c'); // maroon cornice
    R(g, x, y, 1, 2, '#c4606a');
    R(g, x, y + 18, 1, 6, '#f3bda2'); // stone band
    R(g, x, y + 24, 1, 2, '#8a4a70');
    if (x % 14 === 0) R(g, x, y + 2, 1, 16, '#65223f');
  }
  R(g, 164, 100, 14, 92, '#7e2f4c');
  speckle(g, 164, 105, 14, 85, ['#96405a', '#65223f'], 60, 8);
  glass(g, 189, 113, 12, 72, 2, 8, 0.45);
  glass(g, 216, 103, 56, 46, 6, 5, 0.52);
  glass(g, 287, 99, 21, 54, 3, 6, 0.4);
  glass(g, 288, 160, 20, 26, 3, 3, 0.75);
  for (const [x, w] of [[178, 9], [202, 13], [274, 12], [309, 25]]) {
    const y = Math.round(roof(x + w / 2)) + 20;
    R(g, x, y, w, 192 - y, '#e5a495');
    R(g, x, y, 3, 192 - y, '#ffc9a4');
    R(g, x + w - 3, y, 3, 192 - y, '#a8637d');
    for (let j = y + 9; j < 192; j += 11) R(g, x, j, w, 1, '#bd7885');
    R(g, x - 1, y, w + 2, 3, '#ffd5ad');
  }

  // right block
  R(g, 334, 71, 96, 17, '#f4b79c');
  R(g, 334, 71, 96, 2, '#ffd9ae');
  R(g, 334, 86, 96, 3, '#8a4a70');
  R(g, 334, 89, 96, 103, '#8f3b4c');
  for (let y = 91; y < 190; y += 4) for (let x = 335 + (y % 8 ? 3 : 0); x < 428; x += 7) R(g, x, y, 4, 1, (x + y) % 3 ? '#a9495087' : '#6c2a45');
  for (const x of [338, 353, 368, 383, 398, 413]) {
    glass(g, x, 98, 9, 38, 2, 5, 0.55);
    glass(g, x, 156, 9, 26, 2, 3, 0.8);
    R(g, x - 2, 183, 13, 2, '#f3bda2');
    R(g, x - 3, 90, 2, 100, '#b5586a');
  }
  R(g, 334, 141, 96, 8, '#6c2a45');
  R(g, 334, 140, 96, 2, '#c4606a');

  // entrance: canopy, doors, steps
  glass(g, 212, 161, 60, 28, 8, 3, 1);
  for (const x of [227, 242, 257]) R(g, x, 161, 2, 28, '#3a2250');
  for (const x of [235, 240, 244, 249]) R(g, x, 172, 1, 17, '#4d2a50');
  R(g, 239, 179, 1, 3, '#fff3c0');
  R(g, 245, 179, 1, 3, '#fff3c0');
  R(g, 207, 149, 70, 10, '#6c2a50');
  R(g, 207, 149, 70, 2, '#d98a86');
  R(g, 209, 159, 66, 2, '#2c1c48');
  glow(g, 242, 178, 36, '255,190,90', 0.06);

  // shrubs hugging the walls
  [[104, 188], [120, 190], [140, 189], [158, 192], [176, 191], [305, 191], [325, 188], [346, 192], [366, 189], [390, 192], [412, 190]].forEach(([x, y], i) =>
    crown(g, x, y, 11, 8, LEAF, 400 + i),
  );
}

const leftEdge = line([[LEFT, 262], [0, 254], [60, 245], [105, 233], [140, 226], [158, 219], [163, 213], [172, 207], [204, 199]]);
const rightEdge = line([[280, 199], [290, 205], [308, 209], [350, 212], [390, 218], [430, 228], [480, 244], [RIGHT, 266]]);

function paintGround(g) {
  R(g, LEFT, 195, FULL, 75, '#1d3a3c');
  speckle(g, LEFT, 196, FULL, 74, ['#2f5a40', '#142c35', '#5d7f3e'], 900, 31);

  // paved path, banded dark -> warm
  const path = [[204, 199], [280, 199]];
  for (let x = 310; x <= RIGHT; x += 10) path.push([x, rightEdge(x)]);
  path.push([RIGHT, H], [LEFT, H]);
  for (let x = LEFT; x <= 204; x += 10) path.push([x, leftEdge(x)]);
  g.save();
  g.beginPath();
  path.forEach(([x, y]) => g.lineTo(x, y));
  g.clip();
  ['#e8929a', '#cc7fa0', '#b06fa4', '#9b65a6', '#8a5c9f', '#7a5292', '#694783'].forEach((c, i) => R(g, LEFT, 199 + i * i * 1.45 + i * 1.3, FULL, 72, c));
  const r = rng(41);
  // flagstone joints in perspective
  for (let i = 0, y = 203; y < H; y += 3 + i++) {
    R(g, LEFT, y, FULL, 1, 'rgba(55,25,80,0.35)');
    for (let x = LEFT + r() * 20; x < RIGHT; x += 10 + i * 4 + r() * 8) R(g, x, y, 1, 3 + i, 'rgba(55,25,80,0.3)');
  }
  speckle(g, LEFT, 200, FULL, 70, ['#b9749f', '#5c3f73', '#8d5a96'], 500, 43);
  // sunset sheen spilling from the doorway
  for (const [rx, ry] of [[110, 44], [74, 28], [44, 16]]) E(g, 242, 200, rx, ry, 'rgba(255,170,130,0.13)');
  // wet reflections: [x, spread, count, colour]
  for (const [x, spread, n, c] of [[242, 36, 90, '255,190,100'], [180, 22, 50, '255,160,110'], [106, 9, 25, '255,200,100'], [338, 8, 14, '255,200,100'], [381, 8, 14, '255,200,100'], [445, 12, 20, '255,180,100']]) {
    for (let i = 0; i < n; i++) {
      const d = r();
      R(g, x + (r() - 0.5) * spread * (1 + d * 1.5) - 3, 201 + d * 68, 2 + r() * 8, 1, `rgba(${c},${0.55 - d * 0.3})`);
    }
  }
  g.restore();

  // entrance steps (here so the lawn does not cover them)
  for (let i = 0; i < 4; i++) {
    const x = 210 - i * 4;
    R(g, x, 189 + i * 3, 64 + i * 8, 2, '#e7a0a8');
    R(g, x, 191 + i * 3, 64 + i * 8, 1, '#7d4b86');
  }
  // kerbs
  for (let x = LEFT; x < 204; x++) {
    R(g, x, leftEdge(x) - 3, 1, 3, '#d58fa0');
    R(g, x, leftEdge(x), 1, 2, '#5a3568');
    if (x % 9 === 0) R(g, x, leftEdge(x) - 3, 1, 3, '#8a5280');
  }
  for (let x = 280; x < RIGHT; x++) {
    R(g, x, rightEdge(x) - 2, 1, 2, '#e19ba2');
    R(g, x, rightEdge(x), 1, 2, '#5a3568');
    if (x % 9 === 0) R(g, x, rightEdge(x) - 2, 1, 2, '#8a5280');
  }

  // hedges follow the path
  hedge(g, LEFT, 132, line([[LEFT, 186], [60, 187], [132, 193]]), 33, 51);
  hedge(g, 132, 160, line([[132, 195], [150, 198], [160, 205]]), 14, 52);
  hedge(g, 296, RIGHT, line([[296, 193], [340, 194], [420, 200], [RIGHT, 212]]), 13, 53);
  // leafy bulges so the near hedges read as rounded bushes
  [[-70, 204], [-42, 199], [-8, 205], [24, 197], [52, 206], [80, 199], [112, 207], [136, 204], [402, 209], [436, 214], [474, 215], [522, 220], [556, 222]].forEach(([x, y], i) =>
    crown(g, x, y, 17, 10, i % 3 ? LEAF : LEAF_LIT, 600 + i * 20),
  );
  crown(g, 288, 190, 13, 10, LEAF_LIT, 61);
  crown(g, 187, 192, 9, 7, LEAF_LIT, 62);

  // mid-ground trees
  tree(g, 38, 200, 125, 40, 44, 71);
  tree(g, -52, 202, 112, 42, 56, 72);
  tree(g, 178, 197, 160, 21, 20, 73, LEAF_LIT);
  // conifer
  R(g, 310, 180, 3, 18, '#3a1d35');
  for (let i = 0; i < 9; i++) foliage(g, 311, 135 + i * 6, 3 + i * 1.7, 5, LEAF, 80 + i);
  tree(g, 428, 212, 137, 38, 42, 74, LEAF_LIT);
  tree(g, 512, 214, 118, 45, 54, 75);
}

const BOLLARDS = [[106, 232, 30], [281, 203, 14], [338, 209, 17], [381, 216, 20]];

function bollard(g, x, base, h) {
  const w = h > 22 ? 5 : 3;
  const x0 = x - (w >> 1);
  glow(g, x, base - h, Math.round(h * 0.55), '255,200,90', 0.13);
  E(g, x, base, w + 2, 2, 'rgba(255,180,90,0.35)');
  R(g, x0, base - h + 5, w, h - 5, '#4a2a52');
  R(g, x0, base - h + 5, 1, h - 5, '#c4767a');
  R(g, x0 - 1, base - h - 2, w + 2, 7, '#ffcf6b');
  R(g, x0, base - h - 1, w, 4, '#fff6c9');
  R(g, x0 - 1, base - h - 3, w + 2, 1, '#4a2a52');
}

function paintProps(g) {
  BOLLARDS.forEach((b) => bollard(g, ...b));

  // street lamp with banner
  const x = 452;
  glow(g, x, 62, 34, '255,185,90', 0.09);
  E(g, x, 238, 14, 3, 'rgba(25,8,45,0.45)');
  R(g, x - 2, 74, 5, 164, '#2b1a40');
  R(g, x - 2, 74, 1, 164, '#8a5578');
  R(g, x - 5, 200, 11, 38, '#2b1a40');
  R(g, x - 5, 200, 2, 38, '#6e4468');
  R(g, x - 8, 233, 17, 6, '#2b1a40');
  R(g, x - 7, 197, 15, 4, '#4a2c58');
  R(g, x - 4, 78, 9, 4, '#4a2c58');
  P(g, [[x - 13, 53], [x + 14, 53], [x + 9, 74], [x - 8, 74]], '#2b1a40');
  P(g, [[x - 9, 55], [x + 10, 55], [x + 7, 71], [x - 6, 71]], '#ffb547');
  R(g, x - 4, 57, 9, 12, '#ffe89a');
  R(g, x - 2, 60, 5, 7, '#fffbe0');
  R(g, x, 55, 1, 16, '#2b1a40');
  P(g, [[x - 15, 53], [x - 6, 45], [x + 7, 45], [x + 16, 53]], '#2b1a40');
  R(g, x - 2, 40, 5, 6, '#2b1a40');
  R(g, x - 15, 52, 31, 1, '#c4767a');
  // banner
  R(g, 424, 101, 30, 3, '#2b1a40');
  R(g, 426, 104, 25, 54, '#a8263f');
  R(g, 426, 104, 3, 54, '#d0414a');
  R(g, 446, 104, 5, 54, '#7c1a3c');
  R(g, 428, 106, 21, 1, '#f2a24e');
  R(g, 428, 154, 21, 1, '#f2a24e');
  // letter T
  R(g, 431, 115, 15, 4, '#ffc765');
  R(g, 431, 119, 2, 3, '#ffc765');
  R(g, 444, 119, 2, 3, '#ffc765');
  R(g, 436, 119, 5, 17, '#ffc765');
  R(g, 434, 136, 9, 2, '#ffc765');
  for (const sx of [431, 438, 445]) {
    R(g, sx, 148, 3, 3, '#ffc765');
    R(g, sx + 1, 147, 1, 5, '#ffc765');
  }

  // stone bench
  E(g, 72, 248, 40, 3, 'rgba(25,8,45,0.45)');
  for (const lx of [44, 85]) {
    R(g, lx, 227, 15, 20, '#a86478');
    R(g, lx, 227, 3, 20, '#e29a86');
    R(g, lx + 12, 227, 3, 20, '#6e3d68');
    R(g, lx - 1, 245, 17, 3, '#7d4770');
  }
  R(g, 59, 227, 26, 9, '#7d4770');
  R(g, 38, 219, 68, 8, '#c27a80');
  R(g, 38, 218, 68, 3, '#ffc29a');
  R(g, 38, 226, 68, 1, '#6e3d68');
  speckle(g, 39, 221, 66, 5, ['#a86478', '#e29a86'], 40, 91);

  // backpack leaning on the bench
  E(g, 29, 248, 14, 2, 'rgba(25,8,45,0.45)');
  R(g, 24, 218, 10, 2, '#2c2760');
  R(g, 23, 220, 2, 4, '#2c2760');
  R(g, 33, 220, 2, 4, '#2c2760');
  E(g, 29, 231, 11, 9, '#3d3683');
  R(g, 18, 231, 22, 17, '#3d3683');
  R(g, 18, 231, 3, 17, '#5d4fa6');
  R(g, 36, 229, 4, 19, '#2c2760');
  R(g, 22, 234, 14, 1, '#8a76c8');
  R(g, 23, 237, 13, 9, '#4b4296');
  R(g, 23, 237, 13, 1, '#1f1a48');
  R(g, 29, 238, 2, 3, '#ffc765');

  // mug
  R(g, 85, 207, 10, 11, '#fff1e6');
  R(g, 93, 207, 2, 11, '#d9b4c8');
  R(g, 95, 209, 3, 1, '#fff1e6');
  R(g, 97, 210, 1, 4, '#fff1e6');
  R(g, 95, 214, 3, 1, '#fff1e6');
  R(g, 86, 207, 8, 1, '#6c2a45');
  R(g, 87, 211, 2, 2, '#e8456b');
  R(g, 90, 211, 2, 2, '#e8456b');
  R(g, 88, 212, 3, 2, '#e8456b');
  R(g, 89, 214, 1, 1, '#e8456b');

  // fallen petals
  const r = rng(95);
  for (let i = 0; i < 110; i++) {
    const px = LEFT + r() * r() * 230;
    R(g, px, 244 + r() * 25, 2 + (r() < 0.3), 1, r() < 0.5 ? '#ff95d6' : '#d24fae');
  }
  R(g, 49, 217, 2, 1, '#ff95d6');
  R(g, 101, 218, 2, 1, '#ff95d6');
}

function flower(g, x, y, s, color) {
  R(g, x, y, 1, 10, '#1b3a38');
  for (const [dx, dy] of [[-s, 0], [s, 0], [0, -s], [-s + 1, s], [s - 1, s]]) E(g, x + dx, y + dy, s - 1, s - 1, color);
  E(g, x, y, 1, 1, '#ffd166');
}

function tuft(g, x, y, n, h, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = x + (r() - 0.5) * 26;
    const len = h * (0.5 + r() * 0.6);
    const lean = (r() - 0.5) * 18;
    P(g, [[bx - 2, y], [bx + lean, y - len], [bx + 2, y]], ['#142c35', '#1f4a3c', '#3d6b40'][Math.floor(r() * 3)]);
  }
}

function paintBlossom(g) {
  // trunk and boughs
  P(g, [[-30, 270], [-14, 236], [-12, 130], [-26, 70], [-4, 40], [14, 66], [8, 130], [12, 236], [30, 258], [6, 252], [-8, 266]], '#3a1b30');
  P(g, [[0, 90], [30, 48], [80, 30], [140, 14], [138, 19], [82, 40], [40, 58], [8, 112]], '#3a1b30');
  P(g, [[-10, 62], [10, 20], [40, -5], [54, -5], [24, 24], [8, 62]], '#3a1b30');
  P(g, [[52, 38], [74, 50], [104, 52], [104, 55], [70, 56], [46, 44]], '#3a1b30');
  P(g, [[-20, 80], [-60, 40], [-90, 36], [-90, 48], [-62, 52], [-22, 100]], '#3a1b30');
  const r = rng(131);
  for (let i = 0; i < 110; i++) {
    const y = 80 + r() * 170;
    R(g, -11 + r() * 18, y, 1, 3 + r() * 9, r() < 0.5 ? '#6e3342' : '#241028');
  }
  R(g, 7, 130, 2, 106, '#9a4e52');
  P(g, [[8, 110], [40, 57], [82, 39], [138, 18], [82, 41], [42, 59], [10, 112]], '#9a4e52');
  // blossom canopy
  [[-70, 12, 34, 22], [-35, 30, 28, 22], [-62, 56, 24, 15], [-14, 6, 32, 20], [22, 14, 32, 22], [20, 40, 18, 12], [56, 0, 32, 16], [66, 22, 20, 13], [96, 6, 28, 14], [126, 2, 24, 10], [112, 24, 14, 9], [94, 50, 14, 10], [-20, 58, 15, 11]].forEach(
    ([x, y, rx, ry], i) => crown(g, x, y, rx, ry, BLOSSOM, 140 + i * 30),
  );
  for (let i = 0; i < 90; i++) {
    const x = -80 + r() * 210;
    const y = r() * (x < 30 ? 55 : 30);
    R(g, x - 2, y - 1, 5, 2, '#ffc4ea');
    R(g, x - 1, y - 2, 3, 5, '#ffc4ea');
    R(g, x, y, 1, 1, '#d24fae');
  }
}

function paintFront(g) {
  // overhanging leaves, top right
  [[478, 6, 38, 20], [520, 22, 40, 30], [548, 58, 26, 24], [462, 28, 14, 10]].forEach(([x, y, rx, ry], i) => crown(g, x, y, rx, ry, LEAF, 200 + i * 20));
  // bottom corners; kept outside x 110..350
  tuft(g, -74, 272, 26, 30, 301);
  tuft(g, -4, 272, 22, 22, 302);
  tuft(g, 18, 272, 12, 14, 303);
  for (let i = 0; i < 12; i++) tuft(g, 380 + i * 17, 273, 14, i < 2 ? 22 : 34, 310 + i);
  foliage(g, 430, 268, 30, 12, LEAF, 330);
  foliage(g, 500, 266, 44, 15, LEAF, 331);
  for (const [x, y, s, c] of [[388, 258, 3, '#b25bd8'], [418, 246, 4, '#ff6fb5'], [434, 262, 3, '#ff8fc8'], [462, 238, 4, '#ff6fb5'], [486, 255, 3, '#b25bd8'], [510, 246, 4, '#ff8fc8'], [535, 260, 3, '#ff6fb5'], [404, 264, 2, '#ff8fc8'], [-70, 252, 3, '#ff6fb5'], [-30, 262, 3, '#b25bd8'], [4, 260, 2, '#ff8fc8']]) {
    flower(g, x, y, s, c);
  }
}

// n petals drifting down from the blossom tree.
function petals(g, t, n, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x0 = -60 + r() * 170;
    const y0 = r() * 250;
    const v = 9 + r() * 10;
    const y = 20 + ((y0 + t * v) % 235);
    const x = x0 + (y - 20) * 0.25 + Math.sin(t * 1.3 + i * 2) * 6;
    const flip = Math.floor(t * 3 + i) % 2;
    R(g, x, y, flip ? 3 : 2, flip ? 1 : 2, '#ff95d6');
    R(g, x, y, 1, 1, '#ffd0ee');
  }
}

function fireflies(g, t) {
  const r = rng(171);
  for (let i = 0; i < 26; i++) {
    const x = -70 + r() * 620 + Math.sin(t * (0.3 + r() * 0.4) + i) * 8;
    const y = 120 + r() * 100 + Math.cos(t * (0.4 + r() * 0.4) + i * 3) * 5;
    const a = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    if (a < 0.2) continue;
    g.globalAlpha = a;
    glow(g, x, y, 3, '255,220,100', 0.2);
    R(g, x, y, 1, 1, '#fff3a0');
    g.globalAlpha = 1;
  }
}

export default function campus() {
  const clouds = layer((g) => {
    cloud(g, -40, 62, 0.8, 201);
    cloud(g, 112, 66, 0.9, 202);
    cloud(g, 356, 52, 1.6, 203);
    cloud(g, 262, 32, 0.7, 204);
    cloud(g, 500, 92, 0.9, 205);
    cloud(g, 60, 108, 0.5, 206);
  });
  return [
    {
      depth: 0,
      image: layer(paintSky),
      animate(g, t) {
        const r = rng(13);
        for (let i = 0; i < 18; i++) {
          const x = LEFT + r() * FULL;
          const y = r() * 50;
          if (Math.sin(t * 1.5 + i * 2.3) < 0.6) continue;
          R(g, x - 1, y, 3, 1, '#ffe9ff');
          R(g, x, y - 1, 1, 3, '#ffe9ff');
        }
      },
    },
    {
      depth: 0.08,
      animate(g, t) {
        const x = Math.floor(t * 1.5) % FULL;
        g.drawImage(clouds, x - MARGIN, 0);
        g.drawImage(clouds, x - MARGIN - FULL, 0);
      },
    },
    { depth: 0.18, image: layer(paintFar) },
    {
      depth: 0.3,
      image: layer(paintBuilding),
      animate(g, t) {
        // warm light breathing in the big windows and doorway
        const a = 0.04 + 0.035 * Math.sin(t * 1.2);
        glow(g, 243, 136, 26, '255,205,110', a);
        glow(g, 242, 176, 30, '255,205,110', a);
      },
    },
    { depth: 0.45, image: layer(paintGround) },
    {
      depth: 0.6,
      image: layer(paintProps),
      animate(g, t) {
        const a = 0.07 + 0.04 * Math.sin(t * 2.4);
        BOLLARDS.forEach(([x, base, h]) => glow(g, x, base - h, Math.round(h * 0.4), '255,210,100', a));
        glow(g, 452, 62, 22, '255,200,100', a);
        cat(g, 58, 219, t);
        for (let i = 0; i < 9; i++) {
          const rise = (i * 2 + t * 6) % 18;
          g.globalAlpha = 1 - rise / 20;
          R(g, 89 + Math.round(Math.sin(rise * 0.6 + t * 2) * 1.5) + (i % 2) * 2, 205 - rise, 1, 2, '#fff');
        }
        g.globalAlpha = 1;
        fireflies(g, t);
      },
    },
    { depth: 0.75, front: true, image: layer(paintBlossom), animate: (g, t) => petals(g, t, 28, 181) },
    { depth: 1, front: true, image: layer(paintFront) },
  ];
}

// Sunset library atrium. Back to front: roof + far wall, floor + furniture, pillars + balconies, air, foreground.
import { E, FULL, H, MARGIN, P, R, W, cat, foliage, layer, rng, speckle } from '../draw.js';

const FLOOR = 200;
const LEFT = -MARGIN;
const RIGHT = W + MARGIN;
const LEAF = ['#2f4a35', '#5c7a34', '#c9b23e'];
const BOOKS = ['#c4506a', '#e8914e', '#8a5ab0', '#4a6a9a', '#e8c06a', '#5a8a6a', '#a83a48', '#f0d8b0'];

const lerp = (a, b, k) => a + (b - a) * k;

// A straight or sagging edge from (x0, y0) to (x1, y1); bow > 0 bends it downwards.
const edge = (x0, y0, x1, y1, bow = 0) => (x) => {
  const k = (x - x0) / (x1 - x0);
  return Math.round(lerp(y0, y1, k) + bow * 4 * k * (1 - k));
};

// Soft round glow made of stacked translucent ellipses.
function glow(g, x, y, rx, ry, rgb, strength = 0.07) {
  for (let i = 3; i > 0; i--) E(g, x, y, Math.round((rx * i) / 3), Math.round((ry * i) / 3), `rgba(${rgb},${strength})`);
}

// Slanted fluorescent tube; remembered in `lights` so it can flicker later.
function tube(g, lights, x, y, w, slope = -0.25) {
  glow(g, x + w / 2, y + (w * slope) / 2 + 1, w * 0.8, 7, '255,170,90');
  for (let i = 0; i < w; i++) {
    const yy = y + i * slope;
    R(g, x + i, yy - 1, 1, 1, '#6a3a5a');
    R(g, x + i, yy, 1, 2, '#fff3c4');
    R(g, x + i, yy + 2, 1, 1, '#ffb056');
  }
  lights.push({ x, y, w, slope });
}

function books(g, x, y, w, h, seed) {
  const r = rng(seed);
  for (let bx = x; bx < x + w; ) {
    const bw = r() < 0.3 ? 2 : 1;
    const bh = h - Math.floor(r() * 3);
    R(g, bx, y + h - bh, Math.min(bw, x + w - bx), bh, BOOKS[Math.floor(r() * BOOKS.length)]);
    if (r() < 0.25) R(g, bx, y + h - bh + 1, 1, 1, '#ffe8b0');
    bx += bw + (r() < 0.08 ? 1 : 0);
  }
}

function shelf(g, x, y, w, h, seed, rows = 3) {
  R(g, x, y, w, h, '#4a2238');
  R(g, x, y, w, 1, '#e08a5a');
  R(g, x, y, 1, h, '#a8584a');
  R(g, x + w - 1, y, 1, h, '#2e1430');
  const rowH = (h - 2) / rows;
  for (let i = 0; i < rows; i++) {
    const top = Math.round(y + 2 + i * rowH);
    const next = Math.round(y + 2 + (i + 1) * rowH);
    books(g, x + 2, top, w - 4, next - top - 1, seed * 7 + i + 1);
    R(g, x + 1, next - 1, w - 2, 1, '#b8664a');
  }
}

// Posts and handrail following the floor edge yAt.
function railing(g, x0, x1, yAt, h, gap = 5) {
  for (let x = x0; x < x1; x++) {
    const y = yAt(x);
    R(g, x, y - h, 1, 1, '#d8845e');
    R(g, x, y - h + 1, 1, 2, '#3a1e3e');
    R(g, x, y - 4, 1, 1, '#3a1e3e');
    if ((x - x0) % gap === 0) R(g, x, y - h, (x - x0) % (gap * 4) === 0 ? 2 : 1, h, '#35204a');
  }
}

// Concrete balcony front, drawn column by column so it can curve.
function slab(g, x0, x1, top, thick) {
  const r = rng(x0 + 900);
  for (let x = x0; x < x1; x++) {
    const y = top(x);
    const th = Math.round(typeof thick === 'function' ? thick(x) : thick);
    R(g, x, y, 1, th, '#d98c8c');
    R(g, x, y, 1, 2, '#ffc9a0');
    R(g, x, y + 2, 1, Math.round(th * 0.35), '#eaa08e');
    R(g, x, y + th - 4, 1, 3, '#ae6684');
    R(g, x, y + th - 1, 1, 2, '#5a3260');
    for (let i = 0; i < th / 5; i++) R(g, x, y + 2 + r() * (th - 4), 1, 1, r() < 0.5 ? '#c47a86' : '#f4ac92');
    if (x % 23 === 0) R(g, x, y + 2, 1, th - 5, '#b87082');
  }
}

function plant(g, x, y, s, seed) {
  const r = rng(seed);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * (0.08 + r() * 0.84);
    const len = s * (0.7 + r() * 0.8);
    for (let k = 0; k < len; k += 2) R(g, x + Math.cos(a) * k * 0.7, y - 8 + Math.sin(a) * k, 1, 2, '#2f4a35');
    const lx = x + Math.cos(a) * len * 0.7;
    const ly = y - 8 + Math.sin(a) * len;
    E(g, lx, ly, Math.max(2, Math.round(s / 3.5)), 2, i % 3 ? '#4f7236' : '#2f4a35');
    R(g, lx - 2, ly - 2, 3, 1, '#c9b23e');
  }
  P(g, [[x - 7, y - 9], [x + 7, y - 9], [x + 5, y], [x - 5, y]], '#a8503e');
  R(g, x - 8, y - 11, 16, 3, '#d8764a');
  R(g, x + 3, y - 8, 3, 8, '#7a3440');
}

// Foliage clump with a ragged rim of individual leaves.
function bush(g, x, y, rx, ry, colors, seed) {
  foliage(g, x, y, rx, ry, colors, seed);
  const r = rng(seed + 50);
  for (let i = 0; i < rx * 2; i++) {
    const a = r() * Math.PI * 2;
    const d = 0.8 + r() * 0.4;
    const c = Math.sin(a) < -0.2 && r() < 0.7 ? colors[2] : colors[r() < 0.6 ? 1 : 0];
    R(g, x + Math.cos(a) * rx * d - 1, y + Math.sin(a) * ry * d - 1, 3, 2, c);
    R(g, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d + 1, 2, 1, c);
  }
}

// Trailing vine strands hanging from (x, y).
function vine(g, x, y, spread, len, strands, seed, size = 2) {
  const r = rng(seed);
  for (let s = 0; s < strands; s++) {
    let vx = x + (r() - 0.5) * spread;
    const drop = len * (0.35 + r() * 0.65);
    for (let k = 0; k < drop; k += size + 1) {
      vx += (r() - 0.5) * 2;
      R(g, vx, y + k, 1, size + 1, '#2f3c30');
      const c = r();
      R(g, vx - size, y + k, size + 1, size, c < 0.45 ? '#3d5a30' : c < 0.8 ? '#6f8a34' : '#d4b840');
      if (r() < 0.6) R(g, vx + 1, y + k + 1, size, size, r() < 0.7 ? '#4f6e32' : '#a8a238');
    }
  }
  bush(g, x, y, Math.round(spread * 0.65), Math.max(3, Math.round(spread * 0.25)), LEAF, seed + 5);
}

function window_(g, x, y, w, h, seed) {
  const sky = ['#6a4aa0', '#8a54ac', '#b866ae', '#e480a8', '#f8a098'];
  sky.forEach((c, i) => R(g, x, y + (i * h) / sky.length, w, h / sky.length + 1, c));
  const r = rng(seed);
  for (let tx = x + 4; tx < x + w; tx += 7) {
    const rad = Math.max(3, Math.round(h * (0.12 + r() * 0.18)));
    E(g, Math.min(tx, x + w - 5), y + h - rad, 5, rad, r() < 0.5 ? '#4a3a6e' : '#3a3260');
  }
  speckle(g, x, y + h * 0.65, w, h * 0.35, ['#6a4a80', '#2e2850', '#b0608a'], w, seed + 1);
  for (let mx = x; mx <= x + w; mx += 9) R(g, mx, y, 1, h, '#2e1c42');
  R(g, x, y + h * 0.3, w, 1, '#2e1c42');
  R(g, x, y, w, 2, '#2e1c42');
}

function greenLamp(g, x, y) {
  glow(g, x, y + 2, 9, 7, '255,200,110', 0.1);
  R(g, x, y, 1, 6, '#5a3030');
  R(g, x - 3, y - 2, 7, 3, '#3f9a5e');
  R(g, x - 2, y - 3, 5, 1, '#7ad088');
  R(g, x - 2, y + 1, 5, 1, '#ffe9a0');
}

// Reading table with chairs; y = floor line.
function table(g, x, y, w) {
  R(g, x, y - 10, w, 2, '#c8704a');
  R(g, x, y - 8, w, 2, '#6a2e3a');
  R(g, x + 2, y - 8, 2, 8, '#4a2038');
  R(g, x + w - 4, y - 8, 2, 8, '#4a2038');
  for (let lx = x + 9; lx < x + w - 4; lx += 18) greenLamp(g, lx, y - 16);
  for (let cx = x - 3; cx < x + w; cx += 14) {
    R(g, cx, y - 12, 7, 8, '#5a2a44');
    R(g, cx + 1, y - 11, 5, 1, '#9a4a50');
    R(g, cx - 1, y - 4, 9, 2, '#43203c');
    R(g, cx, y - 2, 1, 4, '#331834');
    R(g, cx + 6, y - 2, 1, 4, '#331834');
  }
}

// ---------- layer 1: roof, skylight, far wall ----------
function paintBack(g, lights) {
  R(g, LEFT, 0, FULL, FLOOR + 2, '#2b1d46');
  R(g, LEFT, 0, FULL, 30, '#241a40');
  // roof planks and rafters fanning out from the skylight
  for (let y = 5; y < 84; y += 6) R(g, LEFT, y, FULL, 1, '#33234f');
  for (let x = LEFT - 60; x < RIGHT + 60; x += 34) {
    const tx = 222 + (x - 222) * 0.4;
    P(g, [[tx, 0], [tx + 4, 0], [x + 9, 92], [x, 92]], '#43305e');
    P(g, [[tx, 0], [tx + 1, 0], [x + 2, 92], [x, 92]], '#6a4678');
  }
  // skylight
  P(g, [[170, 0], [279, 0], [250, 30], [186, 16]], '#1c1436');
  P(g, [[177, 0], [271, 0], [248, 26], [190, 13]], '#8a5cc8');
  P(g, [[197, 9], [265, 6], [248, 26]], '#d884c0');
  P(g, [[222, 18], [256, 16], [248, 26]], '#f8a8b8');
  speckle(g, 192, 2, 64, 16, ['#a874d8', '#c890e0'], 40, 7);
  for (let i = 0; i < 8; i++) P(g, [[184 + i * 13, 0], [186 + i * 13, 0], [176 + i * 11, 28], [174 + i * 11, 28]], '#2b1d46');
  for (const y of [6, 15]) P(g, [[170, y - 5], [280, y + 5], [280, y + 7], [170, y - 3]], '#2b1d46');
  // steel beams
  P(g, [[55, 0], [66, 0], [150, 52], [140, 56]], '#59386a');
  P(g, [[292, 0], [303, 0], [250, 62], [240, 60]], '#6a406e');
  P(g, [[300, 0], [303, 0], [250, 62], [248, 61]], '#b0667a');
  // main concrete roof beam
  const beam = edge(60, 37, 250, 68);
  for (let x = LEFT; x < 250; x++) {
    const y = beam(x);
    R(g, x, y, 1, 11, '#c07c8c');
    R(g, x, y, 1, 2, '#efaa96');
    R(g, x, y + 9, 1, 3, '#6a3e68');
    R(g, x, y + 12, 1, 5, '#3a2552');
  }
  speckle(g, LEFT, 30, 150, 14, ['#a86a86', '#d08c90'], 40, 11);
  for (const [x, y, w] of [[-60, 62, 18], [-14, 74, 18], [72, 77, 22], [160, 88, 24], [205, 99, 20]]) tube(g, lights, x, y, w, -0.4);

  // upper floor: windows, stacks, balcony
  const deck = edge(0, 111, 262, 123);
  for (const [x, w] of [[-86, 52], [-22, 40], [62, 38], [152, 30], [222, 28]]) window_(g, x, 82 + (x > 0 ? x * 0.04 : 0), w, 34, x + 200);
  [[-48, 24], [14, 30], [96, 28], [152, 8], [175, 31], [212, 14]].forEach(([x, w], i) => {
    if (w > 10) shelf(g, x, deck(x) - 30, w, 31, 20 + i);
  });
  railing(g, LEFT, 262, deck, 15);
  slab(g, LEFT, 262, deck, 18);

  // ceiling under the balcony
  for (let x = LEFT; x < 262; x++) {
    const y = deck(x) + 19;
    R(g, x, y, 1, 20, '#4a2c56');
    R(g, x, y + 5, 1, 1, '#6a3e62');
    R(g, x, y + 12, 1, 1, '#6a3e62');
    if (x % 29 === 0) R(g, x, y, 3, 20, '#7a4866');
  }
  for (const [x, y, w] of [[-70, 142, 16], [-20, 141, 20], [10, 146, 16], [66, 146, 22], [104, 150, 22], [152, 152, 24], [200, 154, 22], [228, 160, 16]]) tube(g, lights, x, y, w, -0.18);

  // ground floor back wall
  R(g, LEFT, 158, 360, FLOOR - 156, '#8a4a6e');
  for (const [x, w] of [[-76, 40], [-24, 36], [64, 42], [151, 54], [212, 36]]) window_(g, x, 159, w, 35, x + 400);
  for (const x of [-34, 18, 108, 205, 248]) {
    R(g, x, 156, 7, 46, '#b8707e');
    R(g, x, 156, 2, 46, '#e29a8a');
  }
  R(g, LEFT, 195, 360, 7, '#6a3458');
  shelf(g, -70, 168, 30, 34, 61, 4);
  shelf(g, 62, 164, 22, 37, 62, 4);
  shelf(g, 85, 166, 24, 35, 63, 4);
  shelf(g, 233, 172, 18, 29, 64);
  for (const [x, w] of [[153, 24], [197, 28]]) table(g, x, FLOOR - 3, w);
  table(g, 168, FLOOR + 1, 36);
  table(g, 22, FLOOR - 2, 30);
}

// ---------- layer 2: floor ----------
function paintFloor(g, back) {
  const shades = ['#a04e68', '#c4646c', '#dc7c70', '#d87874', '#c06c7c', '#a45c7c', '#884c70'];
  shades.forEach((c, i) => R(g, LEFT, FLOOR + i * 10, FULL, 11, c));
  // mirror of the far wall
  g.save();
  g.globalAlpha = 0.28;
  g.translate(0, FLOOR * 2);
  g.scale(1, -1);
  g.drawImage(back, 0, 134, FULL, FLOOR - 134, LEFT, 134, FULL, FLOOR - 134);
  g.restore();
  for (const [x, rx] of [[10, 60], [180, 90], [300, 50], [420, 130]]) glow(g, x, FLOOR + 14, rx, 22, '255,170,90', 0.09);
  const r = rng(31);
  // glossy vertical streaks under the warm sources
  for (const [x, w, c] of [[-40, 14, '255,170,100'], [40, 22, '255,150,140'], [135, 26, '255,190,130'], [180, 12, '255,220,150'], [212, 16, '255,200,140'], [276, 30, '255,170,80'], [318, 14, '255,210,150'], [372, 46, '255,160,70'], [446, 28, '255,170,80'], [515, 30, '255,160,70']]) {
    for (let i = 0; i < w * 6; i++) {
      R(g, x + r() * w, FLOOR + 1 + r() * r() * 66, 1, 2 + r() * 7, `rgba(${c},${0.08 + r() * 0.2})`);
    }
  }
  // polished tile seams in perspective
  for (const y of [203, 208, 216, 228, 245, 266]) R(g, LEFT, y, FULL, 1, 'rgba(70,30,80,0.25)');
  for (let i = -9; i <= 9; i++) {
    P(g, [[222 + i * 28, FLOOR + 1], [223 + i * 28, FLOOR + 1], [223 + i * 85, H], [222 + i * 85, H]], 'rgba(70,30,80,0.18)');
  }
  speckle(g, LEFT, FLOOR + 2, FULL, 68, ['rgba(255,225,200,0.35)', 'rgba(90,40,90,0.3)'], 420, 33);
  R(g, LEFT, FLOOR, FULL, 1, '#e89880');
}

// ---------- layer 3: pillars, braces, curved balconies, glass hall ----------
function pillar(g, x, w, top, bottom, seed) {
  R(g, x, top, w, bottom - top, '#e29a8c');
  const side = Math.round(w * 0.32);
  R(g, x, top, side, bottom - top, '#b36e86');
  R(g, x + side, top, 2, bottom - top, '#ffc7a0');
  R(g, x + w - 3, top, 3, bottom - top, '#f4ac90');
  R(g, x - 1, top, 1, bottom - top, '#4a2a52');
  R(g, x + w, top, 1, bottom - top, '#6a3a5e');
  speckle(g, x, top, side, bottom - top, ['#9c5c7e', '#c47e8a', '#a8667e'], (bottom - top) * 1.4, seed);
  speckle(g, x + side + 2, top, w - side - 2, bottom - top, ['#f6b496', '#cc8488', '#ffc8a2', '#d89088'], (bottom - top) * 2.4, seed + 1);
  for (let y = top + 28; y < bottom - 12; y += 34) {
    R(g, x, y, w, 1, '#b87484');
    R(g, x + side + 3, y + 3, 1, 1, '#8a4a6a');
    R(g, x + w - 5, y + 3, 1, 1, '#8a4a6a');
  }
  R(g, x - 2, bottom - 7, w + 4, 7, '#5a3052');
  R(g, x - 2, bottom - 7, w + 4, 1, '#c8807a');
  // reflection
  for (let i = 0; i < 40; i++) R(g, x + (i % 2), bottom + i, w, 1, `rgba(255,185,150,${0.3 * (1 - i / 40)})`);
}

// Y-shaped concrete arm from a pillar up to the roof.
function brace(g, x0, y0, x1, y1, w) {
  P(g, [[x1, y1], [x1 + w, y1], [x0 + w, y0], [x0, y0]], '#c9808c');
  P(g, [[x1 + w - 3, y1], [x1 + w, y1], [x0 + w, y0], [x0 + w - 3, y0]], '#f6ae92');
  P(g, [[x1, y1], [x1 + 3, y1], [x0 + 3, y0], [x0, y0]], '#8a5078');
}

function glassWall(g, x0, x1, top, bottom, seed) {
  const r = rng(seed);
  for (let x = x0; x < x1; x++) {
    const y = top(x);
    const h = bottom(x) - y;
    ['#8a3a4a', '#c45a42', '#e8803c', '#f8a444', '#e88c42', '#b05a46', '#7a3a4a'].forEach((c, i) => R(g, x, y + (i * h) / 7, 1, h / 7 + 1, c));
  }
  // warm interior: ceiling strips, stacks, tables with lamps
  for (let x = x0 + 4; x < x1 - 12; x += 19) {
    const y = top(x);
    const h = bottom(x) - y;
    for (const k of [0.16, 0.3, 0.42]) if (r() < 0.8) R(g, x + r() * 5, y + h * k, 6 + r() * 9, 1, '#ffe6a0');
    if (r() < 0.65) shelf(g, x, Math.round(y + h * 0.48), 15, Math.round(h * 0.3), seed + x);
    const ty = Math.round(y + h * 0.8);
    R(g, x, ty, 16, 2, '#7a3238');
    R(g, x + 2, ty - 5, 5, 9, '#6a2c40');
    R(g, x + 11, ty - 5, 5, 9, '#6a2c40');
    R(g, x + 7, ty - 4, 4, 2, '#8ac878');
    R(g, x + 9, ty - 2, 1, 2, '#4a2030');
  }
  for (let x = x0; x < x1; x++) {
    const y = top(x);
    const h = bottom(x) - y;
    R(g, x, y, 1, 2, '#3a1e44');
    R(g, x, y + h * 0.24, 1, 1, '#4a2448');
    R(g, x, bottom(x) - 3, 1, 3, '#3a1e44');
    if ((x - x0) % 13 === 0) R(g, x, y, 2, h, '#3a1e44');
    if ((x - x0) % 13 === 5) P(g, [[x + 4, y + 3], [x + 6, y + 3], [x, y + h * 0.4], [x - 2, y + h * 0.4]], 'rgba(255,220,200,0.14)');
  }
}

// Dim recess behind a balcony: wall, ceiling shadow and a run of bookcases.
function gallery(g, x0, x1, floorAt, height, seed, step) {
  for (let x = x0; x < x1; x++) {
    const y = floorAt(x);
    R(g, x, y - height, 1, height + 2, '#5a2e52');
    R(g, x, y - height, 1, 5, '#3a2250');
  }
  for (let x = x0 + 4, i = 0; x < x1 - 8; x += step, i++) {
    const h = Math.round(height * 0.7);
    shelf(g, x, floorAt(x + step / 2) - h, Math.min(step - 4, x1 - x), h, seed + i);
  }
}

function paintMid(g, lights) {
  // ---- curved wing between the two right pillars ----
  const a = edge(252, 88, 322, 52, 14); // upper deck
  const b = edge(252, 134, 322, 105, 14); // lower deck
  const c = edge(252, 158, 322, 141, 11); // glass hall ceiling
  const base = edge(252, 199, 322, 207);
  P(g, [[258, 55], [322, 8], [322, 66], [258, 92]], '#3a2452');
  gallery(g, 258, 320, a, 26, 130, 14);
  gallery(g, 258, 320, b, 29, 150, 15);
  glassWall(g, 256, 320, c, base, 41);
  for (let x = 256; x < 320; x++) R(g, x, b(x) + 16, 1, Math.max(0, c(x) - b(x) - 16), '#6a3458');
  railing(g, 256, 320, a, 15, 4);
  slab(g, 256, 320, a, (x) => lerp(12, 17, (x - 256) / 64));
  railing(g, 256, 320, b, 15, 4);
  slab(g, 256, 320, b, (x) => lerp(14, 19, (x - 256) / 64));
  for (let x = 256; x < 320; x++) {
    R(g, x, a(x) + lerp(14, 19, (x - 256) / 64), 1, 4, '#4a2852');
  }
  for (const [x, y, s] of [[268, 111, -0.45], [297, 96, -0.4], [270, 157, -0.35], [299, 148, -0.2]]) tube(g, lights, x, y, 14, s);

  // ---- tall right wing ----
  const A = edge(342, 40, 570, -18, 6);
  const B = edge(342, 107, 570, 62, 10);
  const C = edge(342, 138, 570, 112, 8);
  const D = edge(342, 207, 570, 232);
  R(g, 340, 0, 230, FLOOR + 6, '#3c2250');
  gallery(g, 340, RIGHT, A, 34, 210, 24);
  gallery(g, 340, RIGHT, B, 38, 230, 28);
  glassWall(g, 342, RIGHT, C, D, 57);
  railing(g, 340, RIGHT, A, 17);
  slab(g, 340, RIGHT, A, (x) => lerp(17, 22, (x - 340) / 230));
  // soffit under the upper deck
  for (let x = 340; x < RIGHT; x++) R(g, x, A(x) + lerp(19, 24, (x - 340) / 230), 1, 5, '#552c56');
  railing(g, 340, RIGHT, B, 18);
  slab(g, 340, RIGHT, B, (x) => lerp(19, 27, (x - 340) / 230));
  for (let x = 340; x < RIGHT; x++) {
    const under = B(x) + Math.round(lerp(21, 29, (x - 340) / 230));
    R(g, x, under, 1, Math.max(0, C(x) - under), '#6a3458');
    R(g, x, under, 1, 3, '#4a2450');
  }
  for (const [x, y, w] of [[362, 72, 28], [420, 56, 34], [500, 40, 32], [364, 137, 30], [422, 130, 36], [505, 114, 34]]) tube(g, lights, x, y, w, -0.24);

  // ---- pillars and braces ----
  brace(g, 124, 55, 96, 4, 13);
  brace(g, 137, 55, 166, 0, 13);
  pillar(g, 123, 28, 50, FLOOR + 3, 71);
  brace(g, 240, 70, 218, 38, 9);
  brace(g, 252, 70, 296, 0, 12);
  pillar(g, 242, 20, 66, FLOOR + 3, 81);
  pillar(g, 318, 30, 0, FLOOR + 10, 91);
  pillar(g, 18, 46, 0, FLOOR + 14, 101);
  brace(g, 20, 40, -12, 0, 16);
  pillar(g, -88, 22, 0, FLOOR + 8, 111);

  // balcony slab linking the far left pillars
  const L = edge(-90, 70, 18, 76);
  slab(g, -66, 17, L, 15);
  railing(g, -66, 17, L, 13);

  // warm light catching the concrete
  g.save();
  g.globalCompositeOperation = 'source-atop';
  for (const [x, y, rx, ry] of [[138, 160, 50, 90], [252, 150, 40, 80], [333, 100, 46, 150], [41, 150, 50, 110], [450, 90, 140, 60]]) glow(g, x, y, rx, ry, '255,170,80', 0.07);
  g.restore();

  // ---- greenery ----
  plant(g, 140, FLOOR + 5, 19, 5);
  plant(g, 308, FLOOR + 5, 13, 8);
  plant(g, -42, FLOOR + 8, 26, 9);
  vine(g, 76, 118, 12, 36, 7, 12);
  vine(g, 236, 130, 11, 26, 6, 13);
  vine(g, 260, 128, 9, 12, 4, 14);
  vine(g, 270, 76, 7, 12, 3, 15);
  greenLamp(g, 270, 64);
  vine(g, 356, 100, 17, 30, 8, 16);
  vine(g, 354, 31, 16, 24, 7, 17);
  greenLamp(g, 361, 18);
  vine(g, -40, 70, 15, 40, 8, 18);
}

// ---------- foreground: desk (left), railing (right), overhanging leaves ----------
const CAT = { x: 408, y: 212 };

function paintFront(g) {
  // big hanging planter, top left
  for (const [x, y, rx, ry, s] of [[8, 6, 34, 14, 1], [34, 20, 24, 12, 2], [54, 34, 13, 9, 3], [-30, 8, 34, 16, 4]]) bush(g, x, y, rx, ry, LEAF, s);
  vine(g, 30, 22, 26, 112, 9, 21, 3);
  vine(g, 56, 36, 10, 40, 4, 22, 3);
  vine(g, -48, 14, 30, 78, 8, 23, 3);

  // plant behind the desk
  plant(g, -2, 232, 46, 24);
  plant(g, -62, 240, 38, 25);

  // desk
  P(g, [[-90, 228], [104, 232], [108, 240], [-90, 240]], '#d07a4a');
  R(g, -90, 228, 150, 1, '#ffbc7a');
  R(g, -90, 240, 198, 7, '#7a3438');
  R(g, -90, 247, 198, 2, '#3c1830');
  speckle(g, -90, 230, 192, 9, ['#b0603e', '#e8935a'], 90, 26);
  for (const x of [-70, 96]) {
    R(g, x, 247, 8, 23, '#52223a');
    R(g, x + 6, 247, 2, 23, '#8a3c40');
  }

  // banker lamp
  glow(g, 36, 208, 30, 24, '255,205,110', 0.1);
  E(g, 13, 231, 9, 2, '#8a5a2a');
  R(g, 12, 201, 2, 30, '#c08a3a');
  R(g, 13, 199, 8, 3, '#c08a3a');
  R(g, 18, 197, 5, 6, '#7a4a28');
  P(g, [[24, 192], [49, 192], [55, 205], [18, 205]], '#2f7a4e');
  R(g, 25, 192, 22, 3, '#6cc07a');
  R(g, 28, 196, 10, 2, '#4a9c64');
  R(g, 18, 204, 37, 2, '#1c4a38');
  R(g, 22, 206, 29, 2, '#fff0b0');

  // stacked books
  [['#a83a48', 36, 225], ['#5a7a9a', 33, 220], ['#d89a4e', 38, 215]].forEach(([c, x, y]) => {
    R(g, x, y, 28, 5, c);
    R(g, x + 3, y + 1, 25, 3, '#f4dcc0');
    R(g, x, y, 28, 1, c);
  });
  // open book
  P(g, [[24, 232], [41, 227], [42, 237], [20, 237]], '#fff0d4');
  P(g, [[43, 227], [58, 232], [63, 237], [43, 237]], '#f6dcc0');
  R(g, 20, 237, 44, 2, '#7a2e48');
  R(g, 42, 227, 1, 10, '#b08078');
  for (let i = 0; i < 3; i++) {
    R(g, 27 + i, 230 + i * 2, 11, 1, '#b89088');
    R(g, 46 + i, 230 + i * 2, 11, 1, '#b89088');
  }
  // laptop
  P(g, [[75, 209], [104, 209], [99, 233], [70, 233]], '#3a2848');
  P(g, [[76, 210], [103, 210], [98, 232], [71, 232]], '#6a4a68');
  R(g, 85, 219, 4, 4, '#e8b090');
  R(g, 64, 233, 36, 3, '#8a627a');
  R(g, 64, 233, 36, 1, '#e0a0a0');

  // chair backs
  for (const [x, w] of [[68, 34], [-50, 36]]) {
    R(g, x + 3, 237, w - 6, 2, '#4a2442');
    R(g, x, 239, w, 31, '#3a1c3a');
    R(g, x + 2, 241, w - 4, 29, '#52283e');
    R(g, x + 3, 241, w - 6, 1, '#b8604e');
    R(g, x + w - 4, 243, 2, 27, '#8a4046');
  }

  // railing with a wooden handrail
  for (let x = 358; x < RIGHT; x += 15) {
    R(g, x, 214, 4, 56, '#2e1a42');
    R(g, x + 3, 214, 1, 56, '#a45a62');
  }
  R(g, 354, 223, RIGHT - 354, 3, '#38204a');
  R(g, 354, 261, RIGHT - 354, 5, '#38204a');
  R(g, 354, 261, RIGHT - 354, 1, '#8a4a5e');
  R(g, 352, 211, RIGHT - 352, 3, '#f0a468');
  R(g, 352, 214, RIGHT - 352, 4, '#8a3e3c');
  R(g, 352, 218, RIGHT - 352, 1, '#3c1830');
  speckle(g, 354, 212, RIGHT - 356, 5, ['#c0704a', '#ffc080'], 60, 27);

  // planter spilling over the rail
  vine(g, 463, 208, 34, 56, 13, 28, 3);
  bush(g, 466, 199, 15, 9, LEAF, 29);
  bush(g, 538, 204, 26, 12, LEAF, 30);
  vine(g, 540, 208, 34, 50, 10, 31, 3);
}

export default function library() {
  const lights = [];
  const midLights = [];
  const back = layer((g) => paintBack(g, lights));
  const floor = layer((g) => paintFloor(g, back));
  const mid = layer((g) => paintMid(g, midLights));
  const front = layer(paintFront);

  // Tubes breathe gently; every so often one stutters.
  const flicker = (list) => (g, t) => {
    if (!t) return;
    list.forEach((l, i) => {
      const stutter = (t + i * 3.7) % (11 + (i % 5)) < 0.5 && Math.sin(t * 47) > 0;
      const alpha = stutter ? 0.55 : 0.1 + 0.1 * Math.sin(t * 1.3 + i * 2);
      const color = stutter ? `rgba(90,40,80,${alpha})` : `rgba(255,255,230,${alpha})`;
      for (let x = 0; x < l.w; x++) R(g, l.x + x, l.y + x * l.slope, 1, 2, color);
    });
  };

  const r = rng(99);
  const motes = Array.from({ length: 70 }, () => ({ x: LEFT + r() * FULL, y: r() * 230, v: 2 + r() * 4, p: r() * 6.3 }));
  const stars = [[231, 52], [224, 55], [298, 20], [108, 24], [350, 6]];

  const air = (g, t) => {
    for (const m of motes) {
      const y = (((m.y - t * m.v) % 230) + 230) % 230;
      const x = m.x + Math.sin(t * 0.4 + m.p) * 6;
      R(g, x, y, 1, 1, `rgba(255,220,160,${0.35 + 0.3 * Math.sin(t * 1.5 + m.p)})`);
    }
    stars.forEach(([x, y], i) => {
      const a = 0.65 + 0.35 * Math.sin(t * 2 + i * 1.9);
      R(g, x - 2, y, 5, 1, `rgba(255,190,110,${a * 0.5})`);
      R(g, x, y - 2, 1, 5, `rgba(255,190,110,${a * 0.5})`);
      R(g, x, y, 1, 1, `rgba(255,245,210,${a})`);
    });
  };

  // soft shafts of dusk light falling from the skylight
  const shafts = layer((g) => {
    for (const [x, w, a] of [[188, 14, 0.07], [214, 24, 0.05], [248, 10, 0.07]]) {
      P(g, [[x, 8], [x + w, 14], [x - 52 + w * 2, 205], [x - 82, 205]], `rgba(220,150,255,${a})`);
    }
  });

  return [
    { depth: 0.15, image: back, animate: flicker(lights) },
    { depth: 0.25, image: floor },
    { depth: 0.45, image: mid, animate: flicker(midLights) },
    { depth: 0.6, image: shafts, animate: air },
    {
      depth: 0.9,
      front: true,
      image: front,
      animate: (g, t) => {
        glow(g, 36, 214, 22, 14, '255,215,130', 0.025 + 0.015 * Math.sin(t * 3));
        // tail flick
        const tip = Math.round(Math.sin(t * 1.4) * 2);
        R(g, CAT.x - 13, CAT.y - 2, 3, 7, '#d8783a');
        R(g, CAT.x - 13 + tip, CAT.y + 5, 3, 4, '#fff1dc');
        cat(g, CAT.x, CAT.y, t);
      },
    },
  ];
}

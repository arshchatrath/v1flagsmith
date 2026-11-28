// Hard-edged pixel primitives: everything is fillRect on whole pixels, so no anti-aliasing.
export const W = 480; // design width; screen centre is x = 240
export const H = 270;
export const MARGIN = 90; // layers extend this far past each side for wide screens and parallax
export const FULL = W + MARGIN * 2;

// Offscreen layer. paint(g) uses design coordinates, x from -MARGIN to W + MARGIN.
export function layer(paint) {
  const canvas = document.createElement('canvas');
  canvas.width = FULL;
  canvas.height = H;
  const g = canvas.getContext('2d');
  g.translate(MARGIN, 0);
  paint(g);
  return canvas;
}

export function R(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Scanline polygon fill. points: [[x, y], ...]
export function P(g, points, color) {
  const ys = points.map((p) => p[1]);
  g.fillStyle = color;
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const hits = [];
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      if (y1 <= y + 0.5 !== y2 <= y + 0.5) hits.push(x1 + ((y + 0.5 - y1) / (y2 - y1)) * (x2 - x1));
    });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const left = Math.round(hits[i]);
      g.fillRect(left, y, Math.max(1, Math.round(hits[i + 1]) - left), 1);
    }
  }
}

// Filled ellipse.
export function E(g, cx, cy, rx, ry, color) {
  g.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry + ry)));
    g.fillRect(Math.round(cx) - w, Math.round(cy) + dy, w * 2, 1);
  }
}

// Seeded random (seed must be a positive integer), so the art is the same on every load.
export function rng(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export function speckle(g, x, y, w, h, colors, count, seed) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    R(g, x + r() * (w - 2), y + r() * (h - 1), r() < 0.5 ? 1 : 2, 1, colors[Math.floor(r() * colors.length)]);
  }
}

// Full-width banded gradient with dithered band edges.
export function gradient(g, y, h, colors) {
  const band = h / colors.length;
  colors.forEach((color, i) => {
    R(g, -MARGIN, y + i * band, FULL, band + 1, color);
    const next = colors[i + 1];
    if (next) for (let x = -MARGIN; x < W + MARGIN; x += 2) R(g, x + (i % 2), y + (i + 1) * band - 1, 1, 1, next);
  });
}

// Clump of leaves with shaded underside and lit top.
export function foliage(g, cx, cy, rx, ry, [dark, mid, light], seed) {
  const r = rng(seed);
  E(g, cx, cy, rx, ry, dark);
  const dots = Math.round(rx * ry * 0.22);
  for (let i = 0; i < dots; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    R(g, x, y, 3, 2, y < cy - ry * 0.25 && r() < 0.6 ? light : r() < 0.7 ? mid : dark);
  }
}

// Sleeping cat with floating z's. (x, y) = bottom centre; t = seconds.
export function cat(g, x, y, t) {
  const breathe = Math.sin(t * 2) > 0 ? 1 : 0;
  E(g, x, y - 5 - breathe, 11, 5 + breathe, '#e9954f');
  E(g, x - 3, y - 3, 7, 3, '#fff1dc');
  E(g, x + 9, y - 7, 6, 5, '#f0a35a');
  R(g, x + 4, y - 15, 3, 4, '#d8783a');
  R(g, x + 11, y - 15, 3, 4, '#d8783a');
  R(g, x + 6, y - 7, 2, 1, '#2a1430');
  R(g, x + 11, y - 7, 2, 1, '#2a1430');
  R(g, x + 7, y - 5, 5, 2, '#fff1dc');
  R(g, x - 13, y - 3, 6, 3, '#d8783a');
  const rise = Math.floor((t * 5) % 10);
  for (const [dx, dy] of [[16, -18], [21, -25]]) {
    const zy = y + dy - rise;
    R(g, x + dx, zy, 4, 1, '#fff');
    R(g, x + dx + 2, zy + 1, 1, 1, '#fff');
    R(g, x + dx + 1, zy + 2, 1, 1, '#fff');
    R(g, x + dx, zy + 3, 4, 1, '#fff');
  }
}

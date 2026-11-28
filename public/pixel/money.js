// Money pile and four cheering characters on the 270px-tall stage canvas.
import { H, R } from './draw.js';

const CHEER = 2; // seconds
const FALL = 0.6;

const LOOKS = [
  { skin: '#f2c19b', hair: '#3b1f4a', shirt: '#ff7a59', legs: '#3d2b6b', style: 'short' },
  { skin: '#a86b45', hair: '#1c1024', shirt: '#33b6a6', legs: '#2b2d55', style: 'long' },
  { skin: '#d99a6c', hair: '#7a3320', shirt: '#9b6bff', legs: '#4a2340', style: 'bun' },
  { skin: '#7c4a32', hair: '#ffd23f', shirt: '#e8527a', legs: '#1f3a5f', style: 'cap' },
];

// Heap slots as [dx, dy] from the bottom centre, ordered so the pile grows from the middle outwards.
const SLOTS = [12, 11, 10, 9, 8, 7, 6, 5, 4]
  .flatMap((count, row) => Array.from({ length: count }, (_, i) => [(i - (count - 1) / 2) * 8, -row * 5]))
  .sort((a, b) => Math.abs(a[0]) * 0.35 - a[1] - (Math.abs(b[0]) * 0.35 - b[1]));

// About 24x36. (x, y) = bottom centre.
function person(g, x, y, { skin, hair, shirt, legs, style }, bob, cheer) {
  const top = y - 36 + bob;
  R(g, x - 6, y - 11, 5, 9, legs);
  R(g, x + 1, y - 11, 5, 9, legs);
  R(g, x - 7, y - 2, 6, 2, '#1c1024');
  R(g, x + 1, y - 2, 6, 2, '#1c1024');
  if (style === 'long') R(g, x - 8, top + 5, 16, 14, hair);
  R(g, x - 7, top + 15, 14, y - 11 - (top + 15), shirt);
  for (const side of [-1, 1]) {
    const arm = side < 0 ? x - 11 : x + 7;
    if (cheer) {
      R(g, arm, top + 8, 4, 10, shirt);
      R(g, arm + side, top + 3, 4, 5, skin);
    } else {
      R(g, arm, top + 16, 4, 8, shirt);
      R(g, arm, top + 24, 4, 3, skin);
    }
  }
  R(g, x - 6, top + 4, 12, 11, skin);
  R(g, x - 7, top + 2, 14, 4, hair);
  R(g, x - 7, top + 6, 2, 4, hair);
  R(g, x + 5, top + 6, 2, 4, hair);
  if (style === 'short') R(g, x - 3, top, 8, 2, hair);
  if (style === 'bun') R(g, x - 3, top - 2, 6, 4, hair);
  if (style === 'cap') R(g, x - 2, top + 4, 11, 2, hair);
  R(g, x - 4, top + 8, 2, 2, '#1c1024');
  R(g, x + 2, top + 8, 2, 2, '#1c1024');
  R(g, x - 2, top + 12, 4, cheer ? 2 : 1, '#7a2340');
}

function coins(g, x, y) {
  for (let i = 0; i < 3; i++) {
    R(g, x - 4, y - 3 - i * 2, 9, 2, '#d8902a');
    R(g, x - 3, y - 3 - i * 2, 7, 1, '#ffd23f');
  }
  R(g, x - 1, y - 7, 3, 1, '#fff3b0');
}

function notes(g, x, y) {
  R(g, x - 7, y - 7, 14, 7, '#1f6b4a');
  R(g, x - 6, y - 6, 12, 5, '#5fcf80');
  R(g, x - 2, y - 7, 4, 7, '#fff1dc');
  R(g, x - 1, y - 5, 2, 3, '#e8527a');
}

function bag(g, x, y) {
  R(g, x - 6, y - 10, 13, 10, '#b9773f');
  R(g, x - 5, y - 11, 11, 11, '#d99a55');
  R(g, x - 2, y - 14, 5, 3, '#d99a55');
  R(g, x - 3, y - 12, 7, 1, '#7a2340');
  // rupee sign
  for (const [dx, dy, w] of [[-2, -10, 5], [0, -9, 1], [-2, -8, 5], [0, -7, 1], [-2, -6, 2], [-1, -5, 1], [0, -4, 1], [1, -3, 1]]) {
    R(g, x + dx, y + dy, w, 1, '#3b1f4a');
  }
}

export function createMoney() {
  let born = []; // one drop time per unit of money
  let cheerUntil = 0;

  return {
    add(count, nowSeconds) {
      for (let i = 0; i < count && born.length < SLOTS.length; i++) born.push(nowSeconds + i * 0.08);
      cheerUntil = nowSeconds + CHEER;
    },
    reset() {
      born = [];
      cheerUntil = 0;
    },
    draw(g, centreX, nowSeconds, still) {
      // Tall phones crop the canvas sideways, so squeeze everything into what is visible.
      const half = Math.min(g.canvas.width, (H * innerWidth) / innerHeight) / 2;
      const outer = Math.min(105, half - 12);
      const inner = outer * 0.72;
      const squeeze = Math.min(1, (inner - 12) / 52);
      const cheer = nowSeconds < cheerUntil;

      [-outer, -inner, inner, outer].forEach((dx, i) => {
        const bob = still ? 0 : Math.sin(nowSeconds * (cheer ? 12 : 2.5) + i * 1.7) > 0 ? (cheer ? -3 : 1) : 0;
        person(g, Math.round(centreX + dx), H - 12, LOOKS[i], bob, cheer);
      });

      born
        .map((time, i) => ({ time, i, x: centreX + SLOTS[i][0] * squeeze, y: H - 3 + SLOTS[i][1] }))
        .sort((a, b) => a.y - b.y) // back (higher) first
        .forEach(({ time, i, x, y }) => {
          const age = still ? FALL : nowSeconds - time;
          if (age < 0) return;
          const drop = (1 - Math.min(1, age / FALL) ** 2) * 120;
          const item = i % 7 === 3 ? bag : i % 3 === 1 ? notes : coins;
          item(g, Math.round(x), Math.round(y - drop));
        });
    },
  };
}

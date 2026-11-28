import { H, MARGIN, W } from './draw.js';
import campus from './scenes/campus.js';
import library from './scenes/library.js';
import { createMoney } from './money.js';

const SCENES = { library, campus };

// A scene is a back-to-front list of layers: { depth, image?, animate?(g, t), front? }.
// depth 0 = far (barely moves) to 1 = near. front layers are drawn over the money and characters.
// liftPx() = screen pixels to raise the characters and money, so bottom controls do not cover them.
export function createStage(canvas, liftPx = () => 0) {
  const g = canvas.getContext('2d');
  const money = createMoney();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let layers = [];
  let pointer = 0;
  let sway = 0;

  const resize = () => {
    // internal width follows the window shape, so phones see a centred crop at full height
    canvas.width = Math.max(200, Math.min(W + 2 * (MARGIN - 12), Math.round((H * innerWidth) / innerHeight)));
    canvas.height = H;
    g.imageSmoothingEnabled = false;
  };
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => (pointer = e.clientX / innerWidth - 0.5));
  resize();

  const now = () => performance.now() / 1000;

  function frame() {
    const t = still ? 0 : now();
    if (!still) sway += (pointer + Math.sin(t * 0.25) * 0.25 - sway) * 0.04;
    const left = Math.round((canvas.width - W) / 2); // screen x of design x = 0

    const paint = (item) => {
      const shift = left - Math.round(sway * item.depth * 16);
      if (item.image) g.drawImage(item.image, shift - MARGIN, 0);
      if (item.animate) {
        g.save();
        g.translate(shift, 0);
        item.animate(g, t);
        g.restore();
      }
    };

    layers.filter((item) => !item.front).forEach(paint);
    g.save();
    g.translate(0, -Math.round((liftPx() * H) / innerHeight));
    money.draw(g, Math.round(canvas.width / 2), now(), still);
    g.restore();
    layers.filter((item) => item.front).forEach(paint);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    setTheme: (name) => (layers = SCENES[name]()),
    addMoney: (units) => money.add(units, now()),
    resetMoney: () => money.reset(),
  };
}

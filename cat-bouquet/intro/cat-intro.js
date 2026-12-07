// Pixel-cat intro for the copied bouquet page.
// window.catIntro() plays the intro on a full-screen canvas and resolves when it
// has faded out; the page then starts its bloom. Tap/click/key skips.
// prefers-reduced-motion: the hold frame for 1 s, then the bloom.
import { W, H, PALETTE, FRAMES } from './sprites.js';

const TICK = 1000 / 12; // 12 fps

/* ---------- timeline: { frame, scale, x, y, ms } ----------
   scale: sprite pixel size in "units"; x, y: offset of the cat's feet from the
   stage anchor (screen centre, 80% down), in units. One unit is a whole number
   of device pixels (see layout()), so every sprite pixel stays crisp. */
const run = (frame, ticks, scale = 6, x = 0, y = 0) => ({ frame, scale, x, y, ms: ticks * TICK });
const WALK = ['walk0', 'walk1', 'walk2', 'walk3'];

export const TIMELINE = [
  // 1. walk-in (~2.7 s): toward the camera, 3x → 6x, bob on the passing frames
  ...[3, 4, 5, 6].flatMap((s) =>
    [0, 1, 2, 3, 0, 1, 2, 3].map((i) => run(WALK[i], 1, s, 0, (s - 6) * 18 - (i % 2 ? s : 0))),
  ),
  // 2. stop (0.5 s): settle, tail swish, one blink
  run('stand', 2),
  run('stand_swish', 2),
  run('stand_blink', 1),
  run('stand', 1),
  // 3. shy (1 s): paws behind back, glancing aside, blush, ears back
  run('shy0', 4),
  run('shy1', 4),
  run('shy0', 4),
  // 4. reveal (1 s): paws come forward with the bouquet, sparkle burst
  run('reveal0', 2),
  run('reveal1', 2),
  run('reveal2', 2),
  run('reveal3a', 1),
  run('reveal3b', 1),
  run('reveal3a', 1),
  run('reveal3b', 1),
  run('reveal3a', 1),
  run('reveal3b', 1),
  // 5. hold (1.5 s): happy, tail up, bouquet held out
  run('hold0', 3),
  run('hold1', 3),
  run('hold0', 3),
  run('hold1', 3),
  run('hold0', 3),
  run('hold1', 3),
];
const REDUCED = [run('hold0', 12)];
const FADE_MS = 600;

/* ---------- pre-render every frame once (1 px per sprite pixel) ---------- */
let cache = null;
function prerender() {
  cache = {};
  const rgb = Object.fromEntries(
    Object.entries(PALETTE).map(([k, hex]) => [k, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]),
  );
  for (const [name, grid] of Object.entries(FRAMES)) {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d');
    const img = cx.createImageData(W, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = rgb[grid[y][x]];
        if (!c) continue;
        const i = (y * W + x) * 4;
        img.data[i] = c[0];
        img.data[i + 1] = c[1];
        img.data[i + 2] = c[2];
        img.data[i + 3] = 255;
      }
    cx.putImageData(img, 0, 0);
    cache[name] = cv;
  }
}

function play() {
  if (!cache) prerender();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeline = reduced ? REDUCED : TIMELINE;
  const total = timeline.reduce((t, e) => t + e.ms, 0);

  const cv = document.createElement('canvas');
  cv.id = 'catIntro';
  cv.setAttribute('aria-label', 'A black cat walks up shyly and offers you a bouquet. Tap to skip.');
  cv.setAttribute('role', 'img');
  Object.assign(cv.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    zIndex: '4',
    cursor: 'pointer',
    background: '#000',
    imageRendering: 'pixelated',
    transition: `opacity ${FADE_MS}ms ease-out`,
  });
  document.body.appendChild(cv);
  const gate = document.getElementById('gate'); // still fading out above us: let taps through to skip
  if (gate) gate.style.pointerEvents = 'none';
  const ctx = cv.getContext('2d');

  let unit = 1,
    ax = 0,
    ay = 0;
  function layout() {
    // canvas in device pixels; unit = whole device pixels per sprite px at 1x
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
    unit = Math.max(1, Math.floor(Math.min(cv.width, cv.height * 0.85) / 300));
    ax = Math.round(cv.width / 2);
    ay = Math.round(cv.height * 0.8);
  }
  layout();
  addEventListener('resize', layout);

  function draw(e) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const px = e.scale * unit; // device pixels per sprite pixel (integer)
    const w = W * px;
    const left = ax - Math.round(w / 2) + e.x * unit;
    const top = ay - H * px + e.y * unit;
    // soft pink spotlight so the black cat reads against the black page
    const g = ctx.createRadialGradient(
      ax + e.x * unit,
      top + w * 0.55,
      0,
      ax + e.x * unit,
      top + w * 0.55,
      w * 0.95,
    );
    g.addColorStop(0, 'rgba(255,170,205,0.30)');
    g.addColorStop(0.55, 'rgba(120,40,80,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(ax + e.x * unit, ay - px, w * 0.34, px * 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cache[e.frame], left, top, w, w);
  }

  return new Promise((resolve) => {
    let start = 0,
      raf = 0,
      done = false;
    function finish(fast) {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      draw(timeline[timeline.length - 1]);
      cv.style.transitionDuration = `${fast ? 250 : FADE_MS}ms`;
      cv.style.opacity = '0';
      setTimeout(
        () => {
          removeEventListener('resize', layout);
          removeEventListener('keydown', onKey, true);
          cv.remove();
          resolve();
        },
        fast ? 250 : FADE_MS,
      );
    }
    function onKey(ev) {
      if ([' ', 'Enter', 'Escape'].includes(ev.key)) {
        ev.preventDefault();
        ev.stopPropagation();
        finish(true);
      }
    }
    cv.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      finish(true);
    });
    addEventListener('keydown', onKey, true);
    function frame(now) {
      if (!start) start = now;
      let t = now - start;
      if (t >= total) return finish(false);
      let e = timeline[0];
      for (const entry of timeline) {
        e = entry;
        if ((t -= entry.ms) < 0) break;
      }
      draw(e);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  });
}

window.catIntro = play;

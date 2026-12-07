// Pixel-art cat intro sprites: one char = one pixel, '.' = transparent.
// Parts are small string grids; frames are composed from them once, at load,
// into 32x32 string grids (FRAMES). Edit parts here, or export a PNG sheet with
//   node cat-bouquet/tools/export-sprites.js
// Original character: a round-headed black cat with a white bib, paws and muzzle.

export const W = 32;
export const H = 32;

export const PALETTE = {
  o: '#1a1a1f', // outline
  k: '#2b2b33', // black fur
  d: '#55555f', // dark grey
  g: '#8a8a96', // grey: inner ears, tail tip, whiskers
  w: '#f4f1ea', // white: bib, paws, muzzle, highlights
  e: '#6fcf6a', // eye green
  p: '#e88aa0', // pink: nose, blush, lily throat
  v: '#9b6fd6', // orchid purple
  y: '#f2c94c', // chrysanthemum yellow, sparkles
  s: '#4e9a5a', // stems and leaves
  r: '#ff96c3', // ribbon (the page's glow pink, rgba(255,150,195))
};

/* ---------- parts (16-wide halves are mirrored onto the right side) ---------- */

const HEAD = [
  // left half, y = 4: round, slightly oversized
  '........oooooooo',
  '......ookkkkkkkk',
  '.....okkkkkkkkkk',
  '....okkkkkkkkkkk',
  '...okkkkkkkkkkkk',
  '...okkkkkkkkkkkk',
  '...okkkkkkkkkkkk',
  '...okkkkkkkkkkkk',
  '...okkkkkkkkkwww',
  'gggokkkkkkkkwwww',
  '...okkkkkkkkwwww',
  '.ggg.okkkkkkkwww',
  '......oookkkkkkk',
];
const EARS_UP = [
  // left half, y = 0
  '......o.........',
  '.....oko........',
  '.....okgo.......',
  '....okggko......',
  '....okggkko.....',
  '.....okk........',
];
const EARS_BACK = [
  // left half, y = 2: tilted back and out
  '..ooo...........',
  '..okgoo.........',
  '...okggko.......',
  '....okkk........',
];
const BODY = [
  // left half, y = 17: short body, small white bib
  '........okkkkkkk',
  '.......okkkkkkww',
  '.......okkkkkwww',
  '......okkkkkwwww',
  '......okkkkkwwww',
  '......okkkkkkwww',
  '......okkkkkkkww',
  '......okkkkkkkkk',
  '......okkkkkkkkk',
  '.......okkkkkkkk',
];
const LEG = {
  down: ['........okkkkooo', '........okkkko..', '........okkkko..', '.......okkkkko..', '.......ooooooo..'],
  up: ['........okkkkooo', '........okkkko..', '.......okkkkko..', '.......ooooooo..'],
};
const ARM = {
  down: ['.....okk', '....okkk', '....okkk', '....okkk', '....owww', '....owwwo', '.....ooo'], // y = 18
  behind: ['.....oo', '.....ok', '.....ok', '......o'], // y = 18
  fwd: ['.....okk....', '.....okkko..', '......okkko.', '.......okkko', '........okko'], // y = 21
};
const EYE = {
  // placed at x 7 and x 22, y 9
  open: ['wee', 'eoe', 'eee'],
  right: ['wee', 'eeo', 'eee'],
  left: ['wee', 'oee', 'eee'],
  blink: ['...', 'ggg'],
  happy: ['.g.', 'g.g'],
};
const FACE = {
  // x 14, y 12
  normal: ['.pp.', '.dd.', 'd..d'],
  shy: ['.pp.', '....', '.dd.'],
  happy: ['.pp.', '.dd.', 'dppd'],
};
const BLUSH = ['................', '.....pp.........']; // left half, y 11
const TAIL_TOP = {
  A: ['....oo...', '...oggo..', '...ogdkko', '....ookko'],
  B: ['......oo.', '.....oggo', '...okkdgo', '...okkoo.'],
};
const TAIL_MID = { A: '.....okko', B: '...okko..' };
const TAIL_BASE = {
  A: ['....okko.', '...okko..', '..okko...', '..oko....'],
  B: ['...okko..', '..okko...', '..oko....'],
};
// 14x16: white/pink lily, purple orchid, yellow mum, baby's breath dots, stems, ribbon
const BOUQUET = [
  '.w..oo....oo..',
  '...owwo..ovvo.',
  'w.owpwwoovpvvo',
  '.owwppwoovvvow',
  '.owwpwoyyovo..',
  'w.owwoyyyyo.w.',
  '...ooyyoyyyo..',
  '.w.soyyyyyosw.',
  '..ss.oyyyo.ss.',
  '...ss.ooo.ss..',
  '....sssssss...',
  '.....sssss....',
  '.....rrrrr....',
  '....r.sss.r...',
  '......sss.....',
  '......ooo.....',
];
const PAWS = ['..owwo..owwo..', '..owwwwwwwwo..', '...oooooooo...']; // on the bouquet at y + 9
const SPARK = {
  small: ['.y.', 'ywy', '.y.'],
  big: ['..y..', '..y..', 'yywyy', '..y..', '..y..'],
};
const SPARKS = [
  [
    ['small', 0, 10],
    ['small', 29, 11],
    ['small', 3, 22],
    ['small', 27, 22],
  ],
  [
    ['big', 0, 15],
    ['big', 27, 14],
    ['small', 1, 4],
    ['small', 28, 3],
    ['small', 4, 27],
    ['small', 26, 28],
  ],
];

/* ---------- composition ---------- */

function stamp(c, grid, x = 0, y = 0, flip = false) {
  grid.forEach((row, j) => {
    const r = flip ? [...row].reverse().join('') : row;
    for (let i = 0; i < r.length; i++) {
      const X = x + i,
        Y = y + j;
      if (r[i] !== '.' && X >= 0 && Y >= 0 && X < W && Y < H) c[Y][X] = r[i];
    }
  });
}
// Outline a grid's silhouette (1 px, 4-neighbour); lone dots (baby's breath) stay bare.
function outlined(g) {
  const h = g.length + 2,
    w = g[0].length + 2;
  const at = (x, y) => (g[y - 1] && g[y - 1][x - 1]) || '.';
  const solid = (x, y) =>
    at(x, y) !== '.' &&
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([a, b]) => at(x + a, y + b) !== '.');
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      if (at(x, y) !== '.') return at(x, y);
      return [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => solid(x + a, y + b))
        ? 'o'
        : '.';
    }).join(''),
  );
}
const BOUQUET_O = outlined(BOUQUET);
const pad16 = (g) => g.map((r) => r.padEnd(16, '.'));
const both = (c, half, y) => {
  stamp(c, pad16(half), 0, y);
  stamp(c, pad16(half), 16, y, true);
};
const tail = (v, mid) => [...TAIL_TOP[v], ...Array(mid).fill(TAIL_MID[v]), ...TAIL_BASE[v]];

function pose({
  tailV = 'A',
  tailUp = false,
  ears = 'up',
  eyes = 'open',
  face = 'normal',
  arms = 'down',
  armDy = [0, 0],
  legs = ['down', 'down'],
  blush = false,
  bouquet = null,
  spark = -1,
}) {
  const c = Array.from({ length: H }, () => Array(W).fill('.'));
  const mid = (tailV === 'A' ? 4 : 5) + (tailUp ? 4 : 0);
  stamp(c, tail(tailV, mid), 23, tailUp ? 10 : 14);
  if (bouquet && !bouquet.front) stamp(c, BOUQUET_O, bouquet.x - 1, bouquet.y - 1);
  both(c, BODY, 17);
  stamp(c, pad16(LEG[legs[0]]), 0, 27);
  stamp(c, pad16(LEG[legs[1]]), 16, 27, true);
  const armY = arms === 'fwd' ? 21 : 18;
  stamp(c, pad16(ARM[arms]), 0, armY + armDy[0]);
  stamp(c, pad16(ARM[arms]), 16, armY + armDy[1], true);
  both(c, HEAD, 4);
  if (ears === 'up') both(c, EARS_UP, 0);
  else both(c, EARS_BACK, 2);
  stamp(c, EYE[eyes], 7, 9);
  stamp(c, EYE[eyes], 22, 9);
  stamp(c, FACE[face], 14, 12);
  if (blush) both(c, BLUSH, 11);
  if (bouquet && bouquet.front) {
    stamp(c, BOUQUET_O, bouquet.x - 1, bouquet.y - 1);
    stamp(c, PAWS, bouquet.x, bouquet.y + 9);
  }
  if (spark >= 0) for (const [k, x, y] of SPARKS[spark]) stamp(c, SPARK[k], x, y);
  return c.map((r) => r.join(''));
}

const HELD = { x: 9, y: 16, front: true };
const shy = { ears: 'back', face: 'shy', blush: true, arms: 'behind', bouquet: { x: 19, y: 14 } };
const happy = { eyes: 'happy', face: 'happy', blush: true, arms: 'fwd', tailUp: true, bouquet: HELD };

export const FRAMES = {
  walk0: pose({ legs: ['up', 'down'], armDy: [1, -1] }),
  walk1: pose({}),
  walk2: pose({ legs: ['down', 'up'], armDy: [-1, 1] }),
  walk3: pose({ tailV: 'B' }),
  stand: pose({}),
  stand_blink: pose({ eyes: 'blink' }),
  stand_swish: pose({ tailV: 'B' }),
  shy0: pose({ ...shy, eyes: 'right' }),
  shy1: pose({ ...shy, eyes: 'left' }),
  reveal0: pose({ ...shy, ears: 'up', eyes: 'open', bouquet: { x: 21, y: 15 } }),
  reveal1: pose({ face: 'shy', blush: true, arms: 'fwd', bouquet: { ...HELD, y: 24 } }),
  reveal2: pose({ face: 'normal', blush: true, arms: 'fwd', bouquet: { ...HELD, y: 20 } }),
  reveal3a: pose({ face: 'happy', blush: true, arms: 'fwd', bouquet: HELD, spark: 0 }),
  reveal3b: pose({ face: 'happy', blush: true, arms: 'fwd', bouquet: HELD, spark: 1 }),
  hold0: pose(happy),
  hold1: pose({ ...happy, tailV: 'B' }),
};
export const FRAME_NAMES = Object.keys(FRAMES);

// Color of pixel (x, y) in a frame, or null when transparent.
export const colorAt = (frame, x, y) => PALETTE[frame[y][x]] || null;

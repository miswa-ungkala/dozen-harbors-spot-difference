// DOZEN HARBORS — twelve hand-tuned picture-postcard scenes, eight differences each.
// Every scene is generated from a fixed seed, so the pair of pictures is byte-stable
// on every machine and every reload: no wall clock, no unseeded randomness.

export const PANEL_W = 520;
export const PANEL_H = 400;
export const DIFFS_PER_SCENE = 8;

// Small deterministic PRNG (mulberry32). Same seed -> same harbour, forever.
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The twelve postcards. `kinds` is the cast of drawable props for that place,
// `sky`/`ground` paint the backdrop, `accent` tints the frame and HUD chip.
export const SCENES = [
  { name: 'Lantern Harbor',   sub: 'dusk boats & buoys',      sky: ['#1d3a5f', '#e8906f'], ground: '#14506b', accent: '#ffb454',
    kinds: ['boat', 'lighthouse', 'lamp', 'wave', 'flag', 'bird', 'house', 'star'] },
  { name: 'Spice Market',     sub: 'awnings & jars',          sky: ['#f7c873', '#fdeecb'], ground: '#c97b4a', accent: '#d64541',
    kinds: ['tent', 'jar', 'lamp', 'flag', 'house', 'flower', 'sun', 'bird'] },
  { name: 'Observatory Hill', sub: 'telescopes & comets',     sky: ['#101736', '#3b4a8a'], ground: '#232c52', accent: '#9fd8ff',
    kinds: ['star', 'moon', 'house', 'tree', 'lamp', 'mountain', 'flag', 'cloud'] },
  { name: 'Glass Greenhouse', sub: 'orchids & watering cans', sky: ['#bfe8c9', '#eefbe9'], ground: '#5da469', accent: '#2e7d4f',
    kinds: ['flower', 'tree', 'jar', 'bird', 'sun', 'house', 'cloud', 'lamp'] },
  { name: 'Corner Bakery',    sub: 'cakes in the window',     sky: ['#ffe3c2', '#fff6e8'], ground: '#b07a52', accent: '#c0392b',
    kinds: ['cake', 'house', 'lamp', 'flag', 'flower', 'jar', 'bird', 'sun'] },
  { name: 'Night Train Yard', sub: 'signals & sleepers',      sky: ['#2b2d5c', '#7a5fa0'], ground: '#3a3f66', accent: '#ffd166',
    kinds: ['train', 'lamp', 'star', 'moon', 'house', 'flag', 'tree', 'cloud'] },
  { name: 'Umbrella Beach',   sub: 'towels & tide pools',     sky: ['#8fd8f2', '#e8fbff'], ground: '#f2d492', accent: '#ff6b6b',
    kinds: ['umbrella', 'boat', 'wave', 'sun', 'bird', 'flag', 'fish', 'cloud'] },
  { name: 'Pine Cabin',       sub: 'snow & woodsmoke',        sky: ['#cfe4f7', '#ffffff'], ground: '#eef4fb', accent: '#33658a',
    kinds: ['house', 'tree', 'snowman', 'mountain', 'lamp', 'bird', 'star', 'cloud'] },
  { name: 'Old Library',      sub: 'ladders & globes',        sky: ['#5b4636', '#8a6d4f'], ground: '#4a3828', accent: '#e8c476',
    kinds: ['book', 'lamp', 'jar', 'house', 'star', 'flag', 'flower', 'moon'] },
  { name: 'Coral Aquarium',   sub: 'tangs & treasure',        sky: ['#0b4f6c', '#1590b8'], ground: '#0a3d55', accent: '#ffd166',
    kinds: ['fish', 'wave', 'star', 'jar', 'boat', 'flower', 'lamp', 'flag'] },
  { name: 'Harvest Festival', sub: 'wheel & bunting',         sky: ['#f9a65a', '#ffe8c9'], ground: '#7fa653', accent: '#e4572e',
    kinds: ['wheel', 'tent', 'flag', 'balloon', 'tree', 'house', 'sun', 'bird'] },
  { name: 'Clockmaker Row',   sub: 'gears & gables',          sky: ['#d9c7a7', '#f7efdd'], ground: '#8a7355', accent: '#6c4f2a',
    kinds: ['house', 'lamp', 'wheel', 'book', 'flag', 'jar', 'bird', 'star'] },
];

const PALETTE = ['#e4572e', '#f2b134', '#4f9da6', '#7fb069', '#bc4b51', '#5b8e7d',
  '#f4d35e', '#ee964b', '#577590', '#90be6d', '#f94144', '#43aa8b', '#9b5de5', '#00bbf9'];
const CONTRAST = { '#e4572e': '#00bbf9', '#f2b134': '#9b5de5', '#4f9da6': '#f94144',
  '#7fb069': '#bc4b51', '#bc4b51': '#43aa8b', '#5b8e7d': '#f4d35e', '#f4d35e': '#577590',
  '#ee964b': '#4f9da6', '#577590': '#f2b134', '#90be6d': '#e4572e', '#f94144': '#90be6d',
  '#43aa8b': '#ee964b', '#9b5de5': '#f4d35e', '#00bbf9': '#f94144' };

// Build one scene: a jittered 7x4 grid of props (28 objects) plus the eight
// differences. A difference mutates exactly one prop on the right-hand picture:
// recolour it, vanish it, grow it, shift it, or swap its kind. The click target
// is stored in panel coordinates so either picture can be clicked.
export function buildScene(index) {
  const def = SCENES[index];
  const rand = rng(0x9e3779b9 ^ (index * 2654435761));
  const cols = 7, rows = 4, objects = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const kind = def.kinds[Math.floor(rand() * def.kinds.length)];
      objects.push({
        kind,
        x: 44 + c * 72 + (rand() * 26 - 13),
        y: 62 + r * 88 + (rand() * 30 - 15),
        s: 0.78 + rand() * 0.55,
        color: PALETTE[Math.floor(rand() * PALETTE.length)],
        flip: rand() < 0.5 ? 1 : -1,
      });
    }
  }
  // Pick eight spread-out props to mutate: stride through the grid so the
  // differences cover the whole picture instead of clustering in one corner.
  const order = objects.map((_, i) => i).sort(() => rand() - 0.5);
  const picked = [];
  for (const i of order) {
    const o = objects[i];
    if (picked.every((p) => Math.hypot(objects[p].x - o.x, objects[p].y - o.y) > 105)) picked.push(i);
    if (picked.length === DIFFS_PER_SCENE) break;
  }
  while (picked.length < DIFFS_PER_SCENE) {
    const i = order[picked.length];
    if (!picked.includes(i)) picked.push(i);
  }
  const mutators = ['recolour', 'vanish', 'grow', 'shift', 'swap', 'recolour', 'vanish', 'grow'];
  const diffs = picked.map((objIndex, k) => {
    const base = objects[objIndex];
    const type = mutators[k % mutators.length];
    const mutated = { ...base };
    if (type === 'recolour') mutated.color = CONTRAST[base.color] || '#ffffff';
    if (type === 'vanish') mutated.gone = true;
    if (type === 'grow') mutated.s = base.s * 1.75;
    if (type === 'shift') { mutated.x = base.x + 34; mutated.y = base.y - 22; }
    if (type === 'swap') {
      const others = def.kinds.filter((kind) => kind !== base.kind);
      mutated.kind = others[Math.floor(rand() * others.length)];
      mutated.color = CONTRAST[base.color] || mutated.color;
    }
    return {
      objIndex, type,
      x: type === 'shift' ? (base.x + mutated.x) / 2 : base.x,
      y: type === 'shift' ? (base.y + mutated.y) / 2 : base.y,
      r: 40, mutated,
      label: { recolour: 'colour changed', vanish: 'missing prop', grow: 'grew bigger',
        shift: 'moved over', swap: 'swapped prop' }[type],
    };
  });
  return { index, def, objects, diffs };
}

export const ALL_SCENES = SCENES.map((_, i) => buildScene(i));
export const TOTAL_DIFFS = ALL_SCENES.reduce((n, s) => n + s.diffs.length, 0);

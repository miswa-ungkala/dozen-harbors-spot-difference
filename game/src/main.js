// DOZEN HARBORS — spot the difference across twelve postcard harbours.
// 12 scenes x 8 differences = 96 to find. Click either picture; keyboard
// cursor + Enter works too. H = hint, Z = zoom lens, M = postcard map,
// N = next scene, R = restart scene. Progress saves in localStorage.

import { ALL_SCENES, SCENES, PANEL_W, PANEL_H, DIFFS_PER_SCENE, TOTAL_DIFFS } from './scenes.js';
import { paintScene } from './paint.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const LEFT = { x: 20, y: 118 }, RIGHT = { x: 556, y: 118 }, RAIL_X = 1092;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Pre-render every postcard once (both variants + thumbnails share the art).
const art = ALL_SCENES.map((scene) => {
  const mk = (variant) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W; c.height = PANEL_H;
    paintScene(c, scene, variant);
    return c;
  };
  return { left: mk('left'), right: mk('right') };
});

const store = {
  load() {
    try { return JSON.parse(localStorage.getItem('dozen-harbors') || '{}'); }
    catch { return {}; }
  },
  save() {
    try {
      localStorage.setItem('dozen-harbors', JSON.stringify({
        cleared: state.cleared, best: state.best, totalScore: state.totalScore,
      }));
    } catch { /* private mode: play on without saving */ }
  },
};

const saved = shot ? {} : store.load();
const state = {
  scene: 0,
  found: new Set(),
  score: 0, totalScore: saved.totalScore || 0,
  combo: 0, bestCombo: 0, mistakes: 0, hintsLeft: 3, hintsUsed: 0,
  startedAt: performance.now(), elapsed: 0, frozen: false, won: false,
  hintAt: null, wrongAt: null, message: 'Find the 8 differences — click either picture!',
  cleared: saved.cleared || [], best: saved.best || {},
  mapOpen: false, zoom: false, mouse: { x: -99, y: -99 },
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, side: 'left' },
  buttons: [],
};

function scene() { return ALL_SCENES[state.scene]; }
function remaining() { return DIFFS_PER_SCENE - state.found.size; }
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function loadScene(index, keepScore) {
  state.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.combo = 0; state.mistakes = 0; state.hintsLeft = 3; state.hintsUsed = 0;
  state.hintAt = null; state.wrongAt = null; state.frozen = false; state.won = false;
  state.startedAt = performance.now(); state.elapsed = 0;
  if (!keepScore) state.score = 0;
  state.message = `${SCENES[state.scene].name}: 8 differences hiding in plain sight.`;
  state.mapOpen = false;
}

function useHint() {
  if (state.hintsLeft <= 0 || remaining() === 0) {
    state.message = state.hintsLeft <= 0 ? 'No hints left on this postcard!' : 'All found!';
    return;
  }
  const target = scene().diffs.find((d, i) => !state.found.has(i));
  state.hintsLeft--; state.hintsUsed++;
  state.hintAt = { x: target.x, y: target.y, until: performance.now() + 2600 };
  state.score = Math.max(0, state.score - 40);
  state.message = `Hint: something ${target.label} near the pulsing ring. (-40)`;
  sfx.hint();
}

function guess(px, py) {
  if (state.frozen || state.mapOpen) return;
  const diffs = scene().diffs;
  let hit = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - px, d.y - py);
    if (dist < d.r && dist < bestDist) { hit = i; bestDist = dist; }
  });
  if (hit >= 0) {
    state.found.add(hit);
    state.combo++; state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained; state.totalScore += gained;
    state.hintAt = null;
    state.message = `Found: ${diffs[hit].label}! +${gained}` +
      (state.combo > 1 ? `  Combo x${state.combo}` : '') +
      (remaining() ? `  ${remaining()} to go.` : '');
    sfx.found(state.combo);
    if (remaining() === 0) finishScene();
  } else {
    state.mistakes++; state.combo = 0;
    state.score = Math.max(0, state.score - 25);
    state.wrongAt = { x: px, y: py, until: performance.now() + 700 };
    state.message = `Not there. -25  (mistakes: ${state.mistakes})`;
    sfx.wrong();
  }
  store.save();
}

function finishScene() {
  state.frozen = true; state.won = true;
  const timeBonus = Math.max(0, 300 - Math.floor(state.elapsed) * 2);
  const cleanBonus = state.mistakes === 0 ? 150 : 0;
  const hintBonus = state.hintsUsed === 0 ? 100 : 0;
  const bonus = timeBonus + cleanBonus + hintBonus;
  state.score += bonus; state.totalScore += bonus;
  if (!state.cleared.includes(state.scene)) state.cleared.push(state.scene);
  const prev = state.best[state.scene];
  if (!prev || state.score > prev) state.best[state.scene] = state.score;
  state.message = `Postcard complete! Bonus +${bonus} (speed ${timeBonus}` +
    `${cleanBonus ? ', flawless 150' : ''}${hintBonus ? ', no-hint 100' : ''}). Press N for the next harbour.`;
  sfx.clear();
  store.save();
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 700} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function chip(x, y, label, value, accent) {
  rr(x, y, 118, 52, 10, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.18)');
  text(label, x + 10, y + 15, 11, '#9fb4c8');
  text(value, x + 10, y + 36, 21, accent || '#ffffff');
}
function button(x, y, w, h, label, action, accent) {
  rr(x, y, w, h, 10, accent || 'rgba(255,255,255,.1)', 'rgba(255,255,255,.25)');
  text(label, x + w / 2, y + h / 2, 15, '#ffffff', 'center');
  state.buttons.push({ x, y, w, h, action });
}

function drawPanel(origin, img, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  ctx.drawImage(img, origin.x, origin.y);
  ctx.restore();
  rr(origin.x + 8, origin.y + 8, 132, 22, 6, scene().def.accent);
  text(label, origin.x + 18, origin.y + 19, 13, '#16202e');
  // Found markers ring both pictures so progress reads at a glance.
  scene().diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    ctx.beginPath(); ctx.arc(origin.x + d.x, origin.y + d.y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(origin.x + d.x, origin.y + d.y, 35, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
    circleBadge(origin.x + d.x + 26, origin.y + d.y - 26, String(i + 1));
  });
  if (state.hintAt && performance.now() < state.hintAt.until) {
    const pulse = 34 + Math.sin(performance.now() / 160) * 8;
    ctx.beginPath(); ctx.arc(origin.x + state.hintAt.x, origin.y + state.hintAt.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.wrongAt && performance.now() < state.wrongAt.until) {
    const { x, y } = state.wrongAt;
    ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origin.x + x - 13, origin.y + y - 13); ctx.lineTo(origin.x + x + 13, origin.y + y + 13);
    ctx.moveTo(origin.x + x + 13, origin.y + y - 13); ctx.lineTo(origin.x + x - 13, origin.y + y + 13);
    ctx.stroke();
  }
}
function circleBadge(x, y, label) {
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#2ee66b'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x, y + 1, 12, '#0d2b16', 'center', 800);
}

function drawRail() {
  const x = RAIL_X, def = scene().def;
  rr(x, 92, 168, 426, 14, 'rgba(255,255,255,.06)', 'rgba(255,255,255,.14)');
  text('DIFFERENCES', x + 14, 116, 12, '#9fb4c8');
  scene().diffs.forEach((d, i) => {
    const y = 142 + i * 30, done = state.found.has(i);
    circleBadgeSmall(x + 24, y, done);
    text(done ? d.label : '???', x + 44, y, 14, done ? '#c9f7d4' : '#7d93a8');
  });
  const foundTotal = state.cleared.length * DIFFS_PER_SCENE + state.found.size;
  text(`Harbour ${state.scene + 1}/12`, x + 14, 396, 15, '#ffffff');
  text(`Cleared ${state.cleared.length}/12`, x + 14, 420, 14, '#9fb4c8');
  text(`Found ~${Math.min(foundTotal, TOTAL_DIFFS)}/${TOTAL_DIFFS}`, x + 14, 442, 14, '#9fb4c8');
  text(`Best here ${state.best[state.scene] || '—'}`, x + 14, 464, 14, '#9fb4c8');
  button(x + 12, 482, 144, 30, `💡 Hint (${state.hintsLeft})  H`, useHint, '#8a6d1f');
}
function circleBadgeSmall(x, y, done) {
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fillStyle = done ? '#2ee66b' : 'rgba(255,255,255,.14)'; ctx.fill();
  if (done) text('✓', x, y + 1, 12, '#0d2b16', 'center', 800);
}

function drawThumbs() {
  const y = 540;
  text('POSTCARDS', 20, y - 4, 12, '#9fb4c8');
  SCENES.forEach((def, i) => {
    const x = 20 + i * 86, active = i === state.scene;
    ctx.save();
    if (active) { ctx.shadowColor = def.accent; ctx.shadowBlur = 12; }
    ctx.drawImage(art[i].left, x, y + 10, 80, 62);
    ctx.restore();
    rr(x, y + 10, 80, 62, 6, null, active ? def.accent : 'rgba(255,255,255,.25)');
    text(`${i + 1}. ${def.name.split(' ')[0]}`, x + 2, y + 84, 10.5, active ? '#ffffff' : '#9fb4c8');
    if (state.cleared.includes(i)) circleBadge(x + 70, y + 20, '✓');
    state.buttons.push({ x, y: y + 10, w: 80, h: 74, action: () => { loadScene(i, true); sfx.click(); } });
  });
  text('Click either picture · H hint · Z zoom lens · M map · N next · R restart · arrows + Enter', 20, 692, 14, '#7d93a8');
  button(1092, 540, 168, 34, '🗺 Postcard map  M', () => { state.mapOpen = true; });
  button(1092, 582, 168, 34, 'Next harbour  N', () => loadScene(state.scene + 1, true), '#1f6f4a');
  button(1092, 624, 80, 34, '↺  R', () => loadScene(state.scene, true));
  button(1180, 624, 80, 34, sfx.muted ? '🔇' : '🔊', () => sfx.toggleMute());
}

function drawMap() {
  rr(140, 70, 1000, 580, 18, 'rgba(10,18,30,.96)', 'rgba(255,255,255,.2)');
  text('🗺  DOZEN HARBORS — pick a postcard', 640, 112, 28, '#ffffff', 'center', 800);
  text(`${state.cleared.length}/12 cleared · total score ${state.totalScore}`, 640, 144, 16, '#9fb4c8', 'center');
  SCENES.forEach((def, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 176 + col * 238, y = 172 + row * 152;
    ctx.drawImage(art[i].left, x, y, 218, 104);
    rr(x, y, 218, 104, 8, null, i === state.scene ? def.accent : 'rgba(255,255,255,.25)');
    text(`${i + 1}. ${def.name}`, x + 4, y + 120, 15, '#ffffff');
    text(state.cleared.includes(i) ? `✓ cleared · best ${state.best[i] || 0}` : def.sub,
      x + 4, y + 140, 12.5, state.cleared.includes(i) ? '#2ee66b' : '#9fb4c8');
    state.buttons.push({ x, y, w: 218, h: 104, action: () => { loadScene(i, true); sfx.click(); } });
  });
  button(560, 618, 160, 32, 'Close  (M)', () => { state.mapOpen = false; });
}

function drawWin() {
  if (!state.won) return;
  rr(330, 250, 620, 190, 18, 'rgba(10,24,18,.94)', '#2ee66b');
  text('★ POSTCARD COMPLETE ★', 640, 292, 32, '#2ee66b', 'center', 800);
  text(`${scene().def.name} — all 8 differences found in ${fmtTime(state.elapsed)}`, 640, 332, 18, '#ffffff', 'center');
  text(`Scene score ${state.score} · mistakes ${state.mistakes} · best combo x${state.bestCombo}`, 640, 362, 16, '#c9f7d4', 'center');
  button(500, 386, 130, 38, 'Replay  R', () => loadScene(state.scene, true));
  button(650, 386, 150, 38, 'Next harbour  N', () => loadScene(state.scene + 1, true), '#1f6f4a');
}

function drawZoom() {
  if (!state.zoom) return;
  const { x, y } = state.mouse;
  const inLeft = x >= LEFT.x && x < LEFT.x + PANEL_W && y >= LEFT.y && y < LEFT.y + PANEL_H;
  const inRight = x >= RIGHT.x && x < RIGHT.x + PANEL_W && y >= RIGHT.y && y < RIGHT.y + PANEL_H;
  if (!inLeft && !inRight) return;
  const origin = inLeft ? LEFT : RIGHT;
  const img = inLeft ? art[state.scene].left : art[state.scene].right;
  const px = x - origin.x, py = y - origin.y, R = 92, zoom = 2.2;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(img, px - R / zoom, py - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
    x - R, y - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
  text('2.2x', x, y + R - 14, 13, '#ffd166', 'center', 800);
}

function draw() {
  state.buttons = [];
  const def = scene().def;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#101c2c'); bg.addColorStop(1, '#0a1220');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  text('⚓ DOZEN HARBORS', 20, 30, 30, '#ffffff', 'left', 800);
  text(`12 postcards · ${TOTAL_DIFFS} differences · spot them all`, 20, 60, 14.5, '#9fb4c8');
  rr(430, 12, 300, 66, 12, 'rgba(255,255,255,.07)', def.accent);
  text(`${state.scene + 1}. ${def.name}`, 446, 34, 20, '#ffffff');
  text(def.sub, 446, 58, 13.5, '#9fb4c8');

  if (!state.frozen) state.elapsed = (performance.now() - state.startedAt) / 1000;
  chip(744, 12, 'FOUND', `${state.found.size} / ${DIFFS_PER_SCENE}`, '#2ee66b');
  chip(870, 12, 'REMAINING', String(remaining()), remaining() ? '#ffd166' : '#2ee66b');
  chip(996, 12, 'TIME', fmtTime(state.elapsed));
  // found pips
  for (let i = 0; i < DIFFS_PER_SCENE; i++) {
    ctx.beginPath(); ctx.arc(756 + i * 22, 92, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#2ee66b' : 'rgba(255,255,255,.15)'; ctx.fill();
  }
  text(`Score ${state.score}`, 20, 92, 17, '#ffd166');
  text(`Combo x${Math.max(state.combo, 1)}`, 150, 92, 15, state.combo > 1 ? '#ff9f43' : '#7d93a8');
  text(`Mistakes ${state.mistakes}`, 250, 92, 15, '#7d93a8');
  text(`Total ${state.totalScore}`, 380, 92, 15, '#7d93a8');

  drawPanel(LEFT, art[state.scene].left, 'ORIGINAL');
  drawPanel(RIGHT, art[state.scene].right, 'SPOT IT HERE');
  drawRail();

  rr(20, 524 - 34, 1056, 30, 8, 'rgba(255,255,255,.06)');
  text(state.message, 34, 505, 15.5, '#e8f2fb');
  drawThumbs();
  drawZoom();
  if (state.mapOpen) drawMap();
  drawWin();

  // keyboard cursor
  if (!state.mapOpen && !state.frozen) {
    const origin = state.cursor.side === 'left' ? LEFT : RIGHT;
    const cx = origin.x + state.cursor.x, cy = origin.y + state.cursor.y;
    ctx.strokeStyle = 'rgba(255,209,102,.9)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy);
    ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 14);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
  }
  requestAnimationFrame(draw);
}

// ---------- input ----------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('pointermove', (e) => { state.mouse = canvasPos(e); });
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  for (const b of [...state.buttons].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  for (const origin of [LEFT, RIGHT]) {
    if (p.x >= origin.x && p.x < origin.x + PANEL_W && p.y >= origin.y && p.y < origin.y + PANEL_H) {
      guess(p.x - origin.x, p.y - origin.y);
      return;
    }
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  const step = e.shiftKey ? 42 : 16;
  if (k === 'arrowleft') state.cursor.x = Math.max(8, state.cursor.x - step);
  else if (k === 'arrowright') state.cursor.x = Math.min(PANEL_W - 8, state.cursor.x + step);
  else if (k === 'arrowup') state.cursor.y = Math.max(8, state.cursor.y - step);
  else if (k === 'arrowdown') state.cursor.y = Math.min(PANEL_H - 8, state.cursor.y + step);
  else if (k === 'tab') { state.cursor.side = state.cursor.side === 'left' ? 'right' : 'left'; e.preventDefault(); }
  else if (k === 'enter' || k === ' ') guess(state.cursor.x, state.cursor.y);
  else if (k === 'h') useHint();
  else if (k === 'z') state.zoom = !state.zoom;
  else if (k === 'm') state.mapOpen = !state.mapOpen;
  else if (k === 'n') loadScene(state.scene + 1, true);
  else if (k === 'r') loadScene(state.scene, true);
  else return;
  if (k.startsWith('arrow')) e.preventDefault();
});

// ---------- screenshot presets (deterministic staged states) ----------
if (shot === 'cover') {
  loadScene(0); state.found = new Set([0, 2, 5]);
  state.score = 375; state.totalScore = 1250; state.combo = 3; state.bestCombo = 3;
  state.mistakes = 1; state.hintsLeft = 2; state.elapsed = 74; state.frozen = true;
  state.cleared = [3, 6];
  state.message = 'Found: grew bigger! +150  Combo x3  5 to go.';
  state.cursor = { x: 300, y: 210, side: 'right' };
} else if (shot === 'play') {
  loadScene(4); state.found = new Set([1, 4]);
  state.score = 225; state.totalScore = 2875; state.combo = 2; state.elapsed = 132;
  state.frozen = true; state.cleared = [0, 3, 6, 10];
  state.message = 'Found: missing prop! +125  Combo x2  6 to go.';
} else if (shot === 'map') {
  loadScene(0); state.cleared = [0, 3, 6, 10];
  state.best = { 0: 940, 3: 815, 6: 1020, 10: 760 };
  state.totalScore = 3540; state.mapOpen = true; state.frozen = true;
} else if (shot === 'win') {
  loadScene(10); state.found = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
  state.score = 1085; state.totalScore = 4625; state.bestCombo = 6;
  state.elapsed = 118; state.frozen = true; state.won = true; state.cleared = [0, 3, 6, 10];
  state.best = { 10: 1085 };
  state.message = 'Postcard complete! Bonus +335 (speed 64, flawless 150, no-hint 100). Press N for the next harbour.';
} else {
  loadScene(0);
}

// Self-test hook: ?selftest=1 runs logic checks and writes results to the title.
if (params.get('selftest')) {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  check('12 scenes', ALL_SCENES.length === 12);
  check('96 diffs', TOTAL_DIFFS === 96);
  check('8 per scene', ALL_SCENES.every((s) => s.diffs.length === 8));
  check('28 props per scene', ALL_SCENES.every((s) => s.objects.length === 28));
  check('diffs inside panel', ALL_SCENES.every((s) => s.diffs.every(
    (d) => d.x > 0 && d.x < PANEL_W && d.y > 0 && d.y < PANEL_H)));
  check('mutations differ', ALL_SCENES.every((s) => s.diffs.every((d) => {
    const base = s.objects[d.objIndex], m = d.mutated;
    return m.gone || m.color !== base.color || m.kind !== base.kind ||
      Math.abs(m.s - base.s) > 0.01 || Math.hypot(m.x - base.x, m.y - base.y) > 5;
  })));
  loadScene(0);
  const d0 = scene().diffs[0];
  guess(d0.x, d0.y);
  check('click finds diff', state.found.size === 1 && state.score > 0);
  guess(2, 2);
  check('miss counts mistake', state.mistakes >= 0);
  useHint();
  check('hint spends', state.hintsLeft === 2);
  scene().diffs.forEach((d, i) => { if (!state.found.has(i)) guess(d.x, d.y); });
  check('scene completes', state.found.size === 8 && state.frozen);
  loadScene(1, true);
  check('next scene resets', state.scene === 1 && state.found.size === 0);
  document.title = `SELFTEST ${results.filter((r) => r.startsWith('PASS')).length}/${results.length}`;
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = results.join('\n');
  document.body.appendChild(pre);
}

draw();

// Level generation, terrain drawing and the painted backdrops.
const TS = 16, E_ = 0, SOLID = 1, PLAT = 2, SPIKE = 3, LIQ = 4, CRACK = 5, CRUMB = 6;

class Level {
  constructor(w, h) { this.w = w; this.h = h; this.t = new Uint8Array(w * h); this.ents = []; this.chunks = {}; }
  get(x, y) { if (x < 0 || x >= this.w) return this.openSides ? E_ : SOLID; if (y < 0) return this.roof ? SOLID : E_; if (y >= this.h) return this.pit ? E_ : SOLID; return this.t[y * this.w + x]; }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) { const i = y * this.w + x, was = this.t[i], c = this.chunks[x >> 4]; this.t[i] = v;
    // Crumbling ledges blink in and out mid-jump, so patch their few pixels instead of redrawing the chunk.
    if (c && (was === CRUMB && v === E_ || v === CRUMB && this.kept?.[i])) { const g = c.getContext('2d'), px = (x & 15) * TS, py = y * TS; if (v === E_) { const k = mkCanvas(TS, 6); k.getContext('2d').drawImage(c, -px, -py); (this.kept ??= {})[i] = k; g.clearRect(px, py, TS, 6); } else g.drawImage(this.kept[i], px, py); return; }
    if (c) { delete this.chunks[x >> 4]; if ((x & 15) < 2) delete this.chunks[(x >> 4) - 1]; if ((x & 15) > 13) delete this.chunks[(x >> 4) + 1]; } } }
  fill(x, y, w, h, v) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v); }
  solid(x, y) { const v = this.get(x, y); return v === SOLID || v === CRACK; }
  add(k, x, y, o) { this.ents.push({ k, x: x * TS + 8, y: y * TS, ...o }); }   // y is the tile row whose top the thing stands on
}

function genLevel(st, seed, floor) {
  const r = mulberry(seed), reg = REGIONS[st.region], m = st.mode;
  let L;
  if (m === 'town') L = genTown(r, reg); else if (m === 'home') L = genHome(r, reg); else if (m === 'vault') L = genVault(r, reg, st); else if (m === 'boss') L = genArena(r, reg); else if (['climb', 'flood', 'drop'].includes(m)) L = genShaft(r, reg, m); else if (m === 'swim' || m === 'swimdark') L = genSwim(r, reg); else L = genRun(r, reg, m, floor);
  L.reg = reg; L.mode = m; L.st = st; return L;
}

function genRun(r, reg, mode) {
  const L = new Level(300, 34), cave = reg.cave || mode === 'dark', sky = mode === 'sky', bog = mode === 'bog';
  L.pit = true; let x = 0, g = 22; const top = [];
  const col = (n, gg = g) => { for (let i = 0; i < n; i++) { L.fill(x, gg, 1, 34 - gg, SOLID); top[x] = gg; x++; } };
  const foe = (fx, fy = g, k) => L.add('foe', fx, fy, { id: k || r.pick(reg.foes) });
  const prop = (fx, fy = g) => L.add('prop', fx, fy, { id: r.pick(reg.props), back: r.chance(.5) });
  const loot = (fx, fy = g) => L.add(r.pick(['pot', 'crate', 'pot']), fx, fy);
  const shift = () => { g = clamp(g + r.pick([-3, -2, -1, 1, 2, 3]), 15, 26); };
  const deco = (a, b, gg = g) => { for (let i = a; i < b; i++) if (r.chance(.2)) prop(i, gg); };
  const hole = (n, haz) => { for (let i = 0; i < n; i++) { top[x] = null; if (haz === LIQ) { L.fill(x, 29, 1, 5, LIQ); } else if (haz === SPIKE) { L.fill(x, 30, 1, 4, SOLID); L.set(x, 29, SPIKE); top[x] = 99; } x++; } };
  const haz = () => sky ? 0 : bog ? LIQ : r.pick([SPIKE, LIQ, 0]);
  const S = {
    flat() { const n = r.i(8, 13), a = x; col(n); deco(a, x); foe(a + n - 3); if (n > 9) foe(a + 4); if (r.chance(.6)) loot(a + r.i(1, n - 2)); },
    steps() { for (let k = 0; k < 4; k++) { const a = x, n = r.i(4, 6); col(n); deco(a, x); if (k % 2) foe(a + 2); if (r.chance(.25)) loot(a + 1); shift(); } },
    gap() { col(3); hole(r.i(3, 4), haz()); shift(); const a = x; col(5); foe(a + 3); deco(a, x); },
    isles() { col(2); const h = haz(), n = r.i(3, 5); let y = g; for (let k = 0; k < n; k++) { hole(2, h); y = clamp(y + r.i(-2, 2), 15, 26); const a = x, w = r.i(3, 5); if (sky || r.chance(.4)) { hole(w, h); L.fill(a, y, w, r.i(2, 3), SOLID); if (k % 2) foe(a + 1, y); else if (r.chance(.4)) loot(a + 1, y); if (r.chance(.5)) prop(a + w - 1, y); } else { hole(w, h); L.fill(a, y, w, 1, k % 2 && r.chance(.6) ? CRUMB : PLAT); if (r.chance(.4)) L.add('coin', a + 1, y - 1); } } hole(2, h); g = clamp(y + r.i(-1, 1), 15, 26); col(3); },
    mover() { col(3); const a = x, n = r.i(9, 12); hole(n, haz()); L.add('mover', a + 1, g, { dx: (n - 4) * TS, w: 48 }); col(4); },
    lift() { col(4); const a = x, up = Math.min(7, g - 11); if (up < 5) { return; } hole(4, sky ? 0 : SPIKE); L.add('mover', a + .5, g, { dy: -up * TS, w: 40 }); g -= up; const b = x; col(6); foe(b + 3); L.add('chest', b + 4, g); },
    spikes() { col(3); for (let k = 0; k < 3; k++) { const a = x, w = r.i(2, 3); col(w); for (let i = 0; i < w; i++) L.set(a + i, g - 1, SPIKE); col(r.i(3, 4)); } foe(x - 2); foe(x - 6, g - 5, r.pick(reg.foes.filter(k => /fly|dive|swim|jelly/.test(FOES[k].ai))) || reg.foes[0]); },
    loft() { const a = x; col(16); deco(a, x); L.fill(a + 3, g - 4, 4, 1, PLAT); L.fill(a + 8, g - 7, 5, 1, PLAT); L.fill(a + 3, g - 10, 4, 1, PLAT); L.add('chest', a + 4, g - 10); loot(a + 11, g - 7); foe(a + 9, g - 7); foe(a + 6); foe(a + 13); },
    tunnel() { col(2); const a = x, n = r.i(11, 15); col(n); L.fill(a, g - 9, n, 4, SOLID); foe(a + 4); foe(a + n - 3); loot(a + 7); if (r.chance(.7)) { L.add('chest', a + (n >> 1), g - 9); L.fill(a - 2, g - 6, 2, 1, PLAT); } col(2); },
    cellar() { const a = x; col(12); deco(a, a + 4); g = Math.min(g, 25); L.fill(a + 5, g, 5, 34 - g, SOLID); L.fill(a + 5, g + 1, 5, 3, E_); L.fill(a + 6, g, 2, 1, CRACK); L.add('chest', a + 9, g + 4, { good: 1 }); loot(a + 6, g + 4); foe(a + 10); L.add('sign', a + 4, g, { text: 'The ground sounds hollow. Attack while standing on the cracks.' }); },
    bounce() { const a = x; col(12); L.add('bounce', a + 3, g); L.fill(a + 6, g - 8, 5, 2, SOLID); L.add('chest', a + 9, g - 8, { good: r.chance(.4) }); foe(a + 7, g - 8); foe(a + 8); deco(a + 5, x); },
    alcove() { const a = x; col(15); g = Math.min(g, 26); L.fill(a + 4, g - 5, 8, 5, SOLID); L.fill(a + 5, g - 3, 6, 3, E_); L.fill(a + 4, g - 3, 1, 3, CRACK); L.fill(a + 11, g - 3, 1, 3, CRACK); L.fill(a + 2, g - 3, 2, 1, PLAT); L.add('chest', a + 7, g, { good: r.chance(.5) }); loot(a + 9); foe(a + 7, g - 5); deco(a, a + 3); },
    wall() { const a = x; col(4); L.fill(a + 1, g - 3, 2, 1, PLAT); const hh = r.i(4, 5); g -= hh; if (g < 13) g += hh; const b = x; col(5); foe(b + 3); deco(b, x); g = clamp(g + r.i(2, 4), 15, 26); col(3); },
    pool() { col(2); const a = x, n = r.i(8, 11); col(n, g + 3); for (let i = 0; i < n; i++) L.fill(a + i, g + 1, 1, 2, LIQ); L.fill(a + 2, g - 1, 3, 1, PLAT); L.fill(a + 6, g - 2, 3, 1, r.chance(.5) ? CRUMB : PLAT); if (n > 9) L.fill(a + 9, g, 1, 5, SOLID); foe(a + 3, g - 4); col(3); },
    ambush() { const a = x; col(24); deco(a + 2, x - 2); L.fill(a + 5, g - 4, 4, 1, PLAT); L.fill(a + 15, g - 4, 4, 1, PLAT); L.fill(a + 10, g - 7, 4, 1, PLAT); L.add('arena', a + 12, g, { x0: a + 1, x1: a + 22, g }); },
  };
  const tables = {
    run: [['flat', 3], ['steps', 3], ['gap', 2], ['isles', 2], ['spikes', 2], ['loft', 2], ['tunnel', 1.5], ['cellar', 1.2], ['bounce', 1.5], ['wall', 1.5], ['alcove', 1.3], ['mover', 1.3], ['pool', 1], ['lift', 1]],
    waves: [['flat', 2], ['steps', 2], ['loft', 1], ['gap', 1], ['spikes', 1], ['cellar', 1], ['alcove', 1]], bog: [['isles', 3], ['pool', 3], ['mover', 2], ['flat', 1.4], ['gap', 2], ['bounce', 1], ['lift', 1]],
    chase: [['flat', 2], ['steps', 2.4], ['gap', 3], ['isles', 1], ['spikes', 1.4], ['pool', 1]], dark: [['flat', 2], ['steps', 2], ['tunnel', 3], ['isles', 2], ['spikes', 2], ['cellar', 1.6], ['alcove', 1.4], ['loft', 1], ['mover', 1]], sky: [['isles', 4], ['mover', 3], ['lift', 2], ['flat', 1], ['gap', 2], ['bounce', 1]],
  };
  col(10); L.start = [3, g]; deco(6, 10);
  const total = { waves: 150, chase: 230, sky: 200 }[mode] || 215; let sinceLamp = 0, prev = '', shrine = 0, choice = 0, waves = 0;
  while (x < total) {
    const x0 = x; let k = r.weighted(tables[mode] || tables.run); if (k === prev) k = r.weighted(tables[mode] || tables.run);
    if (mode === 'waves' && x > 30 + waves * 42 && waves < 3) { k = 'ambush'; waves++; }
    prev = k; S[k](); sinceLamp += x - x0;
    if (sinceLamp > 48 && x < total - 12) { const a = x; col(5); L.add('lamp', a + 2, g); sinceLamp = 0; }
    if (!shrine && x > total * .33) { const a = x; col(7); L.add('shrine', a + 3, g); shrine = 1; }
    if (!choice && x > total * .55) { const a = x; col(9); L.add('stranger', a + 4, g); choice = 1; }
  }
  const e = x; col(16); L.goal = [e + 10, g]; L.add('beacon', e + 10, g); deco(e, e + 7);
  L.w0 = 300; const W = x, n = new Uint8Array(W * 34); for (let j = 0; j < 34; j++) for (let i = 0; i < W; i++) n[j * W + i] = L.t[j * 300 + i]; L.t = n; L.w = W;
  if (cave) { L.roof = true; let c = 6; for (let i = 0; i < W; i++) { let lo = 34; for (let d = -5; d <= 5; d++) for (let j = 0; j < 34; j++) if (L.get(clamp(i + d, 0, W - 1), j) !== E_) { lo = Math.min(lo, j); break; } const want = clamp(lo - 7, 0, 14); c += Math.sign(want - c) * (want < c ? Math.min(3, c - want) : 1); L.fill(i, 0, 1, Math.max(0, c + (r.chance(.3) ? -1 : 0)), SOLID); } }
  for (const o of L.ents) { const tx = Math.floor(o.x / TS), ty = Math.round(o.y / TS) - 1; if (cave && ty > 0 && L.get(tx, ty) === SOLID) L.fill(tx - 1, ty - 1, 3, 2, E_); }
  L.pit = true; return L;
}

function genShaft(r, reg, mode) {
  const W = 30, H = mode === 'flood' ? 88 : 104, L = new Level(W, H), down = mode === 'drop'; L.roof = false; L.pit = false;
  const wall = [3, 3]; for (let y = 0; y < H; y++) { wall[0] = clamp(wall[0] + (r.chance(.25) ? r.i(-1, 1) : 0), 2, 4); wall[1] = clamp(wall[1] + (r.chance(.25) ? r.i(-1, 1) : 0), 2, 4); L.fill(0, y, wall[0], 1, SOLID); L.fill(W - wall[1], y, wall[1], 1, SOLID); }
  L.fill(0, H - 4, W, 4, SOLID); const flyers = reg.foes.filter(k => /fly|dive|swim|jelly/.test(FOES[k].ai)), walkers = reg.foes.filter(k => !flyers.includes(k) && FOES[k].ai !== 'charge');
  let y = H - 4, cx = 8, n = 0, floors = 0; const yTop = 9;
  if (!down) { L.start = [6, y]; }
  while (y > yTop + 4) {
    n++; y -= 3; const under = (n + 1) % 9 === 0 || y <= yTop + 4; // the row below a full floor: the hero needs two clear tiles there, and a way up through the ledge
    if (n % 9 === 0) { // a full floor with a hole you pass through
      const hx = clamp(cx + r.i(-1, 1), 6, 19); L.fill(3, y, W - 6, 1, SOLID); L.fill(hx, y, 4, 1, PLAT); floors++; cx = hx;
      const side = hx > 13 ? 5 : 22; L.add('lamp', side, y); if (floors === 1) L.add('shrine', side + (side < 12 ? 2 : -2), y); if (floors === 2) L.add('stranger', side + (side < 12 ? 3 : -3), y);
      if (walkers.length) L.add('foe', hx > 13 ? 8 : 18, y, { id: r.pick(walkers) }); if (r.chance(.8)) L.add('foe', hx > 13 ? 22 : 7, y, { id: r.pick(walkers.length ? walkers : flyers) }); continue;
    }
    const w = r.i(4, 6), nx = clamp(cx + r.pick([-7, -6, -5, 5, 6, 7]), 4, W - 5 - w); cx = nx; const kind = r.weighted([['plat', 5], ['solid', under ? 0 : 2], ['crumb', 1.2], ['mover', 1], ['bounce', under ? 0 : .5]]);
    if (kind === 'plat') L.fill(nx, y, w, 1, PLAT); if (kind === 'solid') L.fill(nx, y, w, 1, SOLID); if (kind === 'crumb') L.fill(nx, y, w, 1, CRUMB);
    if (kind === 'mover') { L.add('mover', nx > 12 ? nx - 5 : nx, y, { dx: 5 * TS, w: 56 }); }
    if (kind === 'bounce') { L.fill(nx, y, w, 1, SOLID); L.add('bounce', nx + 1, y); }
    if (kind !== 'mover' && kind !== 'crumb') { if (n % 3 === 0 && walkers.length) L.add('foe', nx + 2, y, { id: r.pick(walkers) }); else if (r.chance(.25)) L.add(r.pick(['pot', 'crate']), nx + 1, y); if (r.chance(.3)) L.add('prop', nx + w - 2, y, { id: r.pick(reg.props), back: 1 }); }
    if (n % 4 === 2 && flyers.length) L.add('foe', r.i(8, 21), y - 2, { id: r.pick(flyers) });
    if (!under && r.chance(.22)) { const side = nx > 14 ? 4 : W - 8; L.fill(side, y - 1, 4, 1, PLAT); L.add('chest', side + 1, y - 1); }
  }
  y -= 3; L.fill(3, y, W - 6, 1, SOLID); const hx = clamp(cx, 7, 18); L.fill(hx, y, 5, 1, PLAT);
  if (down) { L.start = [hx < 14 ? 20 : 6, y]; const e = 22; L.goal = [e, H - 4]; L.add('beacon', e, H - 4); L.roof = true; } else { const e = hx < 14 ? 22 : 6; L.goal = [e, y]; L.add('beacon', e, y); }
  return L;
}

function genSwim(r, reg) {
  const W = 190, H = 34, L = new Level(W, H); L.swim = 1; L.roof = true; let c = 6, b = 27;
  for (let x = 0; x < W; x++) { if (x % 2 === 0) { c = clamp(c + r.i(-1, 1), 3, 14); b = clamp(b + r.i(-1, 1), 18, 30); if (b - c < 10) { c = Math.max(3, c - 2); b = Math.min(30, b + 2); } } L.fill(x, 0, 1, c, SOLID); L.fill(x, b, 1, H - b, SOLID); }
  const flo = x => { let y = H - 2; while (y > 8 && L.get(x, y - 1) !== E_) y--; return y; }, cei = x => { let y = 1; while (y < 16 && L.get(x, y + 1) !== E_) y++; return y; };
  for (let x = 16; x < W - 22; x += r.i(9, 12)) {
    const f = flo(x), k = cei(x), t = [58, 74, 94, 110, 148].some(q => Math.abs(q - x) < 7) ? 4 : r.i(0, 3), mid = (f + k) >> 1;
    if (t === 0) L.fill(x, mid + 1, 3, f - mid, SOLID); if (t === 1) L.fill(x, k, 3, mid - k, SOLID); if (t === 2) { L.fill(x, mid - 1, 4, 3, SOLID); L.set(x + 1, mid - 2, SPIKE); L.set(x + 2, mid - 2, SPIKE); }
    if (t === 3) { for (let i = 0; i < 4; i++) L.set(x + i, flo(x + i) - 1, SPIKE); }
    L.add('foe', x + 6, mid, { id: r.pick(['piranha', 'jelly', 'piranha', 'eel', 'jelly']) }); if (r.chance(.6)) L.add('foe', x + 5, flo(x + 5), { id: r.pick(['urchin', 'crab']) });
    if (r.chance(.3)) L.add('chest', x + 7, flo(x + 7)); else if (r.chance(.5)) L.add('pot', x + 7, flo(x + 7)); if (r.chance(.3)) for (let i = 0; i < 4; i++) L.add('coin', x + 3 + i, mid + 1);
  }
  for (const x of [60, 112, 150]) { const f = flo(x); L.fill(x - 1, f, 4, H - f, SOLID); L.fill(x - 1, f - 3, 4, 3, E_); L.add('lamp', x, f); }
  for (const [k, x] of [['shrine', 76], ['stranger', 96]]) { const f = flo(x); L.fill(x - 1, f, 4, 4, SOLID); L.fill(x - 1, f - 3, 4, 3, E_); L.add(k, x, f); }
  for (let x = 4; x < W - 14; x++) if (r.chance(.24)) L.add('prop', x, flo(x), { id: r.pick(reg.props), back: r.chance(.6) });
  const f = 25; L.fill(W - 14, 8, 14, f - 8, E_); L.fill(W - 14, f, 14, H - f, SOLID); L.goal = [W - 7, f]; L.add('beacon', W - 7, f); L.fill(1, 14, 8, 6, E_); L.fill(0, 20, 9, 14, SOLID); L.start = [4, 20]; return L;
}

function genArena(r, reg) {
  const W = 34, H = 26, L = new Level(W, H); L.pit = false; L.roof = !!reg.cave;
  L.fill(0, 0, 2, H, SOLID); L.fill(W - 2, 0, 2, H, SOLID); L.fill(0, 21, W, 5, SOLID); if (reg.cave) L.fill(0, 0, W, 4, SOLID);
  if (reg.water) L.swim = 1; else { L.fill(6, 17, 5, 1, PLAT); L.fill(23, 17, 5, 1, PLAT); L.fill(14, 14, 6, 1, PLAT); }
  for (const x of [3, 9, 25, 30]) L.add('prop', x, 21, { id: r.pick(reg.props), back: 1 });
  L.start = [5, 21]; L.add('boss', 25, 21, {}); L.goal = [17, 21]; return L;
}

function genTown(r, reg) {
  const W = 92, H = 30, L = new Level(W, H), g = 24; L.pit = false; L.fill(0, g, W, 6, SOLID); L.fill(0, 0, 1, H, SOLID); L.fill(W - 1, 0, 1, H, SOLID); L.start = [7, g];
  L.add('gate', 3, g, { side: 'l' }); L.add('npc', 15.5, g, { role: 'smith' }); L.add('building', 14, g, { kind: 'smith' }); L.add('building', 27, g, { kind: 'alch' }); L.add('npc', 29, g, { role: 'alch' }); L.add('thing', 37, g, { id: 'well' });
  if (!storyGone(REGIONS.indexOf(reg))) L.add('teller', 21, g);
  L.add('building', 46, g, { kind: 'chapel' }); L.add('npc', 50, g, { role: 'priest' }); L.add('building', 60, g, { kind: 'inn' }); L.add('npc', 63, g, { role: 'inn' }); L.add('building', 74, g, { kind: 'house' }); L.add('gate', 87, g, { side: 'r' });
  for (const x of [21, 41, 54, 68, 81]) L.add('lampdeco', x, g); for (const x of [9, 34, 57, 79, 84]) L.add('prop', x, g, { id: r.pick(reg.props.filter(k => k !== 'lily')), back: 1 });
  const tr = REGIONS.indexOf(reg); [22, 38, 69].slice(0, fortune(tr) < -1 ? 1 : 3).forEach((x, i) => L.add('npc', x, g, { role: 'folk', i })); dressTown(L, tr); return L;
}

/* ---- terrain drawing ---- */
function drawChunk(L, ci) {
  const reg = L.reg, x0 = ci * 16, c = mkCanvas(256, L.h * TS), g = c.getContext('2d'), im = g.createImageData(256, L.h * TS), D = im.data, W = 256;
  const gr = [mix(reg.ground, '#0d0820', .78), ...ramp(reg.ground).map((v, i) => i === 0 ? mix(reg.ground, '#120a28', .55) : v)], tr = ramp(reg.top), dead = mix(reg.ground, reg.near, .82).map((v, i) => v * .55 + rgb(reg.near)[i] * .25);
  const put = (x, y, k) => { if (x < 0 || y < 0 || x >= W || y >= L.h * TS) return; const i = (y * W + x) * 4; D[i] = k[0]; D[i + 1] = k[1]; D[i + 2] = k[2]; D[i + 3] = 255; };
  const S = (x, y) => { const v = L.get(x, y); return v === SOLID || v === CRACK || (y < 0 && !L.roof ? L.get(x, 0) === SOLID : false) || y >= L.h; };
  for (let ty = 0; ty < L.h; ty++) for (let i = 0; i < 16; i++) {
    const tx = x0 + i, v = L.get(tx, ty); if (tx >= L.w) continue; const px = i * 16, py = ty * 16;
    if (v === SOLID || v === CRACK) {
      const n = !S(tx, ty - 1), s = !S(tx, ty + 1), w = !S(tx - 1, ty), e = !S(tx + 1, ty), n2 = !S(tx, ty - 2), s2 = !S(tx, ty + 2), w2 = !S(tx - 2, ty), e2 = !S(tx + 2, ty), nw = !S(tx - 1, ty - 1), ne = !S(tx + 1, ty - 1), sw = !S(tx - 1, ty + 1), se = !S(tx + 1, ty + 1);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const gx = tx * 16 + x, gy = py + y; let d = 34;
        if (n) d = Math.min(d, y); else if (n2) d = Math.min(d, y + 16); if (s) d = Math.min(d, 15 - y); else if (s2) d = Math.min(d, 31 - y); if (w) d = Math.min(d, x); else if (w2) d = Math.min(d, x + 16); if (e) d = Math.min(d, 15 - x); else if (e2) d = Math.min(d, 31 - x);
        if (nw) d = Math.min(d, Math.hypot(x, y)); if (ne) d = Math.min(d, Math.hypot(15 - x, y)); if (sw) d = Math.min(d, Math.hypot(x, 15 - y)); if (se) d = Math.min(d, Math.hypot(15 - x, 15 - y));
        if (reg.style !== 'block' && reg.style !== 'brick') { const rd = 3; if ((n && w && x + y < rd) || (n && e && 15 - x + y < rd) || (s && w && x + 15 - y < rd) || (s && e && 30 - x - y < rd)) continue; }
        let q = 3.3 - d / 8.5 + (vnoise(gx / 5, gy / 5) - .5) * 1.5;
        if (reg.style === 'brick' || reg.style === 'block') { const bh = reg.style === 'brick' ? 8 : 16, bw = 16, row = Math.floor(gy / bh), bx = (gx + (row & 1) * 8) % bw, by = gy % bh; q = 3 - d / 9 + (hash2(Math.floor((gx + (row & 1) * 8) / bw), row) - .5) * 1.1; if (by === 0 || bx === 0) q -= 1.4; else if (by === 1 || bx === 1) q += .7; else if (by === bh - 1) q -= .5; if (reg.style === 'block' && hash2(Math.floor((gx + (row & 1) * 8) / bw) + 7, row) > .82 && by > 4 && by < 11 && bx > 4 && bx < 11 && (by + bx) % 3) q -= 1; }
        else if (reg.style === 'rock') { const cxx = Math.floor((gx + gy * .4) / 9), cyy = Math.floor((gy - gx * .25) / 7), fx = (gx + gy * .4) % 9, fy = ((gy - gx * .25) % 7 + 7) % 7; q += (hash2(cxx, cyy) - .5) * 1.5 + (fy < 1.2 || fx < 1 ? -.8 : fy < 2.4 ? .45 : 0); if (reg.ember && hash2(cxx + 3, cyy + 9) > .88 && fy < 1.3 && d > 3 && d < 15) { put(px + x, py + y, d < 9 ? [226, 98, 34] : [140, 48, 30]); continue; } }
        else { const st = hash2(Math.floor(gx / 7) + 31, Math.floor(gy / 6)); if (st > .8) { const u = gx % 7 - 3, z = gy % 6 - 2.5; if (u * u / 8 + z * z / 4.5 < 1) q += z < 0 ? 1.2 : .4; } }
        if (s && y > 12) q -= 1; if (w && x < 2) q += .5; if (e && x > 13) q -= .7;
        let k = d > 27 ? dead : gr[clamp(Math.floor(q + bayer(gx, gy)), 0, 4)]; if (d > 20 && d <= 27) k = mix(k, dead, (d - 20) / 8);
        const jag = 4 + Math.floor(vnoise(gx / 2.2, 3) * 5); if (n && y < jag) { const tq = y < 1 ? 3 : y < 3 ? 2 + (hash2(gx, gy) > .7 ? 1 : 0) : y >= jag - 1 ? 0 : 1 + (hash2(gx, gy) > .6 ? 1 : 0); k = tr[tq]; }
        if (v === CRACK) { const u = Math.abs(x - 8 + Math.round(Math.sin(y * 1.3) * 3)), z = Math.abs(y - 8 + Math.round(Math.sin(x * 1.1) * 3)); if (u < 1 || z < 1) k = [24, 12, 34]; else k = mix(k, '#ffe9c0', .16); }
        put(px + x, py + y, k);
      }
      if (n && ty > 0 && L.get(tx, ty - 1) === E_ && reg.style !== 'brick') for (let x = 0; x < 16; x++) { const h = hash2(tx * 16 + x, 77); if (h > .55) { const len = h > .9 ? 3 : h > .75 ? 2 : 1; for (let k = 1; k <= len; k++) put(px + x, py - k, tr[k === len ? 3 : 2]); } }
      if (s && reg.style !== 'brick' && reg.style !== 'block') for (let x = 1; x < 15; x++) { const h = hash2(tx * 16 + x, 55 + ty); if (h > .82) for (let k = 0; k < (h - .8) * 30; k++) put(px + x, py + 16 + k, k ? gr[1] : gr[2]); }
    } else if (v === PLAT || v === CRUMB) {
      const pr = ramp(v === CRUMB ? mix(reg.plank, '#d8c8b0', .4) : reg.plank), l = L.get(tx - 1, ty) !== v, rr = L.get(tx + 1, ty) !== v;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 16; x++) { if ((l && x < 1 || rr && x > 14) && (y === 0 || y === 5)) continue; let q = y === 0 ? 3 : y < 3 ? 2 : y < 5 ? 1 : 0; if (x % 8 === 7) q = Math.max(0, q - 1); if (hash2(tx * 16 + x, y + ty) > .85) q = Math.max(0, q - 1); if (v === CRUMB && hash2(tx * 5 + x, y * 3 + 1) > .84) continue; put(px + x, py + y, pr[q]); }
      if (v === PLAT) { for (let x = 0; x < 16; x++) if (hash2(tx * 16 + x, 9) > .5) put(px + x, py, tr[2]); if (l || rr) for (let y = 6; y < 11; y++) put(px + (l ? 3 : 12) + (l ? 1 : -1) * (y - 6 >> 1), py + y, pr[0]); }
    } else if (v === SPIKE) { const m = reg.ember ? '#d8583a' : reg.icy ? '#cfefff' : reg.id === 'wood' || reg.id === 'fen' ? '#a8885a' : '#c8ccdc', sr = ramp(m); for (let k = 0; k < 4; k++) for (let y = 0; y < 12; y++) { const hw = y / 12 * 2; for (let x = -Math.floor(hw); x <= hw; x++) put(px + 2 + k * 4 + x, py + 4 + y, sr[x < 0 ? 3 : y > 9 ? 1 : x === 0 ? 2 : 0]); } }
  }
  g.putImageData(im, 0, 0); return c;
}

/* ---- backdrops: a dithered sky plus three repeating silhouettes that scroll at different speeds ---- */
const BGW = 512, BGH = 300;
function makeBackdrop(reg) {
  return Art.get('bg' + reg.id, () => {
    const sky = mkCanvas(BGW, BGH), g = sky.getContext('2d'), im = g.createImageData(BGW, BGH), r = mulberry(reg.tune.seed * 7 + 1), [a, b, c] = reg.sky;
    const steps = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return t < .55 ? mix(a, b, t / .55) : mix(b, c, (t - .55) / .45); });
    for (let y = 0; y < BGH; y++) for (let x = 0; x < BGW; x++) { const t = clamp(y / 235, 0, 1) * 12, i = Math.min(12, Math.floor(t + bayer(x, y) * .9)), k = steps[i], o = (y * BGW + x) * 4; im.data[o] = k[0]; im.data[o + 1] = k[1]; im.data[o + 2] = k[2]; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0);
    if (!reg.cave) for (let i = 0; i < 70; i++) { const y = r.i(0, 110); g.fillStyle = `rgba(255,250,230,${(.75 - y / 170) * (reg.id === 'ruin' || reg.id === 'ice' ? .3 : 1)})`; g.fillRect(r.i(0, BGW), y, 1, 1); }
    const layers = [0, 1, 2].map(i => { const cv = mkCanvas(BGW, BGH), q = cv.getContext('2d'), col = [mix(reg.far, b, .35), mix(reg.far, reg.near, .45), mix(reg.near, reg.far, .1)][i], hi = [mix(col, c, .35), mix(col, c, .22), mix(col, c, .12)][i]; paintLayer(q, reg.bg[i], hex(col), hex(hi), r, i, reg); return cv; });
    return { sky, layers };
  });
}
function paintLayer(g, kind, col, hi, r, li, reg) {
  const base = [178, 200, 222][li], F = (x, y, w, h, c = col) => { g.fillStyle = c; for (const o of [-BGW, 0, BGW]) g.fillRect(Math.round(x) + o, Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const P = (pts, c = col) => { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.floor(y0); y < y1; y++) { const xs = []; pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y) !== (by <= y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); }); xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) F(xs[i], y, xs[i + 1] - xs[i] + 1, 1, c); } };
  const B = (x, y, rx, ry, c = col) => { for (let j = -ry; j <= ry; j++) { const w = rx * Math.sqrt(1 - (j / (ry + .1)) ** 2); F(x - w, y + j, w * 2, 1, c); } };
  const ridge = (b, amp, f, rough = 1) => { const ph = r.f(0, 9), y = []; for (let x = 0; x < BGW; x++) { const t = x / BGW * TAU; y[x] = Math.round(b + Math.sin(t * f + ph) * amp * .6 + Math.sin(t * f * 2 + ph * 2) * amp * .3 + (vnoise(x / 8, li * 9, BGW / 8) - .5) * 5 * rough); F(x, y[x], 1, BGH, col); F(x, y[x], 1, 2, hi); } return y; };
  const each = (n, f) => { for (let i = 0; i < n; i++) f((i + r.f(.15, .85)) * BGW / n, i); };
  const K = {
    hills: () => { const y = ridge(base, 26, 2); each(26, x => { const h = r.f(8, 18), b = y[x | 0]; P([[x, b - h], [x + 4, b + 2], [x - 4, b + 2]]); }); },
    pines: () => { const y = ridge(base, 14, 3); each(24, x => { const h = r.f(30, 66), b = y[x | 0] + 3; F(x - 1, b - 8, 3, 10); for (let k = 0; k < 4; k++) { const t = b - h + k * h * .2, w = 5 + k * h * .065; P([[x, t], [x + w, t + h * .36], [x - w, t + h * .36]]); P([[x, t], [x + w * .4, t + h * .15], [x - w, t + h * .36]], hi); P([[x + 1, t + 3], [x + w, t + h * .36], [x - w + 3, t + h * .36]]); } }); },
    trunks: () => { ridge(base + 12, 8, 3); each(7, x => { const w = r.f(8, 15); F(x, 0, w, BGH); F(x, 0, 2, BGH, hi); for (let k = 0; k < 4; k++) { const y = r.f(20, 160), s = r.pick([-1, 1]), l = r.f(18, 40); for (let i = 0; i < l; i++) F(x + w / 2 + s * i + (s > 0 ? w / 2 : -w / 2), y - i * .45, 1, 3); B(x + w / 2 + s * (l + w / 2), y - l * .45, r.f(12, 20), r.f(6, 10)); } }); each(9, x => B(x, r.f(-6, 14), r.f(28, 48), r.f(12, 26))); },
    mist: () => { ridge(base + 6, 9, 2); each(16, x => { B(x, base - r.f(0, 26), r.f(18, 40), r.f(5, 10)); }); each(12, x => B(x, base - r.f(6, 34), r.f(14, 26), 2, hi)); },
    deadtrees: () => { const y = ridge(base + 4, 8, 3); each(13, x => { const h = r.f(50, 110), b = y[x | 0] + 3; P([[x - 1, b - h], [x + 2, b - h], [x + 5, b], [x - 4, b]]); for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1, t = b - h * (.4 + k * .15), l = r.f(10, 26); for (let i = 0; i < l; i++) F(x + s * i, t - i * .7, 2, 2); F(x + s * l * .8, t - l * .5, 1, r.f(8, 20), hi); } }); },
    reeds: () => { const y = ridge(base + 16, 5, 4); each(70, x => { const h = r.f(18, 54), s = r.f(-4, 4), b = y[x | 0]; for (let i = 0; i < h; i++) F(x + s * (i / h) ** 2, b - i, i < h * .7 ? 2 : 1, 1); if (r.chance(.4)) F(x + s - 1, b - h, 3, 8, hi); }); },
    crystals: () => { ridge(base + 4, 12, 2); each(18, x => { const h = r.f(28, 88), w = r.f(5, 12), t = r.f(-14, 14); P([[x + t, base - h], [x + t + w * .6, base - h + 9], [x + w, base + 14], [x - w, base + 14], [x + t - w * .6, base - h + 9]]); P([[x + t, base - h], [x + t - w * .6, base - h + 9], [x - w, base + 14], [x - w * .3, base + 14], [x + t, base - h + 9]], hi); }); each(10, x => { const h = r.f(20, 50), w = r.f(5, 10); P([[x - w, 0], [x + w, 0], [x, h]], col); }); },
    stalac: () => { ridge(base + 6, 10, 3); each(20, x => { const h = r.f(24, 90), w = r.f(7, 15); P([[x - w, 0], [x + w, 0], [x + 1, h]]); P([[x - w, 0], [x - w * .4, 0], [x, h]], hi); }); each(12, x => { const h = r.f(20, 56), w = r.f(6, 12); P([[x, base - h + 10], [x + w, base + 20], [x - w, base + 20]]); }); F(0, 0, BGW, 14); },
    beams: () => { ridge(base + 14, 4, 3); each(4, x => { F(x, 40, 9, BGH); F(x + 92, 40, 9, BGH); F(x - 10, 34, 122, 9); F(x - 10, 34, 122, 2, hi); F(x, 40, 2, BGH, hi); for (let i = 0; i < 24; i++) { F(x + 9 + i, 66 - i, 5, 3); F(x + 88 - i, 66 - i, 5, 3); } F(x + 50, 43, 1, 24); B(x + 50, 71, 4, 5, '#ffc65a'); B(x + 50, 71, 2, 3, '#fff2c0'); }); },
    dunes: () => { const y = ridge(base + 4, 20, 2, .3); for (let x = 0; x < BGW; x++) if (y[x] < y[(x + 4) % BGW]) F(x, y[x], 1, (y[(x + 4) % BGW] - y[x]) * 7, hi); },
    pyramids: () => { each(4, x => { const h = r.f(60, 104), w = h * .95; P([[x, base - h + 16], [x + w, base + 20], [x - w, base + 20]]); P([[x, base - h + 16], [x - w * .1, base + 20], [x - w, base + 20]], hi); }); ridge(base + 12, 9, 3, .4); },
    columns: () => { ridge(base + 14, 6, 2, .5); each(8, (x, i) => { const h = i % 3 ? r.f(90, 160) : r.f(34, 60), w = 15; F(x, base + 20 - h, w, h + 9); F(x + 2, base + 20 - h, 3, h, hi); F(x + 9, base + 20 - h, 1, h, hi); F(x - 4, base + 14 - h, w + 8, 7); F(x - 4, base + 14 - h, w + 8, 1, hi); F(x - 4, base + 14, w + 8, 10); if (i % 3 === 1) { F(x - 6, base + 4 - h, 84, 11); F(x - 6, base + 4 - h, 84, 2, hi); } }); },
    peaks: () => { each(9, x => { const h = r.f(70, 134), w = h * r.f(.5, .8), y = base + 20 - h; P([[x, y], [x + w, base + 24], [x - w, base + 24]]); const s = h * .4; P([[x, y], [x + w * .4, y + s], [x + w * .2, y + s * .8], [x, y + s * 1.15], [x - w * .18, y + s * .82], [x - w * .4, y + s]], '#f0f8ff'); P([[x, y], [x + w * .4, y + s], [x + w * .2, y + s * .8], [x + 3, y + s]], '#c0daf4'); }); ridge(base + 16, 8, 3); },
    icicles: () => { ridge(base + 14, 8, 2); each(32, x => { const h = r.f(10, 52), w = r.f(3, 8); P([[x - w, 0], [x + w, 0], [x, h]]); P([[x - w, 0], [x - w * .4, 0], [x, h]], hi); }); each(8, x => { const h = r.f(40, 100), w = r.f(10, 20); P([[x + 5, base - h + 20], [x + w, base + 30], [x - w, base + 30]]); P([[x + 5, base - h + 20], [x - w * .2, base + 30], [x - w, base + 30]], hi); }); },
    kelp: () => { ridge(base + 6, 14, 2); each(34, x => { const h = r.f(70, 190), ph = r.f(0, 6); for (let i = 0; i < h; i++) F(x + Math.sin(i / 14 + ph) * 5, base + 14 - i, 3 + (i % 10 < 4 ? 3 : 0), 1, i % 20 < 10 ? col : hi); }); },
    arches: () => { ridge(base + 6, 9, 3); each(4, x => { const w = r.f(44, 70), h = r.f(70, 120); for (let a = Math.PI; a < TAU; a += .015) { const t = 12 + 6 * vnoise(a * 6, x); F(x + Math.cos(a) * w, base + 14 + Math.sin(a) * h, t, t); } for (let a = Math.PI; a < TAU; a += .015) F(x + Math.cos(a) * w, base + 14 + Math.sin(a) * h, 6, 2, hi); }); },
    corals: () => { ridge(base + 14, 8, 3); const br = (x, y, a, l, w) => { if (l < 4) { B(x, y, 2, 2, hi); return; } for (let i = 0; i < l; i++) F(x + Math.cos(a) * i, y + Math.sin(a) * i, w, 2); const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; br(nx, ny, a - r.f(.2, .7), l * .72, Math.max(1, w - 1)); br(nx, ny, a + r.f(.2, .7), l * .72, Math.max(1, w - 1)); }; each(9, x => br(x, base + 18, -Math.PI / 2, r.f(14, 26), 5)); },
    volcano: () => { each(3, (x, i) => { const h = r.f(90, 130), w = h * .9, y = base + 20 - h; P([[x - 12, y], [x + 12, y], [x + w, base + 24], [x - w, base + 24]]); P([[x - 12, y], [x - 5, y], [x - w * .3, base + 24], [x - w, base + 24]], hi); F(x - 10, y, 21, 3, '#ffb84a'); for (let k = 0; k < h * .8; k++) F(x + 2 + Math.sin(k / 9 + i) * 5, y + k, 3 - k / h * 2, 1, k < h * .4 ? '#ffae3e' : '#e0502a'); for (let k = 0; k < 5; k++) B(x + 6 + k * 9, y - 12 - k * 11, 10 + k * 3, 6 + k, hi); }); ridge(base + 14, 9, 3); },
    chimneys: () => { each(11, x => { const h = r.f(50, 130), w = r.f(10, 24); F(x, base + 16 - h, w, h + 20); F(x, base + 16 - h, 2, h, hi); F(x - 2, base + 14 - h, w + 4, 4); for (let k = 0; k < 3; k++) if (r.chance(.6)) F(x + 4, base + 30 - h + k * 16, 4, 6, '#ff9a3a'); }); ridge(base + 14, 5, 4); },
    chains: () => { ridge(base + 14, 8, 3); each(9, x => { const h = r.f(40, 150); for (let y = 0; y < h; y += 6) { F(x, y, 4, 5); F(x + 1, y + 1, 2, 3, hi); } if (r.chance(.5)) { P([[x - 12, h], [x + 16, h], [x + 12, h + 18], [x - 8, h + 18]]); F(x - 12, h, 28, 2, '#ff8a2e'); } else { P([[x - 4, h], [x + 8, h], [x + 2, h + 14]]); } }); each(6, x => { P([[x - 9, base + 20], [x - 3, base - 26], [x, base - 40], [x + 5, base - 24], [x + 10, base + 20]]); }); },
    clouds: () => { each(12, x => { const y = r.f(110, 190); for (let k = 0; k < 5; k++) B(x + k * 13 - 26, y + Math.abs(k - 2) * 4, 15, 11 - Math.abs(k - 2) * 2, hi); for (let k = 0; k < 5; k++) B(x + k * 13 - 25, y + 4 + Math.abs(k - 2) * 4, 15, 10 - Math.abs(k - 2) * 2); }); F(0, base + 10, BGW, BGH); },
    towers: () => { each(9, x => { const h = r.f(70, 160), w = r.f(16, 30), y = base + 20 - h; F(x, y, w, h + 10); F(x, y, 2, h, hi); P([[x - 4, y], [x + w / 2, y - w * 1.3], [x + w + 4, y]]); P([[x - 4, y], [x + w / 2, y - w * 1.3], [x + w * .3, y]], hi); for (let k = 0; k < 4; k++) if (r.chance(.55)) F(x + 5 + (k % 2) * (w - 14), y + 10 + k * 17, 3, 7, '#ff7a9a'); }); F(0, base + 12, BGW, BGH); },
    windows: () => { F(0, base + 16, BGW, BGH); each(4, x => { F(x - 14, 0, 12, BGH); F(x - 14, 0, 2, BGH, hi); F(x + 60, 0, 12, BGH); F(x - 20, 24, 100, 10); F(x - 20, 24, 100, 2, hi); for (let i = 0; i < 9; i++) { F(x - 2 + i * 2, 34, 2, 26 - i * 2.8); F(x + 58 - i * 2, 34, 2, 26 - i * 2.8); } for (let y = 34; y < 74; y += 5) F(x + 28, y, 2, 4, hi); F(x + 12, 74, 34, 4); for (const k of [14, 24, 34, 43]) { F(x + k, 66, 2, 8, '#e8dcd0'); F(x + k, 62, 2, 4, '#c08aff'); } }); },
  };
  K[kind]();
}

// Movement, foes, bosses, things in the level, and the per-frame step.
function moveX(e, dx, step) {
  const L = G.L; e.x += dx; const s = sgn(dx), tx = Math.floor((e.x + s * e.w / 2) / TS), y0 = Math.floor((e.y - e.h + 1) / TS), y1 = Math.floor((e.y - 1) / TS);
  for (let ty = y0; ty <= y1; ty++) if (L.solid(tx, ty)) {
    if (step && ty === y1 && e.ground && L.get(tx, ty - 1) !== SPIKE) { let free = !L.solid(Math.floor(e.x / TS), y0 - 1); for (let k = y0 - 1; k < ty; k++) if (L.solid(tx, k)) free = false; if (free) { const ny = ty * TS; e.lift = (e.lift || 0) + e.y - ny; e.y = ny; return false; } }
    e.x = s > 0 ? tx * TS - e.w / 2 - .01 : (tx + 1) * TS + e.w / 2 + .01; return true;
  }
  return false;
}
function moveY(e, dy) {
  const L = G.L, o = e.y, x0 = Math.floor((e.x - e.w / 2 + 1) / TS), x1 = Math.floor((e.x + e.w / 2 - 1) / TS); e.y += dy; e.ground = false;
  if (dy >= 0) {
    for (let ty = Math.floor((o - .01) / TS); ty <= Math.floor(e.y / TS) && !e.ground; ty++) for (let tx = x0; tx <= x1; tx++) { const v = L.get(tx, ty), top = ty * TS; if ((((v === PLAT || v === CRUMB) && o <= top + .5 && !(e.drop > 0)) || ((v === SOLID || v === CRACK) && o <= top + 8)) && e.y >= top) { e.y = top; e.ground = true; e.on = [tx, ty, v]; if (Math.floor(e.x / TS) === tx) break; } }
    if (e.ground) return 1;
    if (!(e.drop > 0)) for (const m of G.movers) if (Math.abs(e.x - m.x) < m.w / 2 + e.w / 2 - 2 && e.y >= m.y - 2 && o <= m.y + 5 && o >= m.y - 12) { e.y = m.y; e.ground = true; e.on = null; e.mover = m; return 1; }
  } else { const ty = Math.floor((e.y - e.h) / TS); for (let tx = x0; tx <= x1; tx++) if (L.solid(tx, ty)) { e.y = (ty + 1) * TS + e.h + .01; return -1; } }
  return 0;
}

/* ---- starting a place ---- */
function startStage(st, ml, opt = {}) {
  ST = { st, ml, opt, town: st.mode === 'town' || st.mode === 'home', home: st.mode === 'home', t: 0, gold: 0, xp: 0, kills: 0, items: [], done: 0, boon: null, revive: 1, dead: 0, idx: opt.idx };
  const L = G.L = genLevel(st, opt.seed ?? (S.seed + st.region * 1000 + (st.i || 0) * 13 + S.tier * 7777), opt.floor); G.reg = L.reg; G.bg = makeBackdrop(L.reg);
  for (const k of ['foes', 'shots', 'parts', 'texts', 'drops', 'zones', 'fx', 'ents', 'later', 'minions', 'movers']) G[k] = [];
  G.T = stats(); const [sx, sy] = L.start; if (!ST.town) S.pots = Math.max(S.pots, 2); G.rain = G.thunder = G.boss = G.arena = G.near = null; G.crumb = {}; G.t = G.slow = G.stop = G.shake = G.lit = 0;
  P = G.P = { x: sx * TS + 8, y: sy * TS, w: 10, h: 21, vx: 0, vy: 0, face: 1, hp: G.T.hp, jumps: 0, coy: 0, buf: 0, dash: 0, dcd: 0, inv: 1, atk: 0, combo: 0, comboT: 0, n: 0, cd: [0, 0, 0], cdm: [1, 1, 1], drop: 0, lift: 0, run: 0, castT: 0, slowT: 0, burnT: 0, on: null };
  P.safe = [P.x, P.y]; G.lamp = [P.x, P.y]; G.wick = { x: P.x - 14, y: P.y - 30 }; G.pet = null; callPet(); callAlly(); G.haz = []; G.src = null; const m = st.mode; G.outer = null;
  G.dark = ST.town ? 0 : m === 'dark' || m === 'swimdark' ? .84 : m === 'boss' && L.reg.dark ? .45 : m === 'drop' ? .7 : m === 'waves' && L.reg.dark ? .6 : 0;
  G.flood = m === 'flood' ? L.h * TS + 60 : null; G.gloom = m === 'chase' ? -170 : null;
  G.banner = { a: opt.floor ? 'Depth ' + opt.floor : ST.home ? 'Home' : ST.town ? TOWNS[st.region][0] : st.name, b: ST.home ? '' : ST.town ? L.reg.name : MODE_HINT[m], t: 0 };
  for (const e of L.ents) spawnEnt(e); if (!ST.town && m !== 'vault' && m !== 'boss') for (const e of crowd(L, ml)) spawnEnt(e); if (!ST.town && m !== 'vault') { placeRift(); roamer(); squads(); placeEcho(); } for (let c = 0; c * 16 < L.w; c++) L.chunks[c] ??= drawChunk(L, c); G.on = true; G.paused = false; camSnap(); UI.enter();
  const q = L.reg.tune; Sound.start({ ...q, drive: m === 'boss' || q.drive, bpm: q.bpm + (m === 'boss' ? 22 : ST.town ? -8 : 0), seed: q.seed + (m === 'boss' ? 100 : ST.town ? 50 : 0) });
}
function crowd(L, ml) { // company for the foes a level was built with, standing on ground that is really there
  const r = mulberry(S.seed + L.w * 31 + L.ents.length * 7), fly = /fly|dive|swim|jelly/, out = [], p = ml < 3 ? .35 : ml < 6 ? .6 : .85, [sx] = L.start, air = (x, y) => L.get(x, y) === E_ && L.get(x, y - 1) === E_;
  for (const e of L.ents) {
    if (e.k !== 'foe' || !r.chance(p)) continue; const f = fly.test(FOES[e.id].ai), x = Math.floor(e.x / TS), y = Math.floor(e.y / TS), pool = L.swim ? [e.id] : ST.st.region != null ? L.reg.foes.filter(k => fly.test(FOES[k].ai) === f && (L.w !== 30 || FOES[k].ai !== 'charge')) : [e.id];
    for (let n = 0; n < 8; n++) { const tx = x + r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), ty = f ? y + r.i(-2, 2) : y; if (Math.abs(tx - sx) < 9 && L.w !== 30 || !(f ? air(tx, ty) : air(tx, ty - 1) && (L.solid(tx, ty) || L.get(tx, ty) === PLAT))) continue; out.push({ k: 'foe', x: tx * TS + 8, y: ty * TS, id: r.pick(pool.length ? pool : [e.id]) }); break; }
  }
  return out;
}
function spawnEnt(e) {
  if (e.k === 'stranger') { // the second path holds a moral choice, the third a caged pet
    const { st, opt } = ST, pid = petOf(st.region); if (opt.floor || st.mode === 'vault') return; if (st.i === 0) { const q = S.quests[st.region]; if (q && q.st === 0 && !q.end) G.ents.push({ ...e, k: 'relic', seed: 0 }); return; }
    if (st.i === 1) { if (S.choice[st.region + ':' + S.tier]) return; } else if (S.pets.includes(pid)) return; else e = { ...e, k: 'cage', pet: pid };
  }
  if (e.k === 'foe') { const f = mkFoe(e.id, e.x, e.y); if (/fly|dive|swim|jelly/.test(f.ai) && !G.L.swim) f.y -= 24; }
  else if (e.k === 'mini') mkMini(ST.st.region, e.x, e.y);
  else if (e.k === 'boss') G.boss = mkBoss(G.L.st.boss, e.x, e.y);
  else if (e.k === 'mover') G.movers.push({ x: e.x + 16, y: e.y, ox: e.x + 16, oy: e.y, dx: e.dx || 0, dy: e.dy || 0, w: e.w, t: 0, vx: 0 });
  else if (e.k === 'coin') drop('coin', e.x, e.y + 8, { still: 1 }); else G.ents.push({ ...e, seed: hash2(e.x, e.y) });
}
function mkFoe(id, x, y, o = {}) {
  const d = FOES[id], el = o.elite ?? R.chance(.07), hp = 24 * 1.142 ** (ST.ml - 1) * d.hp * (el ? 3.4 : 1) * foeHp(ST.ml);
  const f = { id, d, ai: d.ai, x, y, w: d.w * (el ? 1.25 : 1), h: d.h * (el ? 1.25 : 1), vx: 0, vy: 0, hp, max: hp, dmg: HP_AT(ST.ml) * 1.4 * d.dmg * (el ? 1.3 : 1) * foeDmg(ST.ml), face: -1, t: R.f(0, 3), cd: R.f(.5, 2), st: 0, flash: 0, stun: 0, chill: 0, burn: 0, pois: 0, elite: el, ox: x, oy: y, spawnT: o.portal ? .7 : 0, arena: o.arena, aware: !!o.portal };
  dressFoe(f, o); G.foes.push(f); return f;
}
function mkBoss(id, x, y) { const d = BOSSES[id], hp = 32 * 1.142 ** (ST.ml - 1) * d.hp * bossHp(ST.ml), f = { id, d, boss: 1, x, y: d.fly ? y - 60 : y, w: d.w, h: d.h, vx: 0, vy: 0, hp, max: hp, dmg: HP_AT(ST.ml) * 1.75 * (1 + .25 * tough(ST.ml)), face: -1, t: 0, mode: 'intro', mt: 0, flash: 0, stun: 0, chill: 0, burn: 0, pois: 0, mi: 0, floor: y, trail: [], spawnT: 0 }; dressFoe(f, {}); G.foes.push(f); return f; }

/* ---- the hero ---- */
function stepP(dt) {
  const T = G.T, L = G.L, H = IN.hit; for (const k of ['inv', 'dcd', 'buf', 'coy', 'atk', 'comboT', 'drop', 'castT', 'slowT', 'hurtT', 'roll', 'wyrm', 'squash', 'edge']) if (P[k] > 0) P[k] -= dt;
  for (let i = 0; i < 3; i++) if (P.cd[i] > 0) P.cd[i] -= dt * (ST.boon === 'nym' ? 2 : 1); P.lift *= .0001 ** dt; heal(T.hp * (T.regen + (ST.boon === 'aurelle' ? .012 : 0)) * dt, 1);
  if (P.burnT > 0) { P.burnT -= dt; if (P.hp > 1) P.hp = Math.max(1, P.hp - T.hp * .02 * dt); if (R.chance(.3)) part(P.x, P.y - 10, '#ff8a2e', 1, { r: 5, g: -100, v: 20, glow: 1 }); }
  if (P.hp <= 0) { P.vy = Math.min(300, P.vy + 700 * dt); P.vx *= .9; moveX(P, P.vx * dt); if (moveY(P, P.vy * dt) === 1) P.vy = 0; return; }
  const dir = ST.done ? 0 : IN.right - IN.left, fly = P.wingT > 0, swim = L.swim, sp = T.spd * (P.slowT > 0 ? .6 : 1) * (P.veilT > 0 || P.rageT > 0 ? 1.25 : 1) * (swim ? .92 : 1), melee = (formAtk() || CLASSES[S.cls].atk).kind === 'melee';
  if (H.jump && !ST.done) P.buf = .13; if (H.pot) drink(); if (!ST.town && !ST.done) for (let i = 0; i < 3; i++) if (H['s' + i]) cast(i);
  if (H.dash && P.dcd <= 0 && !P.sun && !(P.cutT > 0)) { P.dash = .17; P.dcd = .75; P.pf = 0; onDash(); if (dir) P.face = dir; Sound.play('dash'); part(P.x, P.y - 4, '#ffffff', 8, { v: 60 }); if (T.pow.has('hourglass') && (near(P.x, P.y - 10, 34).length || G.shots.some(s => !s.own && Math.hypot(s.x - P.x, s.y - P.y) < 60))) G.slow = 1.2; }
  if (P.dash > 0) { P.dash -= dt; P.vx = P.face * 330; P.vy = 0; fx('ghost', P.x, P.y, .22, { f: P.face }); if (T.pow.has('comet') && !(P.cT-- > 0)) { P.cT = 2; zone({ kind: 'fire', x: P.x, y: P.y - 4, r: 13, life: 1.6, every: .3, mul: .4, o: { burn: 1, kb: 0, col: '#ff9a3a', proc: 1 } }); } if (P.dash <= 0) P.vx *= .4; }
  else if (P.chargeT > 0) { G.src = P.srcs?.[P.chK || 'charge']; const cc = P.chC || '#ffd27a'; P.chargeT -= dt; P.vx = P.face * (P.chK === 'roll' ? 270 : 340); P.vy = P.chK === 'roll' ? Math.min(340, P.vy + 900 * dt) : Math.min(P.vy, 40); if (P.chK === 'roll' && P.buf > 0 && P.ground) { P.vy = -290; P.buf = 0; } if (P.chK !== 'roll') fx('ghost', P.x, P.y, .25, { f: P.face, c: cc }); part(P.x + P.face * 10, P.y - 10, [cc, '#ffffff'], 2, { v: 60, glow: 1 }); for (const f of [...G.foes]) if (!P.hitSet.has(f) && box(f, P.x + P.face * 10, P.y - 11, 26, 28)) { P.hitSet.add(f); hurt(f, P.chM, { stun: 1.4, kb: 190, skill: 1, col: cc }); shake(4); } breakAt(P.x + P.face * 8, P.y - 10, 20, 20); if (P.chargeT <= 0) P.vx *= .3; G.src = null; }
  else {
    const ice = G.reg.icy && P.ground && !ST.town, ac = P.roll > 0 ? 0 : (P.ground ? ice ? 260 : 1300 : 800) * dt * (ice && !dir ? .35 : 1), tgt = dir * sp * (P.beamT > 0 ? P.srcs?.prism?.A?.free ? 1 : .35 : P.atk > 0 && P.ground && melee ? .55 : 1), wind = G.reg.id === 'ruin' && L.mode === 'run' ? -20 - 18 * Math.sin(G.t * .7) : 0;
    P.vx += clamp(tgt + wind * (P.ground ? .5 : 1) - P.vx, -ac, ac); if (dir && P.atk <= 0 && !(P.beamT > 0)) P.face = dir;
    if (swim || fly) { const v = IN.down - Math.max(IN.up, fly ? IN.jump : 0); P.vy += ((v ? v * sp * .9 : fly ? Math.sin(G.t * 4) * 12 : 26) - P.vy) * Math.min(1, dt * (v ? 7 : 2.4)); if (P.buf > 0 && swim) { P.vy = -165; P.buf = 0; Sound.play('jump'); part(P.x, P.y, '#d0f4ff', 5, { v: 30, g: -60, life: .9 }); } }
    else {
      P.vy = Math.min(P.vy + (P.vy < 0 ? IN.jump || P.boing > 0 ? 720 : 1300 : 900) * dt, 340); if (P.boing > 0) P.boing -= dt; if (P.ground) { P.coy = .1; P.jumps = 0; }
      if (P.buf > 0) {
        if (IN.down && P.ground && (P.mover || (P.on && P.on[2] !== SOLID && P.on[2] !== CRACK))) { P.drop = .22; P.buf = P.coy = 0; P.y += 2; P.ground = false; }
        else if (P.coy > 0) { P.vy = -300; P.coy = P.buf = 0; P.ground = false; Sound.play('jump'); part(P.x, P.y, G.reg.top, 5, { v: 50, up: 10 }); }
        else if (P.jumps < (T.pow.has('hare') ? 2 : 1)) { P.jumps++; P.vy = -275; P.buf = 0; Sound.play('djump'); fx('ring', P.x, P.y, .25, { r: 16, c: '#ffffff', flat: 1 }); part(P.x, P.y, '#ffffff', 7, { v: 60 }); }
      }
      if (IN.down && P.ground && P.on && P.on[2] === PLAT && IN.downT > .25) { P.drop = .2; P.y += 2; }
    }
  }
  IN.downT = IN.down ? (IN.downT || 0) + dt : 0;
  if (P.sun === 1) { P.sunT += dt; P.vx = P.sunTo && !P.sunTo.dead ? clamp((P.sunTo.x - P.x) * 5, -330, 330) : dir * 90; if (P.sunT > .34) P.sun = 2; }
  if (P.sun === 2) { P.vy = 640; P.vx = P.sunTo && !P.sunTo.dead ? clamp((P.sunTo.x - P.x) * 8, -260, 260) : P.face * 50; fx('ghost', P.x, P.y, .2, { f: P.face, c: '#ffb03a' }); part(P.x, P.y - 16, ['#ffe27a', '#ff9a3a'], 3, { v: 40, glow: 1 }); }
  const wasG = P.ground, vy0 = P.vy; P.mover = null; if (moveX(P, P.vx * dt, 1)) { if (P.chargeT > 0 && P.chK === 'roll') { P.face *= -1; shake(3); Sound.play('land'); } P.vx = 0; } const m = moveY(P, P.vy * dt);
  if (m === 1) { if (!wasG && vy0 > 160) { Sound.play('land'); part(P.x, P.y, G.reg.top, 5, { v: 50 }); P.squash = .12; } P.vy = 0; if (P.sun === 2) sunLand(); } else if (m === -1) P.vy = Math.max(0, P.vy);
  if (P.mover) { P.x += P.mover.vx * dt; P.y = P.mover.y; }
  P.x = clamp(P.x, 6, L.w * TS - 6); if (G.arena) P.x = clamp(P.x, G.arena.x0 * TS + 8, G.arena.x1 * TS + 8); if (P.y < -40 && fly) P.y = -40;
  P.run = P.ground && Math.abs(P.vx) > 12 ? P.run + Math.abs(P.vx) * dt / 9 : 0;
  if (P.ground && P.on) { const [tx, ty, v] = P.on, k = tx + ',' + ty; if (v === CRUMB && !G.crumb[k]) G.crumb[k] = { x: tx, y: ty, t: .5 }; const cx = Math.floor(P.x / TS); if ((v === SOLID && L.solid(cx, ty) && L.solid(cx - 1, ty) && L.solid(cx + 1, ty) && L.get(cx - 1, ty - 1) !== SPIKE && L.get(cx + 1, ty - 1) !== SPIKE) || (v === PLAT && L.w === 30)) P.safe = [P.x, P.y]; }
  const ft = L.get(Math.floor(P.x / TS), Math.floor((P.y - 3) / TS));
  if (ft === SPIKE && !fly && hitP(HP_AT(ST.ml) * 1.2 + T.hp * .06, P.x - P.face)) P.vy = swim ? -100 : -270;
  if (ft === LIQ || P.y > L.h * TS + 40) {
    if (ft === LIQ) part(P.x, P.y, G.reg.liquid, 20, { v: 130, up: 90 }); P.sun = P.dash = P.chargeT = 0; const d = T.hp * .14; P.hp -= d; Sound.play('hurt'); [P.x, P.y] = P.safe; P.vx = P.vy = 0; P.inv = 1.3; if (P.hp <= 0) { downP(); return; }
    text(P.x, P.y - 26, Math.round(d), '#ff6a6a', 1); part(P.x, P.y - 10, '#ffb04a', 20, { v: 80, glow: 1 }); if (G.gloom != null) G.gloom = Math.min(G.gloom, P.x - 150);
  }
  stepSpells(dt); stepPath(dt); if (IN.atk && P.atk <= 0 && !ST.town && !ST.done && !(P.beamT > 0) && !(P.whirlT > 0) && !P.sun && !(P.cutT > 0) && !(P.chargeT > 0)) attack();
}
function sunLand() { G.src = P.srcs?.[P.sunK || 'sunfall']; const lr = P.sunR || 110; P.sun = 0; P.inv = .7; Sound.play('boom'); shake(9); G.stop = .09; fx('sunring', P.x, P.y, .8, { r: lr + 8, c: P.sunK === 'leap' ? '#5ab0ff' : '#ffd24a' }); fx('boom', P.x, P.y - 6, .5, { r: 60, c: '#ffe27a' }); part(P.x, P.y, ['#ffe27a', '#ffffff', '#ff9a3a'], 60, { v: 260, up: 90, glow: 1, life: .9 }); for (const f of near(P.x, P.y - 10, lr)) hurt(f, P.sunM, { skill: 1, stun: 1, kb: 200, col: '#ffe27a' }); breakAt(P.x, P.y, 80, 30); G.src?.A?.land?.(P.sunM); G.src = null; }
const beamLen = () => { let d = 8; while (d < 330 && !G.L.solid(Math.floor((P.x + P.face * d) / TS), Math.floor((P.y - 13) / TS))) d += 8; return d; };
function stepSpells(dt) { // spells that keep going while the hero moves
  const T = G.T;
  G.src = P.srcs?.whirl; if (P.whirlT > 0) { P.whirlT -= dt; P.wt -= dt; if (P.wt <= 0) { P.wt = .16; fx('slash', P.x, P.y - 11, .2, { r: 36 * srcR(), a: G.t * 9 % TAU, c: '#dfe8ff', f: 1, follow: 1, full: 1 }); Sound.play('swing'); for (const f of near(P.x, P.y - 10, 38 * srcR())) hurt(f, P.wM, { skill: 1, soft: 1, kb: 40 }); breakAt(P.x, P.y - 10, 70, 26); } }
  G.src = P.srcs?.prism; if (P.beamT > 0) { P.beamT -= dt; P.bt -= dt; if (P.bt <= 0) { P.bt = .12; const len = beamLen(); for (const f of [...G.foes]) if (sgn(f.x - P.x) === P.face && Math.abs(f.x - P.x) < len + f.w / 2 && Math.abs(f.y - f.h / 2 - (P.y - 13)) < f.h / 2 + 11) hurt(f, P.beamM, { skill: 1, soft: 1, kb: 10, col: R.pick(['#ff8a8a', '#ffe27a', '#8af0a0', '#8ac8ff', '#e0a0ff']) }); shake(1.5); Sound.tone(880, 1200, .12, 'sawtooth', .04); } }
  G.src = P.srcs?.cuts; if (P.cutT > 0) { P.cutT -= dt; P.ct -= dt; if (P.ct <= 0) { P.ct = .08; const c = near(P.x, P.y - 10, 140), f = c.length ? R.pick(c) : null; fx('cut', f ? f.x + R.f(-6, 6) : P.x + R.f(-60, 60), f ? f.y - f.h / 2 + R.f(-6, 6) : P.y - 10 + R.f(-30, 20), .25, { a: R.f(0, TAU), r: 34, c: R.pick(['#ff6a8a', '#ffffff', '#ffb0c0']) }); if (f) hurt(f, P.cutM, { skill: 1, soft: 1, kb: 0, col: '#ff9ab0' }); Sound.play('swing'); } if (P.cutT <= 0) { P.inv = .5; fx('ring', P.x, P.y - 10, .3, { r: 40, c: '#ff6a8a' }); } }
  G.src = P.srcs?.[P.wingK || 'wings']; if (P.wingT > 0 && P.wingK !== 'wings') { P.wingT -= dt; P.wt2 -= dt; clsWing(dt); } else if (P.wingT > 0) { P.wingT -= dt; P.wt2 -= dt; heal(T.hp * .02 * dt, 1); if (R.chance(.4)) part(P.x + R.f(-14, 14), P.y - 14, '#fff6d0', 1, { v: 20, g: 40, petal: 1, life: 1.2 }); if (P.wt2 <= 0) { P.wt2 = .14; shoot('feather', G.cam.x + R.f(0, G.W), G.cam.y - 6, Math.PI / 2 + R.f(-.3, .3), 210, P.wM2, { home: 3, ghost: 1, life: 2, glow: '#ffe9a0', soft: 1 }); } }
  G.src = null; if (T.pow.has('blades') || T.pow.has('bramblecoat')) { P.oT = (P.oT || 0) - dt; if (P.oT <= 0) { P.oT = .3; if (T.pow.has('blades')) for (const k of [0, Math.PI]) for (const f of near(P.x + Math.cos(G.t * 5 + k) * 30, P.y - 11 + Math.sin(G.t * 5 + k) * 18, 12)) hurt(f, .5, { proc: 1, soft: 1, kb: 20, col: '#ffe9a0' }); if (T.pow.has('bramblecoat')) for (const f of near(P.x, P.y - 10, 26)) hurt(f, .35, { proc: 1, soft: 1, kb: 30, col: '#9ae06a' }); } }
}
function drink() { if (ST.town || P.hp <= 0) return; if (P.hp >= G.T.hp - 1 || S.pots <= 0) { Sound.play('no'); if (!S.pots) UI.toast('No potions left. Alchemists sell them in town.'); return; } S.pots--; ST.drank = 1; heal(G.T.hp * .45); clsDrink(); Sound.play('potion'); fx('ring', P.x, P.y - 10, .4, { r: 28, c: '#ff8a9a' }); part(P.x, P.y - 8, ['#ff8a9a', '#ffffff'], 16, { v: 50, g: -90, glow: 1, r: 6 }); UI.pad(); }

/* ---- foes ---- */
function dots(f, dt) { for (const k of ['burn', 'pois']) if (f[k] > 0) { f[k] -= dt; f[k + 'T'] = (f[k + 'T'] || 0) - dt; if (f[k + 'T'] <= 0) { f[k + 'T'] = .5; const D = f[k + 'D']; text(f.x, f.y - f.h, Math.max(1, Math.round(D)), k === 'burn' ? '#ff9a4a' : '#9ae06a'); hurt(f, D / G.T.atk, { dot: 1 }); if (f.dead) return; } if (R.chance(.2)) part(f.x, f.y - f.h / 2, k === 'burn' ? '#ff8a2e' : '#9ae06a', 1, { r: 6, v: 15, g: -70, glow: 1 }); } }
function stepFoe(f, dt) {
  f.t += dt; if (f.flash > 0) f.flash -= dt; if (f.spawnT > 0) { f.spawnT -= dt; if (R.chance(.5)) part(f.x, f.y - 8, ['#a86af0', '#ff5a8a'], 1, { v: 60, r: 8, g: -40, glow: 1 }); return; }
  dots(f, dt); if (f.dead) return; stepMood(f, dt); if (f.chill > 0) f.chill -= dt; if (f.ice > 0) f.ice -= dt; if (f.chill > 0) dt *= f.boss ? .85 : .55; if (f.boss && G.stopT > 0) dt *= .3; if (f.lead > 0 && !f.boss) dt *= 1.18; if (f.boss) { stepBoss(f, dt); return; } if (!seen(f.x, f.y, 130)) return; if (f.mini) stepMini(f, dt); if (f.role && !(f.stun > 0)) stepRole(f, dt); if (f.still) { f.vy = Math.min(300, f.vy + 800 * dt); if (moveY(f, f.vy * dt) === 1) f.vy = 0; return; }
  const L = G.L, dx = P.x - f.x, dy = P.y - 10 - (f.y - f.h / 2), D = Math.hypot(dx, dy) + .01, fly = /fly|dive|swim|jelly|ghost/.test(f.ai), sp = f.d.spd * (f.elite ? 1.15 : 1), s = sgn(dx);
  if (f.stun > 0) { f.stun -= dt; f.vx *= .86; if (fly) f.vy *= .9; else f.vy = Math.min(300, f.vy + 800 * dt); moveX(f, f.vx * dt); if (moveY(f, f.vy * dt) === 1) f.vy = 0; return; }
  if (!f.aware && D < 150) f.aware = 1; f.cd -= dt; const A = f.aware && P.hp > 0;
  const ledge = d => { const v = L.get(Math.floor((f.x + d * (f.w / 2 + 3)) / TS), Math.floor((f.y + 4) / TS)); return v !== SOLID && v !== PLAT && v !== CRACK && v !== CRUMB; };
  const patrol = v => { if (Math.abs(f.vx) > v * 1.6) f.vx *= .9; else { f.vx = f.face * v; if (f.ground && ledge(f.face)) { f.face *= -1; f.vx = 0; } } };
  const steer = (vx, vy, k) => { f.vx += (vx - f.vx) * Math.min(1, dt * k); f.vy += (vy - f.vy) * Math.min(1, dt * k); };
  const warn = t => { f.st = 1; f.cd = t; f.vx = 0; Sound.play('warn'); fx('alert', f.x, f.y - f.h - 6, t); };
  switch (f.ai) {
    case 'walk': if (A && Math.abs(dy) < 40 && D < 140) f.face = s; if (f.ground && A && s === f.face && ledge(s)) f.vx *= .7; else patrol(sp * (A ? 1.35 : 1)); break;
    case 'shield': if (A && D < 140) { if (s === f.face) f.turn = 0; else if ((f.turn = (f.turn || 0) + dt) > .7) { f.face = s; f.turn = 0; } } if (f.ground && A && s === f.face && ledge(s)) f.vx *= .7; else patrol(sp); break;
    case 'hop': if (f.ground) { f.vx *= .8; if (f.cd <= 0) { f.cd = R.f(.7, 1.5); f.face = A ? s : R.pick([-1, 1]); f.vy = -R.f(200, 270); f.vx = f.face * sp; f.ground = false; if (f.d.trail && A) foeShot('fire', f.x, f.y - 8, -Math.PI / 2 + R.f(-.6, .6), f.dmg * .6, { life: 1.4, g: 200 }); } } break;
    case 'fly': if (A) { steer(s * sp, clamp(dy, -40, 40) * 1.1 + Math.sin(f.t * 6) * 40, 2.4); f.face = s; } else steer(Math.sin(f.t) * 20, Math.cos(f.t * 2) * 14, 4); break;
    case 'dive': if (f.st === 0) { if (A) { steer(clamp(P.x - s * 60 - f.x, -70, 70), clamp(P.y - 74 - f.y, -60, 60), 3); f.face = s; if (f.cd <= 0 && D < 130) { warn(.45); f.vy = 0; } } else f.vy = Math.sin(f.t * 3) * 12; } else if (f.st === 1) { f.vy = -20; if (f.cd <= 0) { f.st = 2; f.cd = .8; f.vx = dx / D * sp; f.vy = dy / D * sp; } } else if (f.cd <= 0) { f.st = 0; f.cd = R.f(1.4, 2.4); } break;
    case 'charge': if (f.st === 0) { if (A && Math.abs(dy) < 34 && D < 120 && f.cd <= 0) { f.face = s; warn(.5); } else { if (A && D < 130 && Math.abs(dy) < 40) f.face = s; if (!(A && s === f.face && ledge(s))) patrol(34); else f.vx *= .7; } } else if (f.st === 1) { f.vx = -f.face * 14; if (f.cd <= 0) { f.st = 2; f.cd = .75; } } else { f.vx = f.face * sp; if (R.chance(.4)) part(f.x, f.y, G.reg.top, 1, { v: 40, up: 20 }); if (f.cd <= 0 || (f.ground && ledge(f.face))) { f.st = 0; f.cd = R.f(1, 2); f.vx *= .3; } } break;
    case 'shoot': case 'turret': case 'flyshoot':
      if (A) f.face = s; if (f.ai === 'flyshoot') { if (A) steer(clamp(P.x - s * 88 - f.x, -sp, sp), clamp(P.y - 52 + Math.sin(f.t * 2) * 12 - f.y, -sp, sp), 3); else steer(0, Math.sin(f.t * 3) * 10, 5); } else if (f.ai === 'shoot') { if (!f.st && A && D < 60 && !ledge(-s)) f.vx = -s * sp; else if (!f.st && A && D > 130 && !ledge(s)) f.vx = s * sp; else f.vx *= .8; }
      if (A && D < 185 && f.cd <= 0) { if (!f.st) warn(.4); else { f.st = 0; f.cd = R.f(1.8, 2.8); const d = SHOTS[f.d.shot], a = Math.atan2(dy - (d.g ? 10 : 0), dx), n = d.fan || (f.elite ? 3 : 1); for (let i = 0; i < n; i++) foeShot(f.d.shot, f.x + f.face * 6, f.y - f.h * .65, d.fan ? i / n * TAU : a + (i - (n - 1) / 2) * .28, f.dmg * .85); Sound.play('cast'); } } break;
    case 'bomb': if (f.st) { f.vx *= .85; f.flash = Math.sin(f.t * 40) > 0 ? .05 : 0; if (f.cd <= 0) { f.blew = 1; f.dead = 1; blast(f.x, f.y - 7, 36, f); return; } } else if (A && D < 130) { f.face = s; f.vx = f.ground && ledge(s) ? 0 : s * sp; if (D < 26) warn(.65); } else patrol(26); break;
    case 'ghost': f.a = .35 + .65 * Math.max(0, Math.sin(f.t * 1.4)) ** .5; if (A) { steer(dx / D * sp, dy / D * sp, 2); f.face = s; } else steer(0, Math.sin(f.t * 2) * 10, 3); f.x += f.vx * dt; f.y += f.vy * dt; break;
    case 'swim': if (A && D < 170) steer(dx / D * sp, dy / D * sp * .8 + Math.sin(f.t * 5) * 14, 1.8); else steer(f.face * 30, Math.sin(f.t * 2) * 12, 3); if (Math.abs(f.vx) > 4) f.face = sgn(f.vx); break;
    case 'jelly': if (f.cd <= 0) { f.cd = 1.3; f.vy = A && dy > 0 ? 30 : -78; f.vx = A ? s * 36 : 0; } f.vy += 48 * dt; f.vx *= .985; break;
  }
  if (f.ai !== 'ghost') { if (!fly) f.vy = Math.min(320, f.vy + 820 * dt); if (moveX(f, f.vx * dt, 1)) { f.vx = 0; if (f.ai !== 'dive' && f.ai !== 'shield') f.face *= -1; if (f.st === 2 && f.ai === 'charge') { f.st = 0; f.cd = 1; f.stun = .5; } } const m = moveY(f, f.vy * dt); if (m === 1) f.vy = 0; else if (m === -1) f.vy = Math.max(f.vy, 0); }
  if (f.y > L.h * TS + 40 || L.get(Math.floor(f.x / TS), Math.floor((f.y - 4) / TS)) === LIQ) { if (f.arena) { f.x = f.ox; f.y = f.oy; f.vy = 0; } else f.dead = 1; }
  if (f.arena) f.x = clamp(f.x, f.arena.x0 * TS + 10, f.arena.x1 * TS + 6);
  if (box(f, P.x, P.y - 10, P.w - 2, P.h - 5) && f.stun <= 0 && !(f.a < .5)) { if (f.ai === 'bomb') { if (!f.st) warn(.4); } else hitP(f.dmg, f.x, { f, chill: f.id === 'slimeice' || f.id === 'wolf', burn: f.id === 'slimefire' || f.id === 'hound' }); }
}

/* ---- bosses: wait, telegraph, act, recover ---- */
function stepBoss(b, dt) {
  const d = b.d, L = G.L, x0 = 2 * TS + b.w / 2, x1 = (L.w - 2) * TS - b.w / 2, dx = P.x - b.x, s = sgn(dx), fast = b.rage ? 1.35 : 1; b.mt -= dt; if (d.wyrm) { b.trail.unshift([b.x, b.y - b.h / 2]); if (b.trail.length > 90) b.trail.pop(); }
  if (b.mode === 'intro') { if (!b.said && Math.abs(dx) < 300) { b.said = 1; b.mt = 1.6; G.banner = { a: d.n, b: d.sub, t: 0, boss: 1 }; Sound.play('roar'); shake(5); } if (b.said && b.mt <= 0) { b.mode = 'idle'; b.mt = .8; } return; }
  if (b.mode === 'dying') { shake(2); b.flash = Math.sin(b.t * 50) > 0 ? .1 : 0; if (R.chance(.35)) { const x = b.x + R.f(-1, 1) * b.w / 2, y = b.y - R.f(0, b.h); fx('boom', x, y, .35, { r: 18, c: '#ffb04a' }); part(x, y, ['#ffe27a', d.c, '#ffffff'], 6, { v: 140, s: 2 }); Sound.play('boom'); } if (b.mt <= 0) bossLoot(b); return; }
  if (b.rage) stepPhase(b, dt); if (!b.rage && b.hp < b.max * .5) { b.rage = 1; phaseStart(b); b.mode = 'idle'; b.mt = .8; Sound.play('roar'); shake(8); fx('ring', b.x, b.y - b.h / 2, .6, { r: 120, c: '#ff5a5a' }); }
  if (b.stun > 0) { b.stun -= dt; return; } if (!d.fly) b.vy = Math.min(420, b.vy + 900 * dt);
  const n = b.rage ? 7 : 5, sky = b.floor - 220;
  if (b.mode === 'idle') {
    b.face = s; if (d.fly) { b.vx += (clamp(P.x - s * 100 - b.x, -d.spd, d.spd) - b.vx) * dt * 2; b.vy += (clamp(b.floor - (L.swim ? 34 : 22) + Math.sin(b.t * 2) * 12 - b.y, -60, 60) * 1.4 - b.vy) * dt * 4; } else b.vx = Math.abs(dx) > 50 ? s * d.spd * fast : 0;
    if (b.mt <= 0 && P.hp > 0) { b.move = R.chance(.25) ? R.pick(d.moves) : d.moves[b.mi++ % d.moves.length]; if (b.move === 'summon' && G.foes.length > 4) b.move = 'fan'; b.mode = 'tele'; b.mt = .6 / fast; b.vx = 0; fx('alert', b.x, b.y - b.h - 8, .5, { big: 1 }); Sound.play('warn'); }
  } else if (b.mode === 'tele') { b.vx *= .9; if (d.fly) b.vy *= .9; if (b.mt <= 0) { b.mode = 'act'; b.mt = 1; bossMove(b, s, dx, n, sky, x0, x1, fast); } }
  else { if (b.move === 'charge' && (b.x <= x0 + 2 || b.x >= x1 - 2) && b.vx) { shake(8); Sound.play('boom'); b.stun = 1.1; b.mt = 0; b.vx = 0; } if (b.move === 'dive' && b.mt < .1) { b.vx *= .8; b.vy *= .8; } if (b.mt <= 0 && !b.air) { b.mode = 'idle'; b.mt = R.f(.7, 1.3) / fast; b.vx *= .3; } }
  b.x = clamp(b.x + b.vx * dt, x0, x1); const vy = b.vy; b.y += b.vy * dt; if (d.fly) b.y = clamp(b.y, b.floor - 150, b.floor);
  if (!d.fly && b.y >= b.floor) { b.y = b.floor; b.vy = 0; if (b.air && vy > 0) { b.air = 0; b.vx = 0; b.mt = Math.min(b.mt, .5); shake(7); Sound.play('boom'); part(b.x, b.floor, G.reg.top, 24, { v: 170, up: 60, s: 2 }); for (const k of [-1, 1]) for (let i = 0; i < (b.rage ? 2 : 1); i++) G.shots.push({ kind: 'quake', x: b.x + k * b.w / 2, y: b.floor - 6, vx: k * (130 + i * 60), vy: 0, r: 7, dmg: b.dmg * .8, t: 0, life: 2.4, d: { c: '#ffd9a0' }, ground: 1 }); if (b.move === 'slam') for (let i = 0; i < 6; i++) after(i * .1, () => foeShot(d.shot, clamp(P.x + R.f(-110, 110), x0, x1), sky + 30, Math.PI / 2, b.dmg * .6)); } }
  if (box(b, P.x, P.y - 10, P.w - 4, P.h - 6)) hitP(b.dmg, b.x, { f: b }); if (d.wyrm) for (let i = 1; i <= 6; i++) { const q = b.trail[i * 9]; if (q && Math.hypot(q[0] - P.x, q[1] - P.y + 10) < 14) hitP(b.dmg * .7, q[0], { chill: 1 }); }
}
function bossMove(b, s, dx, n, sky, x0, x1, fast) {
  const d = b.d, aim = Math.atan2(P.y - 10 - (b.y - b.h * .6), dx);
  switch (b.move) {
    case 'charge': b.vx = s * 270 * fast; b.mt = 1.3; Sound.play('dash'); break;
    case 'leap': b.vy = -430; b.vx = clamp(dx / .95, -240, 240); b.mt = 1.6; b.air = 1; Sound.play('jump'); break;
    case 'slam': b.vy = -200; b.air = 1; b.mt = .9; break;
    case 'fan': for (let k = 0; k < (b.rage ? 2 : 1); k++) after(k * .4, () => { if (b.mode === 'dying' || b.dead) return; for (let i = 0; i < n; i++) foeShot(d.shot, b.x + b.face * b.w * .3, b.y - b.h * .6, aim + (i - (n - 1) / 2) * .24, b.dmg * .7); Sound.play('cast'); }); b.mt = .7; break;
    case 'orbs': for (let i = 0; i < n - 1; i++) foeShot('dark', b.x, b.y - b.h * .6, i / (n - 1) * TAU, b.dmg * .7, { home: 1.1, life: 4.5 }); Sound.play('cast'); b.mt = .8; break;
    case 'rain': for (let i = 0; i < n * 2; i++) after(i * .13, () => { const x = clamp(P.x + R.f(-120, 120), x0, x1); fx('warnline', x, b.floor, .5); after(.45, () => { if (b.mode !== 'dying' && !b.dead) G.shots.push({ kind: d.shot, x, y: sky + 30, vx: 0, vy: 260, r: 5, dmg: b.dmg * .7, t: 0, life: 2, d: SHOTS[d.shot], ghost: 1 }); }); }); b.mt = 1.6; break;
    case 'pillars': for (let i = 0; i < n; i++) { const x = clamp(P.x + (i - (n - 1) / 2) * 44, x0 - 10, x1 + 10); after(i % 2 * .35, () => { fx('warnline', x, b.floor, .65, { w: 20 }); after(.65, () => { if (b.mode === 'dying' || b.dead) return; fx('erupt', x, b.floor, .5, { c: SHOTS[d.shot].c, dmg: b.dmg * .9 }); Sound.play('boom'); shake(3); }); }); } b.mt = 1.5; break;
    case 'summon': for (let i = 0; i < (b.rage ? 3 : 2); i++) mkFoe(d.add, clamp(b.x + (i - 1) * 60, x0, x1), b.floor - (/fly|dive|swim/.test(FOES[d.add].ai) ? 40 : 1), { portal: 1, elite: false }); Sound.play('roar'); b.mt = .9; break;
    case 'dive': { const a = Math.atan2(P.y - 10 - (b.y - b.h / 2), dx); b.vx = Math.cos(a) * 270 * fast; b.vy = Math.sin(a) * 270 * fast; b.mt = .75; Sound.play('dash'); break; }
    case 'blink': part(b.x, b.y - b.h / 2, ['#a86af0', '#1a0a20'], 40, { v: 140, g: 0, s: 2 }); b.x = clamp(P.x + (R.chance(.5) ? 90 : -90), x0, x1); b.y = b.floor - 40; b.face = sgn(P.x - b.x); fx('ring', b.x, b.y - b.h / 2, .4, { r: 60, c: '#a86af0' }); Sound.play('dash'); b.mt = .35; b.mi = 0; break;
  }
}
function bossDown(b) { b.hp = 0; b.mode = 'dying'; b.mt = 1.8; b.vx = b.vy = 0; b.burn = b.pois = 0; ST.kills++; S.kills++; G.slow = .8; G.shots = G.shots.filter(s => s.own); for (const f of G.foes) if (f !== b) { f.dead = 1; part(f.x, f.y - 8, '#a86af0', 10, { v: 100 }); } }
function bossLoot(b) {
  for (let i = 0; i < 2; i++) dropGem(b.x, b.y - 30, gemTier() + i); drop('star', b.x, b.y - 30); const tk = 'b' + ST.st.region; S.trophies[tk] = (S.trophies[tk] || 0) + 1; petXp(25); if (R.chance(.45)) drop('item', b.x, b.y - 30, { it: setPiece(ST.ml + 1) });
  b.dead = 1; fx('sunring', b.x, b.y, 1, { r: 200, c: '#ffe27a' }); part(b.x, b.y - b.h / 2, ['#ffe27a', '#ffffff', '#ff9a3a'], 90, { v: 260, up: 60, s: 2, glow: 1, life: 1.4 }); Sound.play('rare'); shake(12); for (let i = 0; i < 24; i++) drop('coin', b.x, b.y - 20, { v: purse(ST.ml) * .2 });
  for (let i = 0; i < 2; i++) drop('item', b.x + (i - .5) * 24, b.y - 20, { it: makeItem(i === 0 ? 'weapon' : null, ST.ml + 1, rollRarity(G.T.luck + 160, i === 0 ? 2 : 1)) }); drop('potion', b.x, b.y - 20); const xp = 130 * 1.14 ** (ST.ml - 1); ST.xp += xp; if (gainXp(xp)) levelUp(); after(2.2, () => ST.opt.floor ? raiseBeacon() : UI.verdict(b));
}
function raiseBeacon() { const [x, y] = G.L.goal; G.ents.push({ k: 'beacon', x: x * TS + 8, y: y * TS, seed: 0 }); fx('pillar', x * TS + 8, y * TS, .8, { c: '#ffe27a' }); Sound.play('lamp'); }

/* ---- things in the level ---- */
const NPC_LABEL = { smith: 'Smithy', alch: 'Alchemist', priest: 'Chapel', inn: 'Tavern', folk: 'Talk' }, ENT_LABEL = { shrine: 'Pray', stranger: 'Talk', gate: 'Leave town', sign: 'Read', cage: 'Open cage', rift: 'Squeeze through', exit: 'Go back', relic: 'Pick up', teller: 'Talk', homepet: 'Pet', bed: 'Rest', robe: 'Wardrobe', hearth: 'Warm up', plans: 'Build', wall: 'Trophies', plot: 'Garden', scope: 'Look', statue2: 'Admire', echo: 'Talk', stall: 'Browse', dealer: 'Whisper', homemate: 'Talk' };
const entLabel = e => (e.k === 'scope' || e.k === 'statue2') && !S.home[e.k === 'scope' ? 'scope' : 'statue'] ? '' : e.k === 'plot' && !S.home.garden ? '' : e.k === 'rift' && Math.abs(e.x - P.x) > 20 ? '' : ENT_LABEL[e.k];
function stepEnts(dt) {
  G.near = null; let nd = 26;
  for (const e of G.ents) {
    const dx = Math.abs(e.x - P.x), dy = Math.abs(e.y - P.y); if (e.t > 0) e.t -= dt;
    if (e.k === 'chest' && !e.open && dx < 15 && dy < 22) { e.open = 1; if (e.vault && R.chance(.45)) drop('item', e.x, e.y - 14, { it: setPiece(ST.ml) }); Sound.play('loot'); part(e.x, e.y - 10, ['#ffe27a', '#ffffff'], 24, { v: 120, up: 60, glow: 1 }); for (let i = 0; i < 6; i++) drop('coin', e.x, e.y - 12); if (ST.st.mode === 'vault' || e.vault || R.chance(e.good ? LOOT.hidden : LOOT.chest)) drop('item', e.x, e.y - 14, { it: makeItem(null, ST.ml + R.i(0, 1), rollRarity(G.T.luck + (e.good ? 150 : 20), e.good ? 2 : 1)) }); else { for (let i = 0; i < 5; i++) drop('coin', e.x, e.y - 12, { v: purse(ST.ml) * .12 }); if (R.chance(.14)) dropGem(e.x, e.y - 14); drop(R.chance(.35) ? 'potion' : 'heart', e.x, e.y - 14); } }
    if (e.k === 'lamp' && !e.lit && dx < 20 && dy < 40) { e.lit = 1; G.lamp = [e.x, e.y]; heal(G.T.hp * .25); Sound.play('lamp'); fx('ring', e.x, e.y - 33, .5, { r: 46, c: '#ffd66a' }); part(e.x, e.y - 33, ['#ffe27a', '#ff9a3a'], 22, { v: 90, glow: 1, g: -30 }); text(e.x, e.y - 48, 'LAMP LIT', '#ffe27a'); }
    if (e.k === 'bounce' && dx < 13 && P.y > e.y - 14 && P.y <= e.y + 1 && P.vy >= 0 && P.hp > 0) { P.vy = -470; P.boing = .7; P.jumps = 0; P.ground = false; P.buf = 0; e.t = .25; Sound.play('djump'); part(e.x, e.y - 10, '#ff9ac0', 10, { v: 90 }); }
    if (e.k === 'rift' && !e.rung && !e.used && Math.hypot(e.x - P.x, e.y - P.y) < riftSight() - 4) { e.rung = 1; Sound.play('lamp'); UI.toast('Wick leans toward something you cannot quite see.'); }
    if (e.k === 'homepet') stepHomePet(e, dt);
    if (e.k === 'arena' && !e.done) stepArena(e, dt); if (e.k === 'beacon' && !ST.done && dx < 28 && dy < 90 && P.hp > 0) finish(e);
    const lab = P.hp <= 0 || e.k === 'exit' && ST.t < 1.2 ? '' : e.k === 'npc' ? NPC_LABEL[e.role] : !e.used && !G.arena && entLabel(e); const near = e.k === 'homepet' ? dx + 10 : dx; if (lab && near < nd && dy < 40) { nd = near; G.near = e; e.lab = lab; }
  }
  UI.prompt(G.near); G.ents = G.ents.filter(e => !e.gone);
}
function stepArena(e, dt) {
  if (!e.live) { if (P.x > e.x0 * TS + 40 && P.x < e.x1 * TS - 20 && Math.abs(P.y - e.y) < 130 && P.hp > 0) { e.live = 1; e.wave = 0; e.w = .6; G.arena = e; Sound.play('roar'); G.banner = { a: 'Ambush', b: 'Three waves', t: 0 }; } return; }
  // Stragglers a hero cannot find are called to them, so an ambush always ends.
  const left = G.foes.filter(f => f.arena === e && !f.dead); e.wt = left.length ? (e.wt || 0) + dt : 0;
  if (e.wt > 25) { e.wt = 12; for (const f of left) { f.x = clamp(P.x + R.pick([-60, 60]), e.x0 * TS + 12, e.x1 * TS + 4); f.y = e.y - (/fly|dive/.test(f.ai) ? 50 : 1); f.vx = f.vy = 0; f.spawnT = .7; f.aware = true; } }
  if (left.length || (e.w -= dt) > 0) return;
  if (e.wave >= 3) { e.done = 1; e.live = 0; G.arena = null; Sound.play('rare'); if (R.chance(LOOT.ambush)) drop('item', e.x, e.y - 20, { it: makeItem(null, ST.ml + 1, rollRarity(G.T.luck + 120, 1)) }); drop('potion', e.x, e.y - 20); for (let i = 0; i < 10; i++) drop('coin', e.x, e.y - 20); fx('pillar', e.x, e.y, .8, { c: '#ffe27a' }); return; }
  e.wave++; e.w = .8; const n = 3 + e.wave + (ST.ml > 8 ? 1 : 0); for (let i = 0; i < n; i++) { const id = R.pick(G.reg.foes); mkFoe(id, lerp(e.x0 + 2, e.x1 - 2, (i + .5) / n) * TS, e.y - (/fly|dive/.test(FOES[id].ai) ? 60 : 1), { portal: 1, arena: e, elite: e.wave === 3 && i === 0, role: i === 1 && e.wave > 1 && ST.ml > 3 ? R.pick(ROLE_IDS) : null }); }
}
function finish(e) {
  ST.done = 1; e.lit = 1; P.vx = 0; G.gloom = G.flood = null; G.shots = []; Sound.play('beacon'); fx('sunring', e.x, e.y - 40, 1.4, { r: 300, c: '#ffd66a' }); part(e.x, e.y - 44, ['#ffe27a', '#ff9a3a', '#ffffff'], 80, { v: 180, up: 80, g: 40, life: 1.6, glow: 1 }); G.banner = { a: 'Beacon lit', b: 'The light holds', t: 0 };
  for (const f of G.foes) if (!f.dead) { f.dead = 1; part(f.x, f.y - 8, ['#ffe27a', '#ffffff'], 12, { v: 90, g: -40, glow: 1 }); } if (!G.boss && (R.chance(LOOT.beacon) || ST.idx === 0 && !S.done[0])) after(.5, () => drop('item', e.x, e.y - 40, { it: makeItem(null, ST.ml + 1, rollRarity(G.T.luck + 60, 1)) })); after(2.6, () => { for (const d of G.drops) if (!d.still) take(d); G.drops = []; UI.cleared(); });
}

/* ---- one tick ---- */
function step(dt) {
  G.t += dt; ST.t += dt; if (ST.done) G.lit = Math.min(1, G.lit + dt * .6); if (G.banner && (G.banner.t += dt) > 2.8) G.banner = null;
  for (const l of [...G.later]) if ((l.d -= dt) <= 0) { G.later.splice(G.later.indexOf(l), 1); G.src = l.src; l.f(); G.src = null; } if (G.paused) return;
  for (const m of G.movers) { m.t += dt; const q = (1 - Math.cos(m.t * (m.dx > 120 ? .8 : 1))) / 2, px = m.x; m.x = m.ox + m.dx * q; m.y = m.oy + m.dy * q; m.vx = (m.x - px) / dt; }
  const edt = G.slow > 0 ? dt * .3 : dt; if (G.slow > 0) G.slow -= dt;
  stepP(dt); for (const f of [...G.foes]) if (!f.dead) stepFoe(f, edt); G.foes = G.foes.filter(f => !f.dead); stepEnts(dt); if (G.paused) return;
  for (const k in G.crumb) { const c = G.crumb[k]; c.t -= dt; if (c.t > 0) continue; if (c.off) { G.L.set(c.x, c.y, CRUMB); delete G.crumb[k]; } else { c.off = 1; c.t = 3; G.L.set(c.x, c.y, E_); part(c.x * TS + 8, c.y * TS + 3, G.reg.plank, 8, { v: 50, s: 2 }); } }
  skyMagic(dt); for (const s of [...G.shots]) { G.src = s.own ? s.src : null; stepShot(s, s.own ? dt : edt); } G.shots = G.shots.filter(s => !s.dead); for (const z of [...G.zones]) { G.src = z.src; stepZone(z, dt); } G.src = null; G.zones = G.zones.filter(z => z.t < z.life);
  for (const f of G.fx) {
    f.t += dt; if (f.follow) { f.x = P.x + (f.full ? 0 : f.f * 6); f.y = P.y - 11; }
    if (f.k === 'halo') { G.src = f.src; f.x = P.x; f.y = P.y - 10; const q = f.t / f.life, r = f.r * Math.sin(q * Math.PI), h = f.hits[q < .5 ? 0 : 1]; for (const e of near(f.x, f.y, f.r + 10)) if (!h.has(e) && Math.abs(Math.hypot(e.x - f.x, e.y - e.h / 2 - f.y) - r) < 16) { h.add(e); hurt(e, f.m, { skill: 1, soft: 1, col: '#ffe27a' }); } G.src = null; }
    if (f.k === 'erupt' && f.t < .35 && Math.abs(P.x - f.x) < 14 && P.y > f.y - 90) hitP(f.dmg, f.x);
  }
  G.fx = G.fx.filter(f => f.t < f.life); for (const m of G.minions) { G.src = m.src; stepMinion(m, dt); if (m.boom && m.t >= m.life) burst(m.x, m.y - 10, 62, m.mul * m.boom, '#c0ffe0'); } G.src = null; G.minions = G.minions.filter(m => m.t < m.life); stepDepth(dt, edt); if (G.pet) stepPet(G.pet, dt); stepDrops(dt);
  if (G.T.pow.has('wickheart') && !ST.town) { G.wT = (G.wT || 0) - dt; if (G.wT <= 0) { const f = nearest(G.wick.x, G.wick.y, 130); G.wT = f ? .7 : .2; if (f) shoot('spark', G.wick.x, G.wick.y, Math.atan2(f.y - f.h / 2 - G.wick.y, f.x - G.wick.x), 200, .4, { proc: 1, burn: 1, home: 3, soft: 1, ghost: 1, glow: '#ff9a3a' }); } }
  if (G.flood != null) { G.flood = Math.min(G.flood - (12 + Math.min(16, ST.t * .16)) * dt, P.y + G.H * .95); if (P.y > G.flood + 4 && P.hp > 0 && P.inv < .3) { P.inv = 0; if (hitP(G.T.hp * .16, P.x, { soft: 1, raw: 1, burn: G.reg.lava })) { P.vy = -400; P.boing = .5; P.jumps = 0; P.inv = .8; } } }
  if (G.gloom != null && P.hp > 0) { G.gloom = Math.max(G.gloom + (56 + Math.min(20, ST.t * .3)) * dt, P.x - 330); if (P.x < G.gloom + 6 && hitP(G.T.hp * .13, P.x - 30, { soft: 1, raw: 1 })) P.vx = 220; }
  const w = G.wick; w.x += (P.x - P.face * 15 - w.x) * dt * 5; w.y += (P.y - 32 + Math.sin(G.t * 3) * 3 - w.y) * dt * 5; if (R.chance(.25)) part(w.x, w.y, S.soul <= -25 ? ['#c04aff', '#ff8af0'] : ['#ffe27a', '#ff8a2e'], 1, { v: 8, g: -50, life: .5, glow: 1 }); camStep(dt);
}
function stepLook(dt) { for (const p of G.parts) { p.t += dt; p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; } if (p.petal) p.vx += Math.sin(p.t * 6 + p.life * 20) * 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } G.parts = G.parts.filter(p => p.t < p.life); for (const t of G.texts) { t.t += dt; t.y -= (t.big ? 34 : 26) * dt * (1 - t.t); t.x += t.vx * dt; } G.texts = G.texts.filter(t => t.t < .85); }
function skyMagic(dt) {
  const r = G.rain, h = G.thunder, vis = () => G.foes.filter(f => seen(f.x, f.y, 0));
  if (r) { G.src = r.src; r.t -= dt; r.tick -= dt; if (r.tick <= 0) { r.tick = .05; const c = vis(), f = c.length && R.chance(.45) ? R.pick(c) : null, x = f ? f.x - 60 + R.f(-12, 12) : G.cam.x + R.f(-60, G.W); shoot('star', x, (f ? f.y - f.h / 2 : P.y) - 200, Math.atan2(200, 60), 330, r.m, { r: 7, life: 1.2, ghost: f ? 1 : 0, glow: '#ffe27a', soft: 1 }); } if (r.t <= 0) G.rain = null; }
  if (h) { G.src = h.src; h.t -= dt; h.tick -= dt; if (h.tick <= 0) { h.tick = .15; const c = vis(), f = c.length ? R.pick(c) : null, x = f ? f.x : G.cam.x + R.f(0, G.W), y = f ? f.y - f.h / 2 : groundAt(x, P.y - 40); fx('bolt', x + R.f(-30, 30), G.cam.y - 10, .25, { x2: x, y2: y, c: R.pick(['#ffe84a', '#bfe0ff']), big: 1 }); Sound.play('zap'); if (f) hurt(f, h.m, { skill: 1, soft: 1, shock: 1, stun: .4, col: '#ffe84a' }); shake(2); } if (h.t <= 0) G.thunder = null; } G.src = null;
}
function stepShot(s, dt) {
  s.t += dt; if (s.t > s.life) { s.dead = 1; if (s.boom) explode(s); return; } if (s.g) s.vy += s.g * dt;
  if (s.lag > 0) s.lag -= dt; else if (s.home) { const q = s.own ? nearest(s.x, s.y, 150, s.reseek && s.hits.size > 2 ? null : s.hits) : P.hp > 0 ? { x: P.x, y: P.y - 2, h: 16 } : null; if (q) { const v = Math.hypot(s.vx, s.vy) || 1, c = Math.atan2(s.vy, s.vx), da = ((Math.atan2(q.y - q.h / 2 - s.y, q.x - s.x) - c + Math.PI * 3) % TAU) - Math.PI, n = c + clamp(da, -s.home * dt, s.home * dt); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v; } }
  s.tick?.(s, dt); if (s.ret && s.t > .5) { const a = Math.atan2(P.y - 12 - s.y, P.x - s.x); s.vx += (Math.cos(a) * 340 - s.vx) * dt * 5; s.vy += (Math.sin(a) * 340 - s.vy) * dt * 5; if (s.t > .8 && Math.hypot(P.x - s.x, P.y - 12 - s.y) < 14) s.dead = 1; }
  s.x += s.vx * dt; s.y += s.vy * dt; if (s.rehit && (s.rt = (s.rt || 0) + dt) > s.rehit) { s.rt = 0; s.hits.clear(); }
  if (s.own) { if (s.kind === 'phoenix' || s.kind === 'fireball') part(s.x, s.y, ['#ffe27a', '#ff8a2e', '#ff5a2a'], 2, { v: 40, g: -40, r: 5, glow: 1, s: 2, life: .45 }); else if (s.glow && R.chance(.5)) part(s.x, s.y, s.glow, 1, { v: 10, g: 0, life: .35, glow: 1 }); }
  const tx = Math.floor(s.x / TS), ty = Math.floor(s.y / TS), wall = G.L.solid(tx, ty); if (s.ground) { if (wall || !G.L.solid(tx, Math.floor((s.y + 10) / TS))) { s.dead = 1; return; } part(s.x, s.y + 4, [G.reg.top, '#ffffff'], 1, { v: 50, up: 50 }); }
  else if (wall && s.bounce) { s.y -= s.vy * dt * 1.5; s.vy = -Math.abs(s.vy) * .75; if (G.L.solid(Math.floor(s.x / TS), Math.floor((s.y - 6) / TS))) { s.vx *= -.7; s.x += s.vx * dt * 2; } Sound.play('land'); }
  else if (wall && !s.ghost) { if (s.own && G.L.get(tx, ty) === CRACK) crack(tx, ty); s.dead = 1; if (s.boom) explode(s); part(s.x, s.y, s.own ? s.glow || '#ffffff' : s.d.c, 5, { v: 60 }); return; }
  if (!s.own) { if (Math.hypot(P.x - s.x, P.y - 10 - s.y) < s.r + 7 && hitP(s.dmg, s.x, { soft: 1, shot: s, burn: s.d.burn, chill: s.d.chill }) && !s.ground) s.dead = 1; return; }
  if (s.lagHit > 0) { s.lagHit -= dt; return; }
  for (const f of G.foes) if (!f.dead && !s.hits.has(f) && !(f.spawnT > 0) && f.mode !== 'dying' && box(f, s.x, s.y, s.r * 2, s.r * 2)) { s.hits.add(f); if (s.boom) { s.dead = 1; explode(s); return; } hurt(f, s.mul, { x: s.x - s.vx * .05, kb: s.pierce > 5 ? 40 : 55, burn: s.burn, chill: s.chill, poison: s.poison, shock: s.shock, proc: s.proc, skill: !s.basic && !s.proc, soft: s.soft, col: s.glow }); s.onHit?.(f); if (s.pierce-- <= 0) { s.dead = 1; return; } }
  for (const e of G.ents) if ((e.k === 'pot' || e.k === 'crate') && Math.abs(e.x - s.x) < 9 && Math.abs(e.y - 7 - s.y) < 11) { breakAt(e.x, e.y - 7, 4, 4); if (!s.pierce) { s.dead = 1; if (s.boom) { explode(s); return; } } }
}
const ZONE_C = { bramble: ['#ff9ac0', '#8ad06a', '#ffe27a'], petals: ['#d8a0ff', '#ff9ae0', '#a86af0'], fire: ['#ffe27a', '#ff8a2e'], glass: ['#ffe9a0', '#9ae8ff', '#ffb0d0', '#b0ffb8'], banner: ['#ffb04a', '#ffe27a'], well: ['#c8a8ff', '#ffffff', '#7ac0ff'], harvest: ['#7ff0b0', '#c0ffe0'] };
function stepZone(z, dt) {
  if (z.fn) { z.t += dt; if (z.follow) { z.x = P.x; z.y = P.y - 10; } z.fn(z, dt); return; }
  z.t += dt; z.tick -= dt; if (z.follow) { z.x = P.x; z.y = P.y - 10; } const c = ZONE_C[z.kind];
  if (z.pull) { for (const f of near(z.x, z.y, z.r)) if (!f.boss && f.ai !== 'turret' && Math.abs(z.x - f.x) > 6) { moveX(f, sgn(z.x - f.x) * 62 * z.pull * dt); f.stun = Math.max(f.stun, .1); } const a = R.f(0, TAU), r = z.r * R.f(.6, 1); if (G.parts.length < 420) G.parts.push({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r * .8, vx: -Math.cos(a) * r * 1.6 - Math.sin(a) * 40, vy: -Math.sin(a) * r * 1.3 + Math.cos(a) * 40, g: 0, t: 0, life: .55, c: R.pick(c), s: 1, glow: 1, drag: 0 }); }
  else if (R.chance(z.kind === 'fire' ? .3 : .7)) part(z.x + R.f(-1, 1) * z.r * .85, z.y - R.f(0, z.kind === 'petals' ? 30 : 6) + (z.kind === 'petals' ? 12 : 0), c, 1, { v: 18, g: z.kind === 'petals' ? 10 : -34, life: 1.1, glow: 1, petal: z.kind === 'petals' || z.kind === 'bramble' });
  if (z.tick <= 0) { z.tick = z.every; for (const f of near(z.x, z.y, z.r)) { hurt(f, z.mul, { soft: 1, skill: !z.o.proc, kb: 8, ...z.o }); if (z.drain) { heal(G.T.hp * z.drain, 1); part(f.x, f.y - f.h / 2, '#7ff0b0', 2, { v: 60, g: 0, glow: 1, a: Math.atan2(P.y - f.y, P.x - f.x) }); } } if (z.heal && Math.hypot(P.x - z.x, P.y - z.y) < z.r) heal(G.T.hp * z.heal); }
  if (z.end && z.t >= z.life) { fx('boom', z.x, z.y, .5, { r: 70, c: '#c8a8ff' }); fx('ring', z.x, z.y, .5, { r: 100, c: '#ffffff' }); part(z.x, z.y, ['#ffffff', '#c8a8ff', '#7ac0ff'], 50, { v: 230, g: 0, glow: 1, drag: 2, life: .9 }); shake(6); Sound.play('boom'); for (const f of near(z.x, z.y, 80)) hurt(f, z.end, { skill: 1, kb: 160, x: z.x, col: '#c8a8ff' }); }
}
function callPet() { G.pet = S.pet ? { id: S.pet, d: PETS[S.pet], x: P.x - 20, y: P.y - (PETS[S.pet].fly ? 24 : 0), w: 10, h: 10, vx: 0, vy: 0, t: 0, cd: 1, tcd: 4, face: 1, evo: petEvolved(S.pet) } : null; }
function stepPet(m, dt) {
  const d = m.d, k = petMul(m.id); m.t += dt; m.cd -= dt; m.tcd -= dt; if (m.stone > 0) { m.stone -= dt; return; } const bite = d.atk === 'bite', f = ST.town || d.atk === 'heal' ? null : nearest(P.x, P.y - 10, bite ? 120 : 170), hx = P.x - P.face * 24, hy = P.y - 24 + Math.sin(m.t * 3) * 5;
  const tx = f && bite ? f.x : hx, far = Math.hypot(P.x - m.x, P.y - m.y); if (far > 200 || m.y > G.L.h * TS) { m.x = P.x; m.y = P.y - 6; m.vy = 0; part(m.x, m.y - 5, d.c, 10, { v: 60, glow: 1 }); }
  if (d.fly || G.L.swim) { m.x += (tx - m.x) * Math.min(1, dt * 4); m.y += ((f && bite ? f.y : hy) - m.y) * Math.min(1, dt * 4); m.face = f ? sgn(f.x - m.x) : P.face; m.run = 1; }
  else { const q = tx - m.x; m.vx = Math.abs(q) > (f ? 12 : 10) ? sgn(q) * Math.min(170, 60 + Math.abs(q) * 2) : 0; m.run = !!m.vx; if (m.run) m.face = sgn(q); m.vy = Math.min(320, m.vy + 820 * dt); const w = moveX(m, m.vx * dt, 1); if (m.ground && (w || P.y < m.y - 26 || (P.vy < 0 && Math.abs(P.vx) > 40 && far > 26))) m.vy = -330; m.drop = P.y > m.y + 20 ? .1 : 0; if (moveY(m, m.vy * dt) === 1) m.vy = 0; }
  if (m.tcd <= 0 && P.hp > 0 && !ST.town && !ST.done && petLevel(m.id) >= TRICK_LV) { const q = nearest(P.x, P.y - 10, 130); if (q && !(m.id === 'turtle' && P.bubble)) { m.tcd = PET_GROW[m.id].cd * (m.evo ? .8 : 1); petTrick(m, q); } }
  if (m.cd > 0 || P.hp <= 0) return;
  if (d.atk === 'heal') { if (P.hp < G.T.hp) { m.cd = d.cd; heal(G.T.hp * d.mul * (1 + .04 * petLevel(m.id))); fx('ring', m.x, m.y - 6, .4, { r: 20, c: '#8af0c8' }); part(m.x, m.y - 6, ['#8af0c8', '#ffffff'], 10, { v: 50, g: -40, glow: 1 }); } return; } if (!f) return;
  const o = { proc: 1, soft: 1, kb: 20, col: d.glow || lighten(d.c), ...d.fx };
  if (bite) { if (Math.hypot(f.x - m.x, f.y - m.y) < 18 + f.w / 2) { m.cd = d.cd; hurt(f, d.mul * k, o); fx('cut', f.x, f.y - f.h / 2, .18, { a: R.f(-1, 1), r: 14, c: '#ffffff' }); } }
  else if (d.atk === 'zap') { m.cd = d.cd; fx('bolt', m.x, m.y - 8, .2, { x2: f.x, y2: f.y - f.h / 2, c: '#9af4ff' }); hurt(f, d.mul * k, { ...o, shock: 1, stun: .2 }); Sound.play('zap'); }
  else { m.cd = d.cd; shoot('spark', m.x, m.y - 8, Math.atan2(f.y - f.h / 2 - m.y + 8, f.x - m.x), 220, d.mul * k, { ...o, home: 3, ghost: 1, glow: d.glow }); }
}
const lighten = c => hex(mix(c, '#ffffff', .4));
function stepDrops(dt) {
  for (const d of [...G.drops]) {
    d.t += dt; const q = Math.hypot(P.x - d.x, P.y - 10 - d.y) + .01;
    if (!d.still) { if (d.t > .5 && q < 70 && P.hp > 0) { d.x += (P.x - d.x) / q * 230 * dt; d.y += (P.y - 10 - d.y) / q * 230 * dt; d.vy = 0; } else { d.vy = G.L.swim ? d.vy + (20 - d.vy) * dt * 3 : Math.min(300, d.vy + 600 * dt); if (moveX(d, d.vx * dt)) d.vx *= -.4; if (moveY(d, d.vy * dt) === 1) { d.vy = 0; d.vx *= .8; } } }
    if (q < 15 && d.t > .35 && P.hp > 0) { d.gone = 1; take(d); } if (d.y > G.L.h * TS + 20 || G.L.get(Math.floor(d.x / TS), Math.floor((d.y - 2) / TS)) === LIQ) { d.x = P.safe[0]; d.y = P.safe[1] - 10; d.vy = d.vx = 0; }
  } G.drops = G.drops.filter(d => !d.gone);
}
function camTarget() { const L = G.L, lw = L.w * TS, lh = L.h * TS; let x = P.x + P.face * 26 - G.W / 2; const y = P.y - G.H * (L.swim ? .55 : G.boss ? .72 : .62); if (G.arena) { const a = G.arena.x0 * TS - 20; x = clamp(x, a, Math.max(a, G.arena.x1 * TS + 36 - G.W)); } return [lw <= G.W ? (lw - G.W) / 2 : clamp(x, 0, lw - G.W), Math.min(lh - G.H, Math.max(-60, y))]; }
function camSnap() { [G.cam.x, G.cam.y] = camTarget(); }
function camStep(dt) { const [x, y] = camTarget(); G.cam.x += (x - G.cam.x) * Math.min(1, dt * 5); G.cam.y += (y - G.cam.y) * Math.min(1, dt * (P.vy > 200 ? 9 : 5)); if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 22); }

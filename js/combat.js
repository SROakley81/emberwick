// Shared game state, damage, loot drops and all thirty spells.
const G = { on: false, paused: true, t: 0, W: 320, H: 184, cam: { x: 0, y: 0 }, foes: [], shots: [], parts: [], texts: [], drops: [], zones: [], fx: [], ents: [], later: [], minions: [], movers: [], stop: 0, shake: 0, slow: 0 };
const IN = { left: 0, right: 0, up: 0, down: 0, jump: 0, atk: 0, dash: 0, s0: 0, s1: 0, s2: 0, pot: 0, hit: {} };   // held flags; hit = pressed this frame
let P = null, ST = null;   // the hero in the level, and the current stage run

/* ---- helpers ---- */
const seen = (x, y, m = 20) => x > G.cam.x - m && x < G.cam.x + G.W + m && y > G.cam.y - m && y < G.cam.y + G.H + m;
function part(x, y, c, n = 1, o = {}) {
  if (G.parts.length > 420) return;
  for (let i = 0; i < n; i++) {
    const a = o.a != null ? o.a + R.f(-.5, .5) : R.f(0, TAU), v = (o.v ?? 60) * R.f(.3, 1);
    G.parts.push({ x: x + R.f(-1, 1) * (o.r || 0), y: y + R.f(-1, 1) * (o.r || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 160, t: 0, life: (o.life ?? .5) * R.f(.6, 1.2), c: Array.isArray(c) ? R.pick(c) : c, s: o.s || 1, glow: o.glow, petal: o.petal, drag: o.drag || 0 });
  }
}
const text = (x, y, s, c, big) => G.texts.push({ x, y, s, c, t: 0, big, vx: R.f(-14, 14) });
const fx = (k, x, y, life, o) => { const f = { k, x, y, t: 0, life, ...o }; G.fx.push(f); return f; };
const after = (d, f) => G.later.push({ d, f, src: G.src });   // G.src is the spell being cast, so its shape follows whatever it sets in motion
const shake = n => { G.shake = Math.max(G.shake, n); };
const box = (a, x, y, w, h) => Math.abs(a.x - x) < (a.w + w) / 2 && Math.abs(a.y - a.h / 2 - y) < (a.h + h) / 2;
const near = (x, y, r) => G.foes.filter(f => !f.dead && Math.hypot(f.x - x, f.y - f.h / 2 - y) < r + f.w / 2);
const nearest = (x, y, r, skip) => { let b = null, d = r; for (const f of G.foes) { if (f.dead || (skip && skip.has(f)) || f.spawnT > 0 || f.mode === 'dying') continue; const q = Math.hypot(f.x - x, f.y - f.h / 2 - y); if (q < d) { d = q; b = f; } } return b; };
const groundAt = (x, y) => { const ty = Math.floor(y / TS), tx = Math.floor(x / TS); for (let i = 0; i < 14; i++) { const v = G.L.get(tx, ty + i); if (v === SOLID || v === PLAT || v === CRACK) return (ty + i) * TS; } return y + 40; };

/* ---- damage ---- */
function boonMul() { let m = ST.boon === 'korrum' ? 1.3 : 1; for (const z of G.zones) if (z.kind === 'banner' && Math.hypot(P.x - z.x, P.y - z.y) < z.r) m *= 1.2; return m; }
function hurt(f, mul, o = {}) {
  if (f.dead || f.spawnT > 0 || f.mode === 'intro' || f.mode === 'dying') return 0;
  const T = G.T, own = S.tal.own; let d = T.atk * mul * R.f(.9, 1.1); if (!o.dot) d *= boonMul() * pathMul(f, o); const A = !o.dot && (!o.proc || o.mn) ? G.src?.A : null, els = o.dot ? [] : elsOf(f, o, A); d *= foeGuard(f, o, els);
  let crit = !o.dot && (o.crit || edgeCrit(o) || R() < T.crit || (o.skill && T.pow.has('thirdeye'))); if (crit) d *= T.cdmg;
  if (T.pow.has('giant') && (f.boss || f.elite)) d *= 1.5;
  if (S.cls === 'ranger' && Math.abs(f.x - P.x) > 90) d *= 1 + own * .08;
  if (S.cls === 'rogue' && sgn(f.x - P.x) === f.face) d *= 1 + own * .12;
  if (S.cls === 'priest' && (f.boss || HOLY.has(f.id))) d *= 1 + own * .08;
  if (f.ai === 'shield' && !o.skill && !o.dot && f.stun <= 0 && sgn((o.x ?? P.x) - f.x) === f.face) { d *= .35; crit = false; part(f.x + f.face * 8, f.y - f.h / 2, '#ffffff', 4, { v: 90 }); }
  f.hp -= d; f.aware = 1;
  if (!o.dot) {
    f.flash = .09; text(f.x, f.y - f.h - 4, Math.max(1, Math.round(d)), crit ? '#ffe14a' : o.col || '#ffffff', crit || o.rx);
    part(f.x, f.y - f.h / 2, o.col ? [o.col, '#ffffff'] : ['#ffffff', '#ffd9a0'], crit ? 9 : 4, { v: 110, life: .3 }); Sound.play(crit ? 'crit' : 'hit');
    if (!o.soft) { G.stop = Math.max(G.stop, crit ? .055 : .025); if (crit) shake(2); }
    if (!f.boss) { const k = (o.kb ?? 70) / (f.mini ? 7 : f.elite ? 2 : 1); if (k) f.vx = sgn(f.x - (o.x ?? P.x)) * k; if (k > 60 && !f.mini && f.ai !== 'turret') f.vy = Math.min(f.vy, -70); }
    const stun = Math.max(o.stun || 0, A?.stun || 0); if (stun) f.stun = Math.max(f.stun, f.boss ? stun * .15 : f.mini ? stun * .3 : stun);
    const ice = o.freeze || (A?.el === 'freeze' ? 1.4 : 0); applyEls(f, els, o); if (ice) { f.chill = Math.max(f.chill, ice + 1); if (!f.boss && !f.mini) { f.stun = Math.max(f.stun, ice); f.ice = ice; } }
    if (A) { if (A.heal) heal(T.hp * A.heal * (S.sk[G.src.id] >= SHAPE_MASTER ? 1.25 : 1), 1); A.hit?.(f, d, o); } poiseHit(f, o.rx ? 4 : crit ? 2 : 1, o);
    if (T.leech) heal(Math.min(d, f.max) * T.leech * .5, 1); if (ST.boon === 'tithe') heal(T.hp * .004, 1);
    if (!o.proc) {
      if (S.path === 'tempest' && o.skill && R.chance(.25)) { const b = nearest(f.x, f.y - 8, 120, new Set([f])); if (b) { fx('bolt', f.x, f.y - f.h / 2, .2, { x2: b.x, y2: b.y - b.h / 2, c: '#b08aff' }); hurt(b, .6, { proc: 1, soft: 1, shock: 1, col: '#c8a8ff', kb: 0 }); } }
      if (T.pow.has('stormcall') || R() < T.shock) { const s = new Set([f]); let a = f; for (let i = 0; i < 2; i++) { const b = nearest(a.x, a.y - 8, 110, s); if (!b) break; s.add(b); fx('bolt', a.x, a.y - a.h / 2, .2, { x2: b.x, y2: b.y - b.h / 2, c: '#fff27a' }); hurt(b, .45, { proc: 1, soft: 1, shock: 1, col: '#fff27a', kb: 0 }); a = b; } }
      if (crit && T.pow.has('widow')) { fx('ring', f.x, f.y - 8, .35, { r: 40, c: '#9ae06a' }); for (const b of near(f.x, f.y - 8, 40)) { b.pois = 4; b.poisD = T.atk * .35; } }
    }
  }
  clsHit(f, d, o); if (f.hp <= 0) kill(f); return d;
}
function heal(n, quiet) { if (!P || P.hp <= 0) return; if (S.path === 'seraph') n *= 1.35; const b = P.hp; P.hp = Math.min(G.T.hp, P.hp + n); if (!quiet && P.hp - b > 1) text(P.x, P.y - 26, '+' + Math.round(P.hp - b), '#7af08a'); }
function kill(f) {
  if (f.dead) return; if (f.boss) { if (f.mode !== 'dying') bossDown(f); return; }
  f.dead = 1; ST.kills++; S.kills++; Sound.play('die'); if (f.still) { part(f.x, f.y - 8, [f.d.art[1], '#ffffff'], 24, { v: 130, up: 40, s: 2 }); return; } G.src?.A?.kill?.(f); depthKill(f); clsKill(); shake(1.5); const c = f.d.art[1];
  part(f.x, f.y - f.h / 2, [c, '#ffffff', hex(mix(c, '#1c0f38', .4))], 16, { v: 130, up: 40, s: 2, life: .6 }); fx('ring', f.x, f.y - f.h / 2, .28, { r: 20, c: '#ffffff' });
  onKill(f); const xp = 3.1 * (1 + (S.rest || 0) * .1) * 1.14 ** (ST.ml - 1) * f.d.hp ** .5 * (f.elite ? 4 : 1); ST.xp += xp; if (gainXp(xp)) levelUp();
  const g = purse(ST.ml) * .1 * R.f(.6, 1.4) * (f.elite ? 5 : 1), n = f.elite ? 8 : R.i(1, 3); for (let i = 0; i < n; i++) drop('coin', f.x, f.y - 8, { v: g / n });
  if (R.chance((f.elite ? LOOT.elite : LOOT.foe) * (1 + G.T.luck / 100))) drop('item', f.x, f.y - 8, { it: makeItem(null, ST.ml + R.i(0, 1), rollRarity(G.T.luck + (f.elite ? 80 : 0), f.elite ? 1 : 0)) });
  if (R.chance(.07)) drop('heart', f.x, f.y - 8); else if (R.chance(.025)) drop('potion', f.x, f.y - 8);
  if (S.cls === 'grave') heal(G.T.hp * .01 * S.tal.own, 1);
  if (G.T.pow.has('frostbrand')) for (let i = 0; i < 6; i++) shoot('iceshard', f.x, f.y - f.h / 2, i / 6 * TAU, 180, .5, { chill: 1, proc: 1, life: .6, glow: '#bff2ff' });
  if (f.ai === 'bomb' && !f.blew) { f.blew = 1; blast(f.x, f.y - 6, 34, f); }
  const b = S.bounty; if (b && b.id === f.id && b.n < b.need && ++b.n === b.need) { UI.toast('Bounty complete. Collect it at any tavern.'); Sound.play('rare'); }
}
function levelUp() {
  G.T = stats(); P.hp = G.T.hp; Sound.play('level'); fx('ring', P.x, P.y - 10, .7, { r: 70, c: '#ffe27a' }); fx('runes', P.x, P.y, 1, { r: 36, c: '#ffe27a' });
  part(P.x, P.y - 10, ['#ffe27a', '#ffffff', '#ff9a4a'], 40, { v: 150, up: 60, life: 1, glow: 1 }); text(P.x, P.y - 34, 'LEVEL UP!', '#ffe27a', 1);
  const k = skillsOf().find(q => q[5] === S.lv); UI.toast(canPath() ? 'Your road splits. Choose a path in Spells.' : k ? 'New spell: ' + k[1] : 'Level ' + S.lv + '. One point to spend.'); UI.pad();
}
function blast(x, y, r, f) { Sound.play('boom'); shake(4); fx('boom', x, y, .4, { r, c: '#ff9a3a' }); part(x, y, ['#ffe27a', '#ff8a2e', '#5a4a5a'], 22, { v: 160, s: 2 }); if (Math.hypot(P.x - x, P.y - 10 - y) < r + 6) hitP(f ? f.dmg : HP_AT(ST.ml), x); for (const b of near(x, y, r)) if (b !== f) hurt(b, 1.4, { soft: 1, proc: 1 }); }
function hitP(d, x, o = {}) {
  if (P.dash > 0 && !o.raw) perfect(x, o);
  if (P.inv > 0 || P.hp <= 0 || ST.done || G.paused || P.dash > 0 || P.chargeT > 0 || P.cutT > 0 || P.sun || P.throneT > 0 || P.aegisT > 0 || P.veilT > 0) return false; const T = G.T;
  if (P.bubble) { P.bubble = 0; P.inv = .8; Sound.play('land'); fx('ring', P.x, P.y - 10, .4, { r: 36, c: '#c8f4ff' }); part(P.x, P.y - 10, '#c8f4ff', 20, { v: 130 }); return false; }
  if (S.path === 'trick' && !o.raw && R.chance(.12)) { text(P.x, P.y - 26, 'DODGE', '#ffe27a'); P.inv = .5; Sound.play('dash'); return false; }
  if (S.cls === 'knight' && R() < S.tal.own * .07) { text(P.x, P.y - 26, 'BLOCK', '#c8d4ea'); P.inv = .5; Sound.play('no'); return false; }
  for (const z of G.zones) if (z.kind === 'glass' && Math.hypot(P.x - z.x, P.y - z.y) < z.r) d *= .6;
  if (o.f?.lead > 0) d *= 1.25; if (G.ally?.guard > 0) d *= .5; if (P.bearT > 0 || P.mechT > 0) d *= .5;
  if (!o.raw) d *= 1 - T.arm / (T.arm + 60 + ST.ml * 14); d *= R.f(.9, 1.1); P.hp -= d; P.inv = o.soft ? .45 : .85; P.vx = sgn(P.x - x) * (o.soft ? 40 : 130); if (!o.soft && !G.L.swim) P.vy = -130; P.hurtT = .2;
  text(P.x, P.y - 26, Math.max(1, Math.round(d)), '#ff6a6a', 1); part(P.x, P.y - 10, ['#ff5a5a', '#ffb0a0'], 8, { v: 100 }); shake(3); G.stop = .05; Sound.play('hurt');
  if (o.burn) P.burnT = 2; if (o.chill) P.slowT = 1.5; if (T.pow.has('wyrmheart') && !(P.wyrm > 0)) { P.wyrm = 3; nova(P.x, P.y - 10, 60, .6, 1.4); }
  if (T.thorns && o.f && !o.f.boss) hurt(o.f, T.thorns * 1.5, { proc: 1, soft: 1, col: '#ffb08a' }); onHurt(x); if (P.hp <= 0) downP(); return true;
}
function downP() {
  if (G.T.pow.has('phoenix') && ST.revive) { ST.revive = 0; P.hp = G.T.hp * .6; P.inv = 3; fx('boom', P.x, P.y - 10, .6, { r: 80, c: '#ff9a3a' }); part(P.x, P.y, ['#ffe27a', '#ff7a2e'], 60, { v: 200, up: 80, glow: 1, life: 1 }); for (const f of near(P.x, P.y, 90)) hurt(f, 4, { burn: 1 }); Sound.play('rare'); UI.toast('Phoenix Down burns bright. You rise again.'); return; }
  P.hp = 0; ST.dead = 1; ST.fell = 1; G.slow = 1.2; part(P.x, P.y - 10, ['#ff8a2e', '#ffe27a', '#ffffff'], 40, { v: 120, up: 60, life: 1.2, glow: 1 }); Sound.play('roar'); after(.8, () => UI.fallen());
}
function revive() {
  S.gold -= Math.floor(S.gold * .08); ST.dead = 0; P.hp = G.T.hp; P.x = G.lamp[0]; P.y = G.lamp[1]; P.vx = P.vy = 0; P.inv = 2.5; P.cd = [0, 0, 0]; P.sun = 0; P.chargeT = P.whirlT = P.beamT = P.cutT = P.wingT = P.burnT = P.aegisT = P.rageT = P.veilT = P.howlT = P.bearT = P.mechT = P.furyT = P.hymnT = P.dollT = P.throneT = 0; P.edge = 0; P.safe = [P.x, P.y]; phaseReset();
  G.zones = []; G.shots = []; G.rain = G.thunder = null; S.pots = Math.max(S.pots, 2); G.arena = null; for (const e of G.ents) if (e.k === 'arena' && e.live) { e.live = 0; e.wave = 0; } G.foes = G.foes.filter(f => !f.arena);
  if (G.flood != null) G.flood = Math.max(G.flood, P.y + 170); if (G.gloom != null) G.gloom = P.x - 270;
  const b = G.boss; if (b && !b.dead) { G.foes = [b]; b.hp = b.max; b.x = 25 * TS; b.y = b.d.fly ? b.floor - 60 : b.floor; b.vx = b.vy = 0; b.mode = 'intro'; b.said = 1; b.mt = 1; b.rage = 0; b.air = 0; b.stun = 0; }
  camSnap(); G.paused = false; UI.pad();
}

/* ---- shots and drops ---- */
function shoot(kind, x, y, a, v, mul, o = {}) { const s = { own: 1, kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5, mul, t: 0, life: 1.6, hits: new Set(), pierce: 0, src: G.src, ...o }; const A = !s.raw && !s.proc ? G.src?.A : null; if (A) { if (A.r) { s.r *= A.r; if (s.boom) s.boom *= A.r; } if (A.len && !s.boom) s.life *= A.len; A.shot?.(s); } clsShot(s); G.shots.push(s); return s; }
function foeShot(kind, x, y, a, dmg, o = {}) { const d = SHOTS[kind]; G.shots.push({ kind, x, y, vx: Math.cos(a) * d.v, vy: Math.sin(a) * d.v - (d.up || 0), g: d.g || 0, r: d.r, dmg, t: 0, life: 4, d, home: d.home, ...o }); }
function drop(k, x, y, o = {}) { G.drops.push({ k, x, y, vx: o.still ? 0 : R.f(-60, 60), vy: o.still ? 0 : -R.f(120, 210), w: 8, h: 8, t: o.still ? 1 : 0, v: 0, ...o }); }
function take(d) {
  if (d.k === 'coin') { const v = Math.max(1, Math.round((d.v || purse(ST.ml) * .06) * G.T.gold * (ST.boon === 'tithe' ? 2 : 1))); S.gold += v; ST.gold += v; Sound.play('coin'); if (G.T.pow.has('midas')) heal(G.T.hp * .01, 1); }
  if (d.k === 'heart') { heal(G.T.hp * .22); Sound.play('potion'); } if (d.k === 'potion') { if (S.pots < S.cap) { S.pots++; UI.pad(); } else heal(G.T.hp * .3); Sound.play('potion'); }
  if (d.k === 'gem') { addGem(d.id, d.tier); Sound.play('rare'); part(d.x, d.y - 4, GEMS[d.id].c, 14, { v: 90, glow: 1 }); UI.gemNote(d.id, d.tier); } if (d.k === 'star') { addMat('star', 1); Sound.play('rare'); UI.toast('A piece of starmetal. Any smith will want to see it.'); }
  if (d.k === 'item') { const kept = addItem(d.it); ST.items.push(d.it); Sound.play(d.it.rar > 2 ? 'rare' : 'loot'); part(d.x, d.y - 4, rarCol(d.it), 14, { v: 90, glow: 1 }); if (kept) UI.loot(d.it); else UI.toast('Bag full. Sold it for gold.'); }
}

/* ---- spells ---- */
const rankOf = id => S.sk[id] || 1, fwd = () => P.face > 0 ? 0 : Math.PI;
function nova(x, y, r, mul, fr) { r *= srcR(); Sound.play('ice'); fx('ring', x, y, .45, { r, c: '#bff2ff' }); fx('frost', x, y, .9, { r, c: '#bff2ff' }); part(x, y, ['#ffffff', '#bff2ff', '#7ad0ff'], 34, { v: 190, g: 0, drag: 3, glow: 1, life: .8 }); for (const f of near(x, y, r)) hurt(f, mul, { freeze: fr, col: '#bff2ff', skill: 1 }); }
function strike(kind, x, d, mul, o = {}) { const gy = o.y ?? groundAt(x, P.y - 40); after(d, () => { fx(kind, x, gy, o.life || .5, { c: o.c }); after(.12, () => { Sound.play(o.snd || 'hit'); if (o.shake) shake(o.shake); part(x, gy - 3, [o.c, '#ffffff'], 10, { v: 120, up: 50, glow: 1 }); for (const f of near(x, gy - 14, o.r || 20)) hurt(f, mul, { skill: 1, soft: 1, col: o.c, ...o.fx }); }); }); }
const zone = o => { const z = { t: 0, tick: 0, src: G.src, ...o }, A = z.raw ? null : G.src?.A; if (A) { if (A.r) z.r *= A.r; if (A.len) z.life *= A.len; A.zone?.(z); } G.zones.push(z); };
const CAST = {
  charge(m) { P.chargeT = .42; P.chK = 'charge'; P.chC = null; P.chM = m; P.hitSet = new Set(); Sound.play('dash'); },
  whirl(m) { P.whirlT = 1.3; P.wM = m; P.wt = 0; },
  blades(m) { const s = P.face, x = P.x; for (let i = 0; i < 6; i++) strike('sword', x + s * (26 + i * 21), i * .09, m, { c: '#ffe27a', shake: 2, snd: 'crit' }); Sound.play('beacon'); },
  banner(m) { zone({ kind: 'banner', x: P.x, y: P.y, r: 64, life: 8, every: .5, mul: m, heal: .018, o: { burn: 1, col: '#ffb04a' } }); fx('runes', P.x, P.y, .8, { r: 60, c: '#ffb04a' }); Sound.play('lamp'); },
  sunfall(m) { P.sun = 1; P.sunK = 'sunfall'; P.sunR = 110; P.sunTo = null; P.sunM = m; P.sunT = 0; P.vy = -360; Sound.play('jump'); fx('runes', P.x, P.y, .6, { r: 40, c: '#ffd24a' }); },
  volley(m) { const n = more(5); for (let i = -(n - 1) / 2; i <= (n - 1) / 2; i++) shoot('arrow', P.x + P.face * 8, P.y - 11, fwd() + i * .13, 350, m, { pierce: 1, glow: '#c8ff9a', skill: 1 }); Sound.play('bow'); },
  snare(m) { zone({ kind: 'bramble', x: P.x, y: P.y, r: 46, life: 4.5, every: .4, tick: .1, mul: m, o: { stun: .5, kb: 0, col: '#ff9ac0', poison: 1 } }); P.vx = -P.face * 260; P.vy = -170; P.inv = Math.max(P.inv, .4); P.roll = .35; Sound.play('dash'); },
  falcons(m) { const n = more(3); for (let i = 0; i < n; i++) shoot('falcon', P.x, P.y - 22, -Math.PI / 2 + (i - (n - 1) / 2) * .6, 190, m, { home: 5, life: 5, pierce: 4, rehit: .5, ghost: 1, r: 8, glow: '#7ae0ff' }); Sound.play('cast'); },
  phoenix(m) { shoot('phoenix', P.x + P.face * 10, P.y - 14, fwd(), 240, m, { pierce: 99, r: 16, burn: 1, ghost: 1, life: 1.8, glow: '#ff8a2e' }); Sound.play('boom'); },
  storm(m) { G.rain = { t: 3.2 * (G.src?.A?.len || 1), tick: 0, m, src: G.src }; Sound.play('beacon'); },
  fireball(m) { shoot('fireball', P.x + P.face * 10, P.y - 13, fwd(), 190, m, { r: 8, boom: 48, burn: 1, glow: '#ff8a2e' }); Sound.play('cast'); },
  nova(m) { nova(P.x, P.y - 10, 74, m, 2.2); },
  prism(m) { P.beamT = 1.2; P.beamM = m; P.bt = 0; Sound.play('cast'); Sound.play('rare'); },
  well(m) { zone({ kind: 'well', x: P.x + P.face * 84, y: P.y - 26, r: 78, life: 3.2, every: .28, tick: .2, mul: m, pull: 1, end: 3, o: { kb: 0, col: '#c8a8ff' } }); Sound.play('warn'); },
  thunder(m) { G.thunder = { t: 3 * (G.src?.A?.len || 1), tick: 0, m, src: G.src }; Sound.play('roar'); },
  knives(m) { for (let i = 0; i < 14; i++) shoot('knife', P.x, P.y - 11, i / 14 * TAU, 260, m, { poison: 1, life: .7, pierce: 1, glow: '#9ae06a' }); Sound.play('swing'); },
  step(m) {
    const f = nearest(P.x, P.y - 10, 190, P.stepped); P.stepped?.add(f); part(P.x, P.y - 10, ['#8a6aff', '#2a1648', '#c8b0ff'], 24, { v: 90, g: 0, s: 2 }); P.inv = .5; Sound.play('dash');
    if (!f) { P.dash = .2; P.dcd = .5; return; }
    const ox = P.x, oy = P.y; P.x = f.x - f.face * (f.w / 2 + 9); P.y = Math.min(f.y, groundAt(f.x, f.y - 8)); if (G.L.solid(Math.floor(P.x / TS), Math.floor((P.y - 8) / TS))) P.x = f.x; P.face = f.face; P.vy = 0;
    fx('trail', ox, oy - 10, .3, { x2: P.x, y2: P.y - 10, c: '#a88aff' }); fx('slash', f.x, f.y - f.h / 2, .22, { r: 26, a: -.6, c: '#c8b0ff', f: P.face }); hurt(f, m, { crit: 1, skill: 1, col: '#c8b0ff' });
  },
  moon(m) { for (const k of [-1, 1]) shoot('moon', P.x, P.y - 12, fwd() + k * .22, 270, m, { r: 11, pierce: 99, rehit: .28, ret: 1, ghost: 1, life: 2.4, glow: '#f4f0c0' }); Sound.play('swing'); },
  smoke(m) { zone({ kind: 'petals', x: P.x + P.face * 34, y: P.y - 12, r: 60, life: 4.5, every: .35, mul: m, o: { poison: 1, chill: 1, kb: 0, col: '#d8a0ff' } }); Sound.play('ice'); },
  cuts(m) { P.cutT = 1.6; P.cutM = m; P.ct = 0; Sound.play('dash'); },
  spear(m) { shoot('spear', P.x + P.face * 8, P.y - 12, fwd(), 380, m, { pierce: 99, r: 8, glow: '#e8ffd8' }); Sound.play('bow'); },
  wisps(m) { const n = more(6); for (let i = 0; i < n; i++) shoot('wisp', P.x, P.y - 14, i / n * TAU, 130, m, { home: 4.2, life: 5, ghost: 1, r: 6, glow: '#7ff0b0', lag: .35 }); Sound.play('cast'); },
  raise(m) { for (const k of [-1, 1, 2].slice(0, more(2))) minion({ x: P.x + k * 18, life: 18, mul: m }); fx('runes', P.x, P.y, .9, { r: 38, c: '#7ff0b0' }); part(P.x, P.y, ['#7ff0b0', '#e6e0cc'], 26, { v: 120, up: 90 }); Sound.play('roar'); },
  hands(m) { const s = P.face, x = P.x; for (let i = 0; i < 7; i++) strike('hand', x + s * (22 + i * 20), i * .08, m, { c: '#5af0b0', r: 16, life: .8, fx: { stun: 1.4, kb: 0 } }); Sound.play('roar'); },
  harvest(m) { zone({ kind: 'harvest', follow: 1, x: P.x, y: P.y - 10, r: 118, life: 2.6, every: .2, mul: m, pull: 1.2, drain: .012, o: { kb: 0, col: '#7ff0d0' } }); Sound.play('warn'); },
  smite(m) { const s = new Set(); for (let i = 0; i < more(3); i++) { const f = nearest(P.x, P.y - 10, 200, s); if (!f) { if (!i) strike('pillar', P.x + P.face * 50, 0, m, { c: '#ffe9a0', shake: 3, snd: 'boom', r: 24 }); break; } s.add(f); strike('pillar', f.x, i * .1, m, { c: '#ffe9a0', shake: 3, snd: 'boom', r: 26, y: f.y }); } },
  mend(m) { zone({ kind: 'glass', x: P.x, y: P.y, r: 58, life: 5.5, every: .5, mul: m, heal: .035, o: { kb: 0, col: '#ffe9a0' } }); Sound.play('beacon'); },
  halo(m) { fx('halo', P.x, P.y - 10, 1.3, { r: 120, c: '#ffd24a', m, src: G.src, hits: [new Set(), new Set()] }); Sound.play('lamp'); },
  choir(m) {
    const s = new Set(); let ax = P.x, ay = P.y - 14, n = 0;
    for (let i = 0; i < more(8); i++) { const f = nearest(ax, ay, i ? 130 : 210, s); if (!f) break; s.add(f); n++; const x0 = ax, y0 = ay, x1 = ax = f.x, y1 = ay = f.y - f.h / 2; after(i * .08, () => { fx('beam', x0, y0, .5, { x2: x1, y2: y1, c: R.pick(['#ffe9a0', '#ffc0dc', '#bfe6ff', '#c8ffb8']) }); hurt(f, m, { skill: 1, soft: 1, col: '#ffe9a0', kb: 20 }); Sound.tone(523 * 1.122 ** (i * 2), 523 * 1.122 ** (i * 2), .4, 'triangle', .14); }); }
    if (!n) { fx('ring', P.x, P.y - 12, .4, { r: 50, c: '#ffe9a0' }); return false; }
  },
  wings(m) { P.wingT = 4.5; P.wingK = 'wings'; P.wM2 = m; P.wt2 = 0; P.vy = -160; fx('runes', P.x, P.y, .9, { r: 50, c: '#fff0b0' }); fx('ring', P.x, P.y - 10, .5, { r: 70, c: '#ffffff' }); Sound.play('beacon'); }
};
function cast(i) {
  const id = S.load[i]; if (!id || P.cd[i] > 0 || P.hp <= 0 || P.sun || P.cutT > 0) { if (id && P.cd[i] > .3) Sound.play('no'); return; }
  const d = skillsOf().find(k => k[0] === id); if (!d) { S.load[i] = null; return; } P.castT = .25; onCast(); const res = castShaped(id, d[4] * (1 + .15 * (rankOf(id) - 1))), cdk = shapeOf(id)?.cd || 1;
  P.cd[i] = res === false ? .5 : ((G.T.pow.has('echo') && R() < .25) || (S.cls === 'bard' && R() < S.tal.own * .05) ? .4 : d[3] * cdk * (1 - G.T.cdr)); P.cdm[i] = P.cd[i]; part(P.x, P.y - 12, SKILL_ART[id], 10, { v: 70, g: -40, glow: 1 });
}
function attack() {
  const A = formAtk() || CLASSES[S.cls].atk, T = G.T, t = A.t / T.aspd / (P.rageT > 0 ? 1.35 : 1); P.atk = P.atkMax = t; P.n++; onAttack(); clsAttack(A);
  if (T.pow.has('sunspitter') && P.n % 3 === 0) shoot('wave', P.x + P.face * 14, P.y - 12, fwd(), 250, 1.1, { pierce: 9, r: 12, burn: 1, proc: 1, life: .7, glow: '#ff9a3a' });
  if (A.kind === 'melee') {
    P.combo = P.comboT > 0 ? (P.combo + 1) % A.combo.length : 0; P.comboT = t + .35; const last = P.combo === A.combo.length - 1, r = A.reach + (last ? 6 : 0), mul = A.combo[P.combo]; Sound.play('swing'); if (P.ground && !G.L.swim && P.vx * P.face < 60) P.vx += P.face * (last ? 90 : 40);
    if (A.thrust) fx('thrust', P.x + P.face * 6, P.y - 12, Math.min(.2, t * .7), { f: P.face, l: r + 6, c: S.eq.weapon ? itemColor(S.eq.weapon) : '#ffffff' }); else fx('slash', P.x + P.face * 6, P.y - 11, Math.min(.2, t * .7), { r, a: P.combo % 2 ? .5 : -.3, c: S.eq.weapon ? itemColor(S.eq.weapon) : '#ffffff', f: P.face, follow: 1, up: P.combo % 2 });
    after(Math.min(.07, t * .3), () => { const x = P.x + P.face * (r / 2 + 2); let hit = 0; for (const f of [...G.foes]) if (box(f, x, P.y - 12, r + 8, 40)) { hurt(f, mul, { kb: last ? 130 : 60, ...rageFx() }); hit = 1; } if (swat(x, P.y - 12, r + 8, 40)) hit = 1; breakAt(x, P.y - 10, r + 8, 34); if (hit && !P.ground) P.vy = Math.min(P.vy, -40); });
  } else {
    const go = a => shoot(A.shot, P.x + P.face * 12, P.y - 13, fwd() + a, A.v, A.mul, { home: A.home, life: A.life || (A.shot === 'arrow' ? .75 : .95), glow: A.glow || (A.shot === 'light' ? '#ffe9a0' : A.shot === 'bolt' ? '#8ab8ff' : null), r: A.shot === 'arrow' ? 4 : 5, basic: 1, ...A.o });
    for (const a of A.fan || [0]) go(a); if (S.cls === 'mage' && R() < S.tal.own * .1) after(.08, () => go(.1)); A.shot === 'note' ? Sound.tone([330, 392, 440, 494, 587][P.n % 5], [330, 392, 440, 494, 587][P.n % 5], .22, 'triangle', .13) : A.shot === 'pellet' || A.shot === 'shell' ? Sound.noise(.12, 700, .3) : Sound.play(A.shot === 'arrow' ? 'bow' : 'cast'); breakAt(P.x + P.face * 9, P.y - 10, 18, 24);
  }
  if (P.on && P.ground && G.L.get(P.on[0], P.on[1]) === CRACK) crack(P.on[0], P.on[1]);
}
function crack(x, y) { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (G.L.get(x + dx, y + dy) === CRACK) { G.L.set(x + dx, y + dy, E_); part((x + dx) * TS + 8, (y + dy) * TS + 8, [G.reg.ground, G.reg.top], 12, { v: 110, s: 2 }); } Sound.play('boom'); shake(3); }
function breakAt(x, y, w, h) {
  for (const e of G.ents) if ((e.k === 'pot' || e.k === 'crate') && !e.gone && Math.abs(e.x - x) < w / 2 + 8 && Math.abs(e.y - 7 - y) < h / 2 + 8) {
    e.gone = 1; Sound.play('land'); Sound.noise(.12, 700, .3); part(e.x, e.y - 8, e.k === 'pot' ? ['#c8744a', '#e0905e'] : ['#a8703c', '#6a4028'], 12, { v: 110, up: 30, s: 2 });
    const q = R(); if (q < .7) for (let i = 0; i < 3; i++) drop('coin', e.x, e.y - 8); else if (q < .85) drop('heart', e.x, e.y - 8); else if (q < .92) drop('potion', e.x, e.y - 8);
  }
  for (let tx = Math.floor((x - w / 2) / TS); tx <= Math.floor((x + w / 2) / TS); tx++) for (let ty = Math.floor((y - h / 2) / TS); ty <= Math.floor((y + h / 2) / TS); ty++) if (G.L.get(tx, ty) === CRACK) crack(tx, ty);
}
function explode(s) { s.onBoom?.(s); if (!s.raw && !s.proc) s.src?.A?.boom?.(s); Sound.play('boom'); shake(5); fx('boom', s.x, s.y, .45, { r: s.boom, c: s.bc || '#ff8a2e' }); fx('ring', s.x, s.y, .4, { r: s.boom + 14, c: '#ffe27a' }); part(s.x, s.y, s.bc ? [s.bc, '#ffffff'] : ['#ffe27a', '#ff8a2e', '#ff4a2a', '#ffffff'], s.bc ? 22 : 40, { v: 200, s: 2, glow: 1, life: .7 }); for (const f of near(s.x, s.y, s.boom)) hurt(f, s.mul, { burn: s.burn, proc: s.proc, skill: !s.proc && !s.basic, kb: 130, x: s.x, col: s.bc || '#ffb04a', ...s.be }); breakAt(s.x, s.y, s.boom, s.boom); }

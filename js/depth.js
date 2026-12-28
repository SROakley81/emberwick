// Elements that react, perfect dodges, foes that work together, guardians with a second act, and gems and crafting.

/* ---- elements ---- */
const ELS = { burn: ['Fire', '#ff9a4a'], chill: ['Ice', '#9ae8ff'], shock: ['Lightning', '#fff27a'], poison: ['Poison', '#9ae06a'] };
const EL_KEY = { burn: 'burn', chill: 'chill', shock: 'shk', poison: 'pois' };   // the timer each one uses on a foe
const REACT = {
  'burn+chill': ['Steam', 'Scalds and stuns.', '#f0f4ff'], 'burn+poison': ['Blast', 'The poison explodes, hurting everyone close.', '#ffb03a'], 'burn+shock': ['Overload', 'Flames leap to three more enemies.', '#ff7a4a'],
  'chill+shock': ['Shatter', 'The ice breaks for heavy damage. Best on something frozen.', '#c8f4ff'], 'chill+poison': ['Brittle', 'Takes 25% more damage for five seconds.', '#7ae0c0'], 'poison+shock': ['Contagion', 'Poison arcs to everyone nearby.', '#c8f06a'],
};
// [shrugs off, fears]
const NATURE = {
  slimeice: ['chill', 'burn'], slimefire: ['burn', 'chill'], slimeblue: [null, 'shock'], shroomling: ['poison', 'burn'], sporeshot: ['poison', 'burn'], gnat: ['poison', 'burn'], bat: [null, 'shock'], vulture: [null, 'shock'], gargoyle: ['poison', 'shock'], boar: [null, 'burn'], wolf: ['chill', 'burn'], hound: ['burn', 'chill'], toad: ['poison', 'shock'], bogman: ['poison', 'burn'], digger: [null, 'poison'], shellback: ['burn', 'chill'], bomber: [null, 'chill'], scarab: ['burn', 'chill'], mummy: ['poison', 'burn'], eyebeam: [null, 'shock'],
  frostlet: ['chill', 'burn'], yetling: ['chill', 'burn'], piranha: [null, 'shock'], eel: ['shock', 'poison'], jelly: ['shock', 'chill'], urchin: [null, 'poison'], crab: ['burn', 'shock'], imp: ['burn', 'chill'], forgeknight: ['poison', 'shock'], fiend: ['burn', 'chill'], shade: ['poison', 'burn'], skeleton: ['poison', 'burn'], cultist: [null, 'burn'],
  thornhide: ['poison', 'burn'], croak: ['poison', 'shock'], shardback: ['burn', 'chill'], pharaoh: ['burn', 'poison'], rimewyrm: ['chill', 'burn'], lure: ['chill', 'shock'], titan: ['burn', 'chill'], snuffer: ['poison', 'burn'],
};
function elsOf(f, o, A) { // which elements this blow carries
  const T = G.T, e = [], got = k => !o.rx && R() < T[k]; if (o.burn || A?.el === 'burn' || got('burn')) e.push('burn'); if (o.chill || o.freeze || A?.el === 'chill' || A?.el === 'freeze' || got('chill')) e.push('chill'); if (o.poison || A?.el === 'poison' || got('poison')) e.push('poison'); if (o.shock || A?.el === 'shock') e.push('shock'); return e;
}
function foeGuard(f, o, els) { // everything about the target that changes the number
  let d = 1; if (f.open > 0) d *= 1.4; if (f.brittle > 0) d *= 1.25; if (f.broke > 0) d *= 1.3; if (f.ward > 0) d *= .35; if (o.rx) d *= 1 + G.T.react;
  const n = NATURE[f.id]; if (n && els.length) { if (els.includes(n[1])) { d *= 1.25; if (!f.fear) { f.fear = 1; text(f.x, f.y - f.h - 14, 'WEAK', ELS[n[1]][1]); } } else if (els.every(e => e === n[0])) { d *= .7; if (!f.shrug) { f.shrug = 1; text(f.x, f.y - f.h - 14, 'RESISTS', '#a9a0b8'); } } } return d;
}
function applyEls(f, els, o) {
  const T = G.T; for (const e of els) {
    if (!o.rx && !(f.rxT > G.t)) for (const q in EL_KEY) if (q !== e && f[EL_KEY[q]] > 0) { react(f, [e, q].sort().join('+'), o); break; } if (f.hp <= 0 || f.dead) return;
    if (e === 'burn') { f.burn = 3; f.burnD = T.atk * .22; } if (e === 'chill') f.chill = Math.max(f.chill, 2.5); if (e === 'shock') f.shk = 4; if (e === 'poison') { f.pois = 4; f.poisD = Math.max(f.pois > 0 ? f.poisD || 0 : 0, T.atk * .2); }
  }
}
function react(f, k) {
  const r = REACT[k]; if (!r) return; f.rxT = G.t + .8; const x = f.x, y = f.y - f.h / 2, o = { proc: 1, soft: 1, rx: 1, col: r[2], kb: 0 }; text(x, y - f.h / 2 - 18, r[0].toUpperCase(), r[2], 1); S.reacts = (S.reacts || 0) + 1; vowTick('react');
  tip('react', r[0] + '! Two elements on one enemy set each other off. See Elements, in Spells.');
  if (k === 'burn+chill') { f.burn = f.chill = f.ice = 0; for (let i = 0; i < 3; i++) part(x, y, ['#ffffff', '#d8e4f0'], 8, { v: 60, g: -70, s: 2, life: .9, r: 8 }); Sound.play('ice'); hurt(f, 1, { ...o, stun: 1.2 }); }
  if (k === 'burn+poison') { f.pois = 0; Sound.play('boom'); shake(4); fx('boom', x, y, .45, { r: 56, c: r[2] }); part(x, y, ['#ffe27a', '#ff8a2e', '#b8e04a'], 26, { v: 190, glow: 1, s: 2 }); for (const e of near(x, y, 54)) hurt(e, e === f ? 1.1 : .9, { ...o, kb: 100, x }); }
  if (k === 'burn+shock') { f.shk = 0; Sound.play('zap'); const s = new Set([f]); hurt(f, .7, o); for (let i = 0; i < 3; i++) { const b = nearest(x, y, 130, s); if (!b) break; s.add(b); fx('bolt', x, y, .25, { x2: b.x, y2: b.y - b.h / 2, c: '#ff8a4a', big: 1 }); hurt(b, .8, { ...o, burn: 1 }); } }
  if (k === 'chill+shock') { const ice = f.ice > 0; f.chill = f.ice = f.shk = 0; Sound.play('crit'); Sound.play('ice'); shake(3); fx('frost', x, y, .5, { r: 34, c: '#bff2ff' }); part(x, y, ['#ffffff', '#bff2ff', '#7ad0ff'], 24, { v: 200, s: 2, life: .6 }); hurt(f, ice ? 2.6 : 1.4, o); }
  if (k === 'chill+poison') { f.brittle = 5; Sound.play('no'); fx('ring', x, y, .4, { r: 30, c: r[2] }); }
  if (k === 'poison+shock') { f.shk = 0; Sound.play('zap'); for (const e of near(x, y, 90)) { if (e !== f) fx('bolt', x, y, .22, { x2: e.x, y2: e.y - e.h / 2, c: '#b8e04a' }); e.pois = 4; e.poisD = G.T.atk * .34 * (1 + G.T.react); hurt(e, .35, o); } }
}
const tip = (k, s) => { S.tips ??= {}; if (!S.tips[k]) { S.tips[k] = 1; UI.toast(s); } };

/* ---- spells take their shape here ---- */
const LASTS = { whirl: 'whirlT', prism: 'beamT', cuts: 'cutT', wings: 'wingT', aegis: 'aegisT', rage: 'rageT', veil: 'veilT' };
function castShaped(id, m) {
  const A = shapeOf(id), src = G.src = { id, A }; (P.srcs ??= {})[id] = src; P.stepped = new Set(); if (A) m *= (A.m || 1) * (rankOf(id) >= SHAPE_MASTER ? 1.25 : 1); src.m = m;
  const res = (A?.cast || CAST[id])(m); if (res !== false) { if (A?.len && LASTS[id]) P[LASTS[id]] *= A.len; A?.go?.(m); if (P.srcs[id] !== src) P.srcs[id] = src; } G.src = null; return res;
}
const rageFx = () => P.rageT > 0 && P.srcs?.rage?.A?.rageEl ? { [P.srcs.rage.A.rageEl]: 1 } : {};

/* ---- timing: a dash through danger, a swing at a shot, and breaking a big foe's guard ---- */
function edgeCrit(o) { if (!(P.edge > 0) || o.proc || o.dot || o.rx) return false; P.edge = 0; return true; }
const striking = f => f && (f.boss ? f.mode === 'act' : f.st === 2 || f.st === 1 && f.ai === 'bomb' || f.ai === 'hop' && !f.ground || f.ai === 'dive' && f.st === 2);
function perfect(x, o) {
  if (P.pf || P.hp <= 0 || !(o.shot || striking(o.f) || o.big)) return; P.pf = 1; G.slow = Math.max(G.slow, .7); P.edge = 3; P.dcd = 0; for (let i = 0; i < 3; i++) if (P.cd[i] > 0) P.cd[i] = Math.max(0, P.cd[i] - 1.5);
  text(P.x, P.y - 34, 'PERFECT', '#ffe27a', 1); fx('ring', P.x, P.y - 10, .45, { r: 46, c: '#ffe9a0' }); part(P.x, P.y - 10, ['#ffffff', '#ffe27a'], 22, { v: 150, g: 0, glow: 1 }); Sound.play('rare'); vowTick('dodge'); S.dodges = (S.dodges || 0) + 1;
  if (o.shot) flip(o.shot); if (o.f && !o.f.dead) { o.f.open = 3; if (!o.f.boss) o.f.stun = Math.max(o.f.stun, 1); poiseHit(o.f, 7, {}); }
  if (S.path === 'crane') heal(G.T.hp * .1);
  tip('dodge', 'Perfect! Dash through an attack as it lands: time slows, and your next hit is a sure critical.');
}
function flip(s) { const c = s.d?.c || '#ffffff', a = Math.atan2(-s.vy, -s.vx); Object.assign(s, { own: 1, kind: 'spark', vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, g: 0, mul: 1.4, t: 0, life: 1.4, r: 6, hits: new Set(), pierce: 0, home: 4, proc: 1, glow: c, ground: 0, src: null }); part(s.x, s.y, [c, '#ffffff'], 8, { v: 90, glow: 1 }); }
function swat(x, y, w, h) { let n = 0; for (const s of G.shots) if (!s.own && !s.ground && Math.abs(s.x - x) < w / 2 + 6 && Math.abs(s.y - y) < h / 2 + 4) { flip(s); n = 1; } if (n) { Sound.play('no'); G.stop = Math.max(G.stop, .05); tip('swat', 'You can knock shots back with a well-timed swing.'); } return n; }
function poiseHit(f, n, o) { // guardians, rare beasts and the possessed have a guard to wear down
  if (!f.poise || f.broke > 0 || o.dot || f.dead) return; if (n < 3 && G.t - (f.pt || 0) < .16) return; f.pt = G.t; f.guard -= n; if (f.guard > 0) return;
  f.guard = f.poise; f.broke = f.boss ? 3 : 2.6; f.stun = Math.max(f.stun, f.boss ? 2.4 : 2.2); f.st = 0; if (f.boss) { f.mode = 'idle'; f.mt = .6; f.air = 0; f.vx = 0; if (f.locked) { f.locked = 0; f.relock = 7; } } G.stop = .09; shake(7); Sound.play('boom'); Sound.play('crit'); text(f.x, f.y - f.h - 12, 'GUARD BROKEN', '#ffe27a', 1); fx('sunring', f.x, f.y, .6, { r: 80, c: '#ffe27a' });
  tip('guard', 'Guard broken! For a moment it can only stand there. Give it everything.');
}

/* ---- foes that help each other ---- */
const ROLES = { cap: ['Captain', '#ff6a4a'], mend: ['Mender', '#7af0a0'], ward: ['Warder', '#7ab8ff'] }, ROLE_IDS = Object.keys(ROLES);
function dressFoe(f, o) {
  if (f.boss) { f.poise = f.guard = 46; return; } if (f.elite) f.poise = f.guard = 14; if (o.role) giveRole(f, o.role);
}
function giveRole(f, r) { if (/bomb|turret/.test(f.ai) || f.mini) return; f.role = r; f.hp *= 1.5; f.max *= 1.5; f.rt = R.f(1, 2); }
function squads() { // some groups on the road have somebody in charge
  if (ST.ml < 4) return; const p = clamp(.12 + ST.ml * .012, 0, .42), used = new Set(); let n = 0;
  for (const f of G.foes) { if (f.boss || f.mini || used.has(f)) continue; const g0 = G.foes.filter(q => q !== f && !used.has(q) && Math.abs(q.x - f.x) < 130 && Math.abs(q.y - f.y) < 90); if (g0.length < 2 || !R.chance(p)) continue; giveRole(f, R.pick(ROLE_IDS)); used.add(f); g0.forEach(q => used.add(q)); if (++n > 5) break; }
}
function stepRole(f, dt) {
  const pals = r => G.foes.filter(q => q !== f && !q.dead && !q.boss && !q.role && !(q.spawnT > 0) && Math.hypot(q.x - f.x, q.y - f.y) < r); if (!f.told && Math.hypot(P.x - f.x, P.y - f.y) < 130) { f.told = 1; tip(f.role, { cap: 'A captain. Foes near it hit harder and move faster. Take it down first.', mend: 'A mender. It heals the others until you stop it.', ward: 'A warder. Whoever it is linked to barely feels your blows.' }[f.role]); }
  if (f.role === 'cap') for (const q of pals(100)) q.lead = .25;
  if (f.role === 'ward') { if (!f.pal || f.pal.dead || Math.hypot(f.pal.x - f.x, f.pal.y - f.y) > 150) f.pal = pals(120).sort((a, b) => b.max - a.max)[0]; if (f.pal) f.pal.ward = .25; }
  if (f.role === 'mend' && f.aware && (f.rt -= dt) <= 0) { const q = pals(130).filter(q => q.hp < q.max * .9).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; f.rt = q ? 2.8 : .5; if (q) { q.hp = Math.min(q.max, q.hp + q.max * .22); fx('beam', f.x, f.y - f.h / 2, .45, { x2: q.x, y2: q.y - q.h / 2, c: '#7af0a0' }); text(q.x, q.y - q.h - 6, '+', '#7af0a0', 1); Sound.play('heal'); } }
}
function stepMood(f, dt) { for (const k of ['open', 'brittle', 'broke', 'ward', 'lead', 'shk']) if (f[k] > 0) f[k] -= dt; }
function drawMood(f, t) { // marks above and around a foe
  const y = f.y - f.h; if (f.role) { const c = ROLES[f.role][1]; add(() => glowAt(c, f.x, f.y - f.h / 2, 24, .4 + .1 * Math.sin(t * 5))); if (f.role === 'cap') { lineDots(f.x - f.face * 6, y + 6, f.x - f.face * 6, y - 14, '#e8b85a', 1); g.fillStyle = c; for (let i = 0; i < 9; i++) g.fillRect(rnd(f.x - f.face * 6 - (f.face > 0 ? i : -i)), rnd(y - 14 + Math.sin(t * 7 - i * .5) * i * .15), 1, 7); } if (f.role === 'mend') { g.fillStyle = c; g.fillRect(rnd(f.x - 1), rnd(y - 17), 3, 7); g.fillRect(rnd(f.x - 3), rnd(y - 15), 7, 3); } if (f.role === 'ward') { ringDots(f.x, y - 14, 3, c, 2); if (f.pal && !f.pal.dead) add(() => lineDots(f.x, f.y - f.h / 2, f.pal.x, f.pal.y - f.pal.h / 2, '#7ab8ff', 1)); } }
  if (f.ward > 0) add(() => ringDots(f.x, f.y - f.h / 2, f.h / 2 + 7 + Math.sin(t * 6), f.locked ? '#c08aff' : '#7ab8ff', 1)); if (f.lead > 0 && !f.role) dot(f.x - 1, y - 12, 3, '#ff6a4a');
  if (f.open > 0) add(() => { const r = f.h / 2 + 5; for (let i = 0; i < 4; i++) star(f.x + Math.cos(t * 4 + i * 1.57) * r, f.y - f.h / 2 + Math.sin(t * 4 + i * 1.57) * r, 3, '#ffe27a', t * 3); });
  let i = 0; for (const k in EL_KEY) if (f[EL_KEY[k]] > 0) { dot(f.x - 9 + i * 5, y - 12, 4, '#130a22'); dot(f.x - 8 + i++ * 5, y - 11, 2, ELS[k][1]); } if (f.brittle > 0) dot(f.x - 8 + i * 5, y - 11, 2, '#7ae0c0');
  if (f.poise && !f.boss && f.guard < f.poise) { const w = f.mini ? 46 : 24; g.fillStyle = '#ffe27a'; g.fillRect(rnd(f.x - w / 2), rnd(y - 4), Math.ceil(w * f.guard / f.poise), 1); }
}

/* ---- the second act: at half health every guardian changes the fight ---- */
Object.assign(FOES, { jar: { n: 'Canopic Jar', ai: 'turret', w: 16, h: 18, hp: 1.7, dmg: 0, spd: 0, art: ['bomb', '#d8a43a'], shot: 'orb', still: 1 } });
const hazard = o => G.haz.push({ t: 0, tell: .9, life: 4, h: 14, ...o });
const PHASE = {
  thornhide: ['Tears up the floor', (b, dt) => every(b, dt, 2.6, () => { const x = P.x; for (const k of [-1, 0, 1]) after(Math.abs(k) * .16, () => hazard({ x: x + k * 34, w: 24, life: .6, tell: .75, h: 60, dmg: b.dmg * .8, k: 'root' })); })],
  croak: ['Spills the swamp', (b, dt) => every(b, dt, 4.2, () => { for (const x of [P.x, b.x + R.f(-90, 90)]) hazard({ x, w: 62, life: 5, dmg: b.dmg * .35, k: 'bog' }); })],
  shardback: ['Locks its shell. Break its guard', (b, dt) => { if (b.locked) b.ward = .3; else if ((b.relock = (b.relock ?? 0) - dt) <= 0 && !(b.broke > 0)) { b.locked = 1; b.guard = b.poise = 26; Sound.play('no'); fx('ring', b.x, b.y - b.h / 2, .5, { r: 60, c: '#c08aff' }); } every(b, dt, 5, () => { for (let i = 0; i < 6; i++) foeShot('shard', b.x, b.y - b.h * .8, -Math.PI * (.15 + i * .14), b.dmg * .55, { g: 220 }); }); }],
  pharaoh: ['Hides his soul in jars. Smash them', (b, dt) => { const j = G.foes.filter(f => f.id === 'jar' && !f.dead); if (j.length) { b.ward = .3; b.jars = 1; } else if (b.jars) { b.jars = 0; b.jarT = 16; poiseHit(b, 99, {}); } if (!j.length && (b.jarT = (b.jarT ?? 0) - dt) <= 0) for (const x of [6, 27]) { const f = mkFoe('jar', x * TS + 24, b.floor - 1, { portal: 1, elite: false }); f.still = 1; } }],
  rimewyrm: ['Breathes in the whole winter', (b, dt) => { if (b.gale > 0) { b.gale -= dt; if (P.hp > 0 && !(P.dash > 0)) moveX(P, b.gs * 62 * dt); part(P.x - b.gs * 150, P.y - R.f(-40, 90), ['#ffffff', '#bff2ff'], 3, { a: b.gs > 0 ? 0 : Math.PI, v: 330, g: 0, life: .9 }); if ((b.gt = (b.gt || 0) - dt) <= 0) { b.gt = .55; foeShot('ice', b.gs > 0 ? 40 : G.L.w * TS - 40, b.floor - R.pick([10, 34, 58]), b.gs > 0 ? 0 : Math.PI, b.dmg * .55); } } every(b, dt, 7.5, () => { b.gale = 3; b.gs = P.x > G.L.w * TS / 2 ? -1 : 1; Sound.play('roar'); }); }],
  lure: ['Puts out the other lights', (b, dt) => { G.dark = Math.min(.8, G.dark + dt * .4); every(b, dt, 4.5, () => { for (const k of [-1, 0, 1]) foeShot('orb', clamp(P.x + k * 120, 50, G.L.w * TS - 50), b.floor - 130, Math.PI / 2, b.dmg * .8, { home: .9, life: 5, r: 7, vx: k * -20, vy: 40, d: { ...SHOTS.orb, c: '#fff2a0' } }); }); }],
  titan: ['Splits the floor', (b, dt) => every(b, dt, 5.5, () => { const w = G.L.w * TS, s = b.side = -(b.side || 1); hazard({ x: w / 2 + s * w / 4, w: w / 2 - 36, life: 2.2, tell: 1.5, h: 40, dmg: b.dmg * .7, k: 'fire' }); Sound.play('warn'); })],
  snuffer: ['Remembers everyone you met', (b, dt) => { if (!b.called) { b.called = 1; after(1.2, () => reckoning(b)); } every(b, dt, 6, () => { const n = b.hp < b.max * .25 ? 6 : 4; for (let i = 0; i < n; i++) after(i * .22, () => hazard({ x: 60 + (b.sw % 2 ? i : n - 1 - i) * (G.L.w * TS - 120) / (n - 1), w: 44, life: .7, tell: .8, h: 90, dmg: b.dmg * .75, k: 'dark' })); b.sw = (b.sw || 0) + 1; }); }],
};
const every = (b, dt, s, f) => { if ((b.ev = (b.ev ?? 1.4) - dt) <= 0) { b.ev = s; f(); } };
function phaseStart(b) { G.banner = { a: b.d.n, b: PHASE[b.id][0], t: 0, boss: 1 }; }
function phaseReset() { G.haz = []; G.dark = G.boss && G.reg.dark ? .45 : G.dark; const b = G.boss; if (b) Object.assign(b, { ev: undefined, locked: 0, relock: 0, jars: 0, jarT: 0, gale: 0, called: 0, ward: 0, broke: 0, guard: b.poise }); }
function stepPhase(b, dt) { if (P.hp > 0 && !(b.broke > 0) && !(b.stun > 0)) PHASE[b.id][1](b, dt); }
function stepHaz(dt) {
  for (const z of G.haz) { z.t += dt; const q = z.t - z.tell; if (q < 0) continue; if (!z.on) { z.on = 1; if (z.life < 3) { Sound.play('boom'); shake(2); } } if (z.k === 'fire' && R.chance(.8)) part(z.x + R.f(-.5, .5) * z.w, z.y0 ?? G.boss?.floor ?? P.y, ['#ffe27a', '#ff7a2e'], 2, { v: 30, up: 110, glow: 1, s: 2 }); const fl = z.y0 ?? G.boss?.floor ?? P.y; if (Math.abs(P.x - z.x) < z.w / 2 + 3 && P.y > fl - z.h && P.hp > 0) { hitP(z.dmg, z.x, { soft: z.k === 'bog', big: z.life < 3 && q < .25, burn: z.k === 'fire' }); if (z.k === 'bog') P.slowT = Math.max(P.slowT, .4); } }
  G.haz = G.haz.filter(z => z.t < z.tell + z.life && !(G.boss?.mode === 'dying'));
}
function drawHaz(t) {
  for (const z of G.haz) { const y = z.y0 ?? G.boss?.floor ?? P.y, x0 = z.x - z.w / 2, q = z.t - z.tell; if (q < 0) { g.globalAlpha = .35 + .3 * Math.sin(t * 24); g.fillStyle = { root: '#9ae06a', bog: '#b8e04a', fire: '#ff7a2e', dark: '#c06aff' }[z.k]; g.fillRect(rnd(x0), rnd(y - 3), rnd(z.w), 4); g.globalAlpha = .12; g.fillRect(rnd(x0), rnd(y - z.h), rnd(z.w), z.h); g.globalAlpha = 1; continue; }
    const k = Math.min(1, q * 8, (z.life - q) * 6); if (z.k === 'root') for (let i = 0; i < z.h * k; i++) { g.fillStyle = i % 6 === 5 ? '#a8c86a' : '#5a3a2a'; const w = (1 - i / z.h) * 9 + 2; g.fillRect(rnd(z.x + Math.sin(i * .16 + z.x) * 4 - w / 2), rnd(y - i), rnd(w), 1); }
    if (z.k === 'bog') { g.globalAlpha = .8 * k; for (let i = 0; i < z.w; i += 3) { g.fillStyle = i % 2 ? '#8aa83a' : '#6a8a2e'; g.fillRect(rnd(x0 + i), rnd(y - 3 - Math.sin(t * 4 + i) * 1.4), 3, 6); } g.globalAlpha = 1; if (R.chance(.2)) part(z.x + R.f(-.5, .5) * z.w, y - 3, '#c8e86a', 1, { v: 12, g: -40 }); }
    if (z.k === 'fire') add(() => { for (let i = 0; i < z.w; i += 6) { const h = (14 + Math.sin(t * 15 + i) * 8 + hash2(i, 4) * 16) * k; g.fillStyle = i % 4 ? '#ff6a1e' : '#ffc23e'; g.fillRect(rnd(x0 + i), rnd(y - h), 4, rnd(h)); } }); if (z.k === 'dark') add(() => { g.globalAlpha = .7 * k; for (const [w, c] of [[1, '#6a2ab0'], [.55, '#c06aff'], [.2, '#ffffff']]) { g.fillStyle = c; g.fillRect(rnd(z.x - z.w * w / 2), rnd(y - z.h * 2.4), rnd(z.w * w), rnd(z.h * 2.4)); } g.globalAlpha = 1; });
  }
}
function stepDepth(dt, edt) { stepHaz(edt); if (G.ally) stepAlly(G.ally, dt); }

/* ---- gems, materials and the forge ---- */
const GEM_MAX = 5, GEMS = { // c: colour; a: on weapon and ring; b: on everything else. Values are per tier.
  ruby: { n: 'Ruby', c: '#ff5a4a', a: ['burn', 6], b: ['hp', 3] }, sapphire: { n: 'Sapphire', c: '#5ab0ff', a: ['chill', 6], b: ['cdr', 1.5] }, topaz: { n: 'Topaz', c: '#ffe04a', a: ['shock', 5], b: ['aspd', 2] },
  emerald: { n: 'Emerald', c: '#5ad07a', a: ['poison', 6], b: ['regen', .15] }, amethyst: { n: 'Amethyst', c: '#b06aff', a: ['react', 10], b: ['react', 6] }, diamond: { n: 'Diamond', c: '#e8f8ff', a: ['cdmg', 7], b: ['crit', 1] },
};
const TIER = ['', 'Chipped', 'Rough', 'Cut', 'Fine', 'Flawless'], gemName = (id, t) => TIER[t] + ' ' + GEMS[id].n.toLowerCase(), gemStat = (id, t, slot) => { const [k, v] = GEMS[id][slot === 'weapon' || slot === 'ring' ? 'a' : 'b']; return [k, Math.round(v * t * 100) / 100]; };
const statText = (k, v) => '+' + v + (AFFIX[k][3] ? '% ' : ' ') + AFFIX[k][0], sockets = it => it.set || it.rar > 2 ? 2 : it.rar > 0 ? 1 : 0, gemsIn = it => (it.gems || []).filter(Boolean);
const MATS = { scrap: ['Scrap', '#b8bcc8'], ember: ['Ember dust', '#ff9a4a'], star: ['Starmetal', '#c8b8ff'] };
const addMat = (k, n) => { S.mats[k] = (S.mats[k] || 0) + n; }, addGem = (id, t) => { const k = id + t; S.gems[k] = (S.gems[k] || 0) + 1; }, gemList = () => Object.keys(S.gems).filter(k => S.gems[k] > 0).map(k => [k.slice(0, -1), +k.slice(-1), S.gems[k]]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
const gemTier = () => clamp(1 + Math.floor((ST?.ml || topLevel()) / 12), 1, 3), dropGem = (x, y, t = gemTier()) => drop('gem', x, y, { id: R.pick(Object.keys(GEMS)), tier: Math.min(GEM_MAX, t) });
const scrapOf = it => it.rar === 4 ? { ember: 5, star: 1 } : it.set ? { ember: 6 } : [{ scrap: 1 }, { scrap: 3 }, { scrap: 4, ember: 1 }, { scrap: 5, ember: 3 }][it.rar];
function breakDown(it) { // the gems come back, the legend is remembered
  const m = scrapOf(it); for (const k in m) addMat(k, m[k]); for (const q of gemsIn(it)) addGem(q[0], q[1]); if (it.pow && !S.known.includes(it.pow)) S.known.push(it.pow); S.bag = S.bag.filter(i => i !== it); return m;
}
function moveGems(from, to) { if (!from) return; const g0 = gemsIn(from); if (!g0.length) return; to.gems ??= []; from.gems = []; for (const q of g0) { if (gemsIn(to).length < sockets(to)) to.gems.push(q); else addGem(q[0], q[1]); } }
const asWorn = it => { const o = S.eq[it.slot]; return o && o !== it && !gemsIn(it).length && gemsIn(o).length ? { ...it, gems: gemsIn(o).slice(0, sockets(it)) } : it; };   // for comparing: your gems would move across
const tuneCost = it => ({ ember: 2 + (it.tn || 0), gold: Math.round(purse(it.il) * 1.5) }), imprintCost = it => ({ star: 1, gold: Math.round(purse(it.il) * 6) });
function tune(it, i) { const pool = Object.keys(AFFIX).filter(k => (!AFFIX[k][4] || AFFIX[k][4].includes(it.slot)) && !it.af.some(a => a[0] === k)), k = R.pick(pool), a = AFFIX[k], v = (a[1] + a[2] * Math.min(it.il, 60)) * R.f(.85, 1.3) * (1 + it.rar * .06); it.af[i] = [k, v < 5 ? Math.round(v * 10) / 10 : Math.round(v)]; it.tn = (it.tn || 0) + 1; it.ti = i; }
function depthKill(f) {
  if (R.chance(f.mini ? 1 : f.elite ? .22 : f.role ? .16 : .006)) dropGem(f.x, f.y - 10, gemTier() + (f.mini ? 1 : 0)); if (f.mini && R.chance(.5)) drop('star', f.x, f.y - 12); if (f.role) vowTick('role'); if (f.elite) { vowTick('elite'); addMat('ember', 1); } if (f.rival) rivalDown(f);
  if (f.role === 'cap') for (const q of near(f.x, f.y, 110)) { q.stun = Math.max(q.stun, 1.2); q.lead = 0; } allyKill(f);
}
function gemStats(a, it) { for (const [id, t] of gemsIn(it)) { const [k, v] = gemStat(id, t, it.slot); a[k] += v; } }
Object.assign(AFFIX, { react: ['reaction damage', 10, .4, 1, ['weapon', 'charm', 'helm', 'ring'], 'Volatile', 'of Mixtures'] });

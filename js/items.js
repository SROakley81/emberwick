// Loot, character stats and the saved hero.
let S = null;   // the current hero's save

const ATK_AT = l => 10 * 1.1 ** (l - 1), HP_AT = l => 9 * 1.085 ** (l - 1);
const XP_NEED = l => Math.round(120 * 1.14 ** (l - 1));
// Balance knobs. Foes stiffen between stage 3 and stage 11, which is where heroes used to run away with it.
// Shapes, gems, reactions and companions add power from stage 3 on; `deep` keeps foes level with that.
const deep = ml => clamp((ml - 3) * .042, 0, .75), tough = ml => clamp((ml - 3) / 8, 0, 1), foeHp = ml => (1 + .75 * tough(ml)) * (1 + deep(ml) * 1.35), foeDmg = ml => (1 + .6 * tough(ml) - .35 * clamp((ml - 16) / 16, 0, 1)) * (1 + deep(ml) * .3), bossHp = ml => (1 + .4 * tough(ml)) * (1 + deep(ml));
const LOOT = { chest: .25, hidden: .65, foe: .018, elite: .35, ambush: .5, beacon: .45 };   // chance of gear; secrets, quests and guardians always pay
let uidN = Date.now() % 1e9; const uid = () => ++uidN;

function makeItem(slot, il, rar, opt = {}) {
  slot = slot || R.weighted([['weapon', 3], ['helm', 2], ['armor', 2], ['boots', 2], ['ring', 1.4], ['charm', 1.4]]);
  const type = slot === 'weapon' ? CLASSES[S.cls].weapon : slot, it = { id: uid(), slot, type, il, rar, up: 0, af: [] };
  it.tier = clamp(Math.floor((il - 1) / 7), 0, 4);
  if (opt.set) { it.set = opt.set; it.name = SETS[opt.set].p[slot]; } else if (rar === 4) { const ks = Object.keys(LEGEND).filter(k => LEGEND[k][1] === slot); it.pow = opt.pow || R.pick(ks); it.name = LEGEND[it.pow][0]; }
  const rm = [1, 1.1, 1.22, 1.36, 1.5][rar];
  if (slot === 'weapon') it.atk = Math.round(ATK_AT(il) * rm * R.f(.94, 1.08));
  if (slot === 'helm' || slot === 'armor' || slot === 'boots') { it.hp = Math.round(HP_AT(il) * rm * R.f(.9, 1.1) * (slot === 'armor' ? 1.4 : 1)); it.arm = Math.round((4 + il * 1.6) * rm * (slot === 'armor' ? 1.5 : 1)); }
  if (slot === 'ring') it.atk = Math.max(1, Math.round(ATK_AT(il) * .12 * rm)); if (slot === 'charm') it.hp = Math.round(HP_AT(il) * .9 * rm);
  const pool = Object.keys(AFFIX).filter(k => !AFFIX[k][4] || AFFIX[k][4].includes(slot)); const n = [0, 1, 2, 3, 3][rar] + (rar && R.chance(.3) ? 1 : 0);
  for (let i = 0; i < n && pool.length; i++) { const k = pool.splice(Math.floor(R() * pool.length), 1)[0], a = AFFIX[k], v = (a[1] + a[2] * Math.min(il, 60)) * R.f(.75, 1.25) * (1 + rar * .06); it.af.push([k, v < 5 ? Math.round(v * 10) / 10 : Math.round(v)]); }
  if (!it.name) { const b = (BASES[type] || BASES[slot])[it.tier], a0 = it.af[0], a1 = it.af[1]; it.name = (a0 ? AFFIX[a0[0]][5] + ' ' : '') + b + (a1 ? ' ' + AFFIX[a1[0]][6] : ''); }
  return it;
}
function rollRarity(luck = 0, floor = 0) { const l = 1 + luck / 100; return Math.max(floor, R.weighted([[0, 46], [1, 34 * Math.sqrt(l)], [2, 14 * l], [3, 5 * l], [4, 1.3 * l]])); }
const itemColor = it => it.set ? SETS[it.set].c : it.pow ? '#ffa04a' : it.af.find(a => a[0] === 'burn') ? '#ff8a4a' : it.af.find(a => a[0] === 'chill') ? '#9adfff' : it.af.find(a => a[0] === 'poison') ? '#9ae06a' : it.af.find(a => a[0] === 'shock') ? '#fff07a' : [['#a8907a', '#b8bcc8', '#a8c0d8', '#d8c07a', '#e0d0f0'], ['#6a90c0', '#6aa0e0', '#7ab0f0', '#5a80d0', '#8ac0ff'], ['#d8b04a', '#e8c04a', '#f0d06a', '#e0a83a', '#ffe08a'], ['#a86ad8', '#b87ae8', '#9a5ad0', '#c08af0', '#d8a0ff']][Math.min(it.rar, 3)][it.tier];
const mainMul = it => 1 + it.up * .08;
const itemPrice = it => Math.round((14 + it.il * 9) * 1.055 ** it.il * [1, 1.8, 3.4, 7, 16][it.rar] * (1 + it.up * .25));
const upCost = it => Math.round((20 + it.il * 10) * 1.05 ** it.il * [1, 1.3, 1.7, 2.4, 3.4][it.rar] * 1.35 ** it.up);
const purse = il => Math.round((10 + il * 5) * 1.05 ** il);

function stats(s = S, eq = s.eq) {
  const C = CLASSES[s.cls], a = { atk: 0, hp: 0, crit: 0, cdmg: 0, aspd: 0, mspd: 0, leech: 0, armor: 0, cdr: 0, gold: 0, thorns: 0, regen: 0, burn: 0, chill: 0, shock: 0, poison: 0, luck: 0, react: 0 }, T = s.tal; let fa = 0, fh = 0, ar = 0; const pow = new Set();
  for (const k in eq) { const it = eq[k]; if (!it) continue; const m = mainMul(it); fa += (it.atk || 0) * m; fh += (it.hp || 0) * m; ar += (it.arm || 0) * m; for (const [n, v] of it.af) a[n] += v; gemStats(a, it); if (it.pow) pow.add(it.pow); }
  const sets = wornSets(eq); for (const k in sets) { if (sets[k] >= 2) for (const q in SETS[k].two) a[q] += SETS[k].two[q]; if (sets[k] >= 4) pow.add('set:' + k); } if (s.path) for (const k in PATHS[s.path].stat) a[k] += PATHS[s.path].stat[k]; if (s.rest > 1) a.hp += 10;
  a.atk += T.might * 6; a.hp += T.vigor * 7; a.aspd += T.quick * 3; a.mspd += T.quick * 2; a.crit += T.keen * 3; a.cdr += T.focus * 4; a.gold += T.luck * 8; a.luck += T.luck * 8;
  for (const k in s.pct) a[k] += s.pct[k]; if (s.elixir) for (const k in ELIXIRS[s.elixir][3]) a[k] += ELIXIRS[s.elixir][3][k];
  if (s.cls === 'druid') { a.hp += T.own * 2; a.regen += T.own * .15; } if (s.vowed) for (const k in s.vowed) a[k] += s.vowed[k]; if (s.pet) { const b = petBonus(s.pet, s); for (const k in b) a[k] += b[k]; }
  if (s.god) { const f = s.favour[s.god] || 0, per = GODS[s.god].per; for (const k in per) a[k] += per[k] * f; }
  if (s.soul >= 60) { a.hp += 8; a.regen += .5; } if (s.soul <= -60) { a.atk += 10; a.leech += .5; }
  if (pow.has('glass')) { a.atk += 45; } if (pow.has('midas')) a.gold += 100;
  const lv = s.lv - 1, atk = (fa || 6) * (1 + .04 * lv) * (1 + a.atk / 100);
  return { atk, hp: Math.round((90 + lv * 12 + fh) * C.hp * (1 + a.hp / 100) * (pow.has('glass') ? .75 : 1)), arm: ar + a.armor, crit: .05 + (C.crit || 0) + a.crit / 100, cdmg: 1.6 + a.cdmg / 100, aspd: 1 + a.aspd / 100, spd: 108 * C.spd * (1 + Math.min(a.mspd, 60) / 100), leech: a.leech / 100, cdr: Math.min(.6, a.cdr / 100), gold: 1 + a.gold / 100, luck: a.luck, thorns: a.thorns / 100, regen: a.regen / 100, burn: a.burn / 100, chill: a.chill / 100, shock: a.shock / 100, poison: a.poison / 100, react: a.react / 100, pow };
}
// one number for "is this better?"
function power(eq) { const t = stats(S, eq); return t.atk * t.aspd * (1 + Math.min(t.crit, 1) * (t.cdmg - 1)) * (1 + t.burn * .3 + t.chill * .2 + t.shock * .4 + t.poison * .3 + t.react * .12 + t.cdr * .4 + t.leech * 2) * 4 + t.hp * (1 + t.arm / 200) * (1 + t.regen * 6) * .55 + (t.pow.size * t.atk * .7); }
const better = it => power({ ...S.eq, [it.slot]: asWorn(it) }) - power(S.eq);

function newHero(cls, sex, hair, skin, name) {
  const s = S = { v: 2, path: null, petx: {}, setlog: {}, quests: {}, secrets: {}, trophies: {}, home: {}, petted: {}, outfit: null, rest: 0, grow: 1, id: 'h' + Date.now(), name, cls, sex, hair, skin, lv: 1, xp: 0, pts: 0, tal: { might: 0, vigor: 0, quick: 0, keen: 0, focus: 0, luck: 0, own: 0 }, sk: {}, load: [CLASSES[cls].skills[0][0], null, null], gold: 40, pots: 3, cap: 5, eq: {}, bag: [], done: {}, rlv: {}, pets: [], pet: null, tier: 0, at: 0, soul: 0, pct: {}, god: null, favour: {}, choice: {}, verdict: {}, elixir: null, bounty: null, kills: 0, deep: 0, won: null, shop: null, seed: Math.floor(R() * 1e6), time: 0, saved: Date.now() };
  upgrade(s); s.eq.weapon = makeItem('weapon', 1, 0); s.eq.armor = makeItem('armor', 1, 0); return s;
}
const look = (s = S) => ({ set: s.outfit === 'plain' ? undefined : s.outfit || fullSet(s), trim: s.path ? PATHS[s.path].c : undefined, cls: s.cls, sex: s.sex, hair: s.hair, skin: s.skin, soul: s.soul, armor: s.eq.armor && (s.eq.armor.rar || s.eq.armor.tier > 1) ? hex(mix(CLASSES[s.cls].col[0], itemColor(s.eq.armor), .5)) : undefined, helm: s.eq.helm ? itemColor(s.eq.helm) : undefined, boots: s.eq.boots ? itemColor(s.eq.boots) : undefined, w: s.eq.weapon });
const bossIdx = r => r * 4 + 3, beaten = r => !!S.done[bossIdx(r)], litCount = () => REGIONS.filter((_, r) => beaten(r)).length;
const regionOpen = r => !ROADS[r].length || ROADS[r].some(beaten);
const stageOpen = i => { const r = i >> 2, k = i & 3; return regionOpen(r) && (k === 0 || S.done[i] || (k < 3 ? !!S.done[r * 4] : !!(S.done[r * 4 + 1] || S.done[r * 4 + 2]))); };   // two paths, either leads to the boss
const regionLevel = r => S.rlv[r] ?? S.tier * 32 + litCount() * 4;
const stageLevel = i => regionLevel(i >> 2) + (i & 3) + 1;
const topLevel = () => Math.max(1, ...Object.keys(S.done).map(i => stageLevel(+i)));
function gainXp(n) { S.xp += Math.round(n); let up = 0; while (S.lv < 70 && S.xp >= XP_NEED(S.lv)) { S.xp -= XP_NEED(S.lv); S.lv++; S.pts++; up++; } if (up) { for (const k of skillsOf()) if (k[5] > 1 && k[5] <= S.lv && k[5] > S.lv - up) { const f = S.load.indexOf(null); if (f >= 0) S.load[f] = k[0]; } } return up; }
function addItem(it) { logSet(it); if (S.bag.length >= 48 && !it.set) { S.gold += Math.round(itemPrice(it) * .3); return false; } S.bag.push(it); return true; }
function equip(it) { const i = S.bag.indexOf(it), old = S.eq[it.slot]; if (i >= 0) S.bag.splice(i, 1); S.eq[it.slot] = it; if (old) { if (!gemsIn(it).length) moveGems(old, it); S.bag.push(old); } }
function applyFx(fx, il) { // moral choices and rewards; returns short notes on what happened
  const out = []; if (fx.soul) { S.soul = clamp(S.soul + fx.soul, -100, 100); out.push(fx.soul > 0 ? 'Grace +' + fx.soul : 'Sin +' + -fx.soul); }
  if (fx.gold) { const n = purse(il) * fx.gold; S.gold += n; out.push('+' + n + ' gold'); } if (fx.potion) { S.pots = Math.max(0, S.pots + fx.potion); out.push(fx.potion + ' potion'); }
  if (fx.set) { const it = setPiece(il + 1); addItem(it); out.push(it.name); } if (fx.item) { const it = makeItem(fx.slot, il + 1, fx.item); addItem(it); out.push(it.name); } if (fx.pct) for (const k in fx.pct) { S.pct[k] = Math.round(((S.pct[k] || 0) + fx.pct[k]) * 10) / 10; out.push('+' + fx.pct[k] + (AFFIX[k][3] ? '% ' : ' ') + AFFIX[k][0] + ' forever'); }
  return out;
}
const townMul = () => { const f = ST?.town && !ST.home ? fortune(ST.st.region) : 0; return f > 1 ? .8 : f > 0 ? .9 : f < -1 ? 1.2 : f < 0 ? 1.1 : 1; };
const priceMul = () => townMul() * soulMul(), soulMul = () => S.soul >= 25 ? .9 : S.soul <= -60 ? 1.35 : S.soul <= -25 ? 1.15 : 1;
function stockShop(il) { const f = ST?.town && !ST.home ? fortune(ST.st.region) : 0; S.shop = { il, items: Array.from({ length: f > 1 ? 8 : f < -1 ? 4 : 6 }, (_, i) => makeItem(i === 0 ? 'weapon' : null, il + R.i(0, 1), rollRarity(f > 1 ? 160 : 60, i < 2 ? f > 1 ? 2 : 1 : 0))) }; }

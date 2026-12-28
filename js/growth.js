// Class paths, gear sets, growing pets, town stories, mini-bosses and the cottage: the data and the rules behind them.

/* ---- class paths: chosen at level 8, one of two for each class ---- */
const PATH_LV = 8;
const PATHS = {
  // skills: [id, name, description, cooldown, damage multiplier, level]
  dawn: { cls: 'knight', n: 'Dawnguard', c: '#ffd66a', d: 'A shield for everyone else. Golden hammers and a dome that nothing gets through.', pas: '+12% health and steady healing', stat: { hp: 12, regen: .5 }, skills: [['hammer', 'Turning Hammers', 'Three golden hammers spiral out around you.', 8, 1.5, 8], ['aegis', 'Dawn Aegis', 'Nothing can hurt you for three seconds. Then the dome bursts.', 20, 5, 14]] },
  war: { cls: 'knight', n: 'Warbringer', c: '#ff5a4a', d: 'The angrier you get, the better this goes.', pas: 'Up to +40% damage as your health falls', skills: [['quake', 'Earthsplitter', 'Split the ground. Stone teeth race ahead of you.', 8, 2, 8], ['rage', 'Blood Rage', 'Eight seconds of faster, harder, thirstier swings.', 20, 0, 14]] },
  beast: { cls: 'ranger', n: 'Beastmaster', c: '#7ae0a0', d: 'Why fight alone? Your pet hits twice as hard, and it has friends.', pas: 'Your pet deals double damage', skills: [['stampede', 'Spirit Stampede', 'A herd of ghostly stags runs down everything ahead.', 9, 1.7, 8], ['pack', 'Call the Pack', 'Two spirit wolves hunt beside you.', 17, .9, 14]] },
  sky: { cls: 'ranger', n: 'Skyshot', c: '#7ac8ff', d: 'Every arrow is a small storm.', pas: '30% chance to loose a second arrow', skills: [['volt', 'Thunder Arrow', 'Lightning leaps from whoever it hits to six more.', 7, 2, 8], ['bow', 'Star Bow', 'A floating crystal bow shoots beside you for twelve seconds.', 18, .8, 14]] },
  pyro: { cls: 'mage', n: 'Pyromancer', c: '#ff7a2e', d: 'Set it alight. If that does not work, drop a meteor on it.', pas: 'Burning enemies take 20% more damage', skills: [['meteor', 'Meteor', 'A burning rock the size of a house. Aim is optional.', 11, 4.6, 8], ['dragon', 'Dragon of Cinders', 'A serpent of living fire weaves through your enemies.', 18, 1.5, 14]] },
  tempest: { cls: 'mage', n: 'Tempest', c: '#b08aff', d: 'The weather is you.', pas: 'Spells have a 25% chance to spark to another enemy', skills: [['orb', 'Ball Lightning', 'A slow, crackling sphere that zaps whatever it passes.', 9, .75, 8], ['cyclone', 'Cyclone', 'A wandering whirlwind sweeps enemies off their feet.', 18, .8, 14]] },
  night: { cls: 'rogue', n: 'Nightblade', c: '#a86aff', d: 'Quiet, patient, and standing right behind you.', pas: '+45% critical damage', stat: { cdmg: 45 }, skills: [['mark', 'Death Mark', 'Three skulls appear. A moment later, so does the damage.', 9, 4, 8], ['clones', 'Shadow Selves', 'Two of your shadows step out and join in.', 18, .8, 14]] },
  trick: { cls: 'rogue', n: 'Trickster', c: '#ffc93e', d: 'Luck is a weapon. Yours is loaded.', pas: '12% chance to dodge, and +20% gold', stat: { gold: 20 }, skills: [['dice', 'Loaded Dice', 'Three giant dice bounce ahead and explode for what they roll.', 8, 1, 8], ['coins', 'Golden Fountain', 'Coins burst upward and hit like hail. You keep some.', 16, .85, 14]] },
  necro: { cls: 'grave', n: 'Necromancer', c: '#9af0b0', d: 'Every enemy is a colleague you have not met yet.', pas: '20% of kills rise to fight for you', skills: [['golem', 'Bone Golem', 'A hulking golem of bones stomps in to help.', 18, 2.2, 8], ['bones', 'Bone Storm', 'Bones whirl around you for five seconds.', 15, .75, 14]] },
  reaper: { cls: 'grave', n: 'Reaper', c: '#5ad0c0', d: 'You are not angry. It is simply their time.', pas: '+35% damage to enemies below a third of their health', skills: [['reap', 'The Long Swing', 'A vast ghostly scythe. Weak enemies simply end.', 9, 3, 8], ['veil', 'Veilwalk', 'Become a wraith for three seconds. Pass through them. They will feel it.', 17, 1.3, 14]] },
  seraph: { cls: 'priest', n: 'Seraph', c: '#fff0b0', d: 'More wings, more light, fewer questions.', pas: 'All healing is 35% stronger', skills: [['lances', 'Lances of Dawn', 'Eight spears of light gather overhead, then choose.', 9, 1.4, 8], ['doom', 'Judgement', 'A pillar of sunlight walks across the battlefield.', 20, 1.7, 14]] },
  inq: { cls: 'priest', n: 'Inquisitor', c: '#ff9a5a', d: 'The demons are the ones who pray when you arrive.', pas: '+15% chance to burn and +8% damage', stat: { burn: 15, atk: 8 }, skills: [['chains', 'Chains of Light', 'Bind up to five enemies and drag them to you.', 9, 1.8, 8], ['censer', 'Burning Censer', 'Swing a holy censer in a ring of fire for eight seconds.', 17, .85, 14]] },
};
const pathsOf = cls => Object.keys(PATHS).filter(k => PATHS[k].cls === cls);
const skillsOf = (s = S) => CLASSES[s.cls].skills.map((k, i) => [...k, SKILL_LV[i]]).concat(s.path ? PATHS[s.path].skills : []);
const canPath = () => S.lv >= PATH_LV && !S.path;
function choosePath(id) { // also used to change path; old path spells leave the buttons and their ranks come back as points
  if (S.path) for (const k of PATHS[S.path].skills) { const r = S.sk[k[0]] || 1; S.pts += r - 1; delete S.sk[k[0]]; S.load = S.load.map(x => x === k[0] ? null : x); }
  S.path = id; for (const k of PATHS[id].skills) if (S.lv >= k[5] && S.load.includes(null)) S.load[S.load.indexOf(null)] = k[0]; if (!S.load.some(Boolean)) S.load[0] = CLASSES[S.cls].skills[0][0];
}

/* ---- gear sets: four pieces each, one set for every region ---- */
const SETS = {
  wood: { n: 'Warden of the Wood', c: '#7ad05a', region: 0, ex: 'charm', p: { helm: 'Warden\'s Antlers', armor: 'Coat of Leaves', boots: 'Mossfoot Boots', charm: 'Acorn of the Warden' }, two: { hp: 12, regen: .4 }, four: 'Being hit makes thorny roots burst around you.' },
  fen: { n: 'Croakskin Motley', c: '#b8d84a', region: 1, ex: 'ring', p: { helm: 'Froggish Hood', armor: 'Croakskin Jacket', boots: 'Webbed Waders', ring: 'Ring of Ribbits' }, two: { mspd: 10, poison: 12 }, four: 'Your dashes leave clouds of swamp gas.' },
  mine: { n: 'Deepdelver\'s Lantern', c: '#6ae8f0', region: 2, ex: 'charm', p: { helm: 'Crystal Circlet', armor: 'Geode Plate', boots: 'Shaftwalkers', charm: 'The Deep Lantern' }, two: { cdr: 9, armor: 15 }, four: 'Casting a spell also throws a spray of crystals.' },
  ruin: { n: 'Beetle King\'s Regalia', c: '#ffc24a', region: 3, ex: 'ring', p: { helm: 'Sunken Nemes', armor: 'Gilded Collar', boots: 'Tomb Sandals', ring: 'Scarab Signet' }, two: { gold: 40, crit: 6 }, four: 'Every fifth attack calls a sunbeam onto an enemy.' },
  ice: { n: 'Rimewalker', c: '#a8e4ff', region: 4, ex: 'weapon', p: { helm: 'Rimehorn Helm', armor: 'Wolf-fur Mantle', boots: 'Snowstep Boots', weapon: 'Winter\'s Promise' }, two: { atk: 10, chill: 12 }, four: 'Your dash ends in a ring of frost.' },
  sea: { n: 'Tidecaller', c: '#5ac8d8', region: 5, ex: 'charm', p: { helm: 'Pearl Diadem', armor: 'Kelpweave Robe', boots: 'Tidewalkers', charm: 'Heart of the Bay' }, two: { hp: 10, leech: .8 }, four: 'Every fourth attack sends out a crashing wave.' },
  forge: { n: 'Vorgath\'s Own', c: '#ff6a3a', region: 6, ex: 'weapon', p: { helm: 'Horns of Vorgath', armor: 'Cinderplate', boots: 'Hoofs of the Pit', weapon: 'Vorgath\'s Regret' }, two: { atk: 14 }, four: 'Enemies you kill explode.' },
  keep: { n: 'Vestments of Morning', c: '#ffe9a0', region: 7, ex: 'ring', p: { helm: 'Halo of Morning', armor: 'Daybreak Vestment', boots: 'First-Light Steps', ring: 'Band of Sunrise' }, two: { crit: 6, hp: 10 }, four: 'Every nine seconds, pillars of dawn strike nearby enemies and heal you.' },
};
const setOfRegion = r => Object.keys(SETS).find(k => SETS[k].region === r);
const wornSets = (eq = S.eq) => { const n = {}; for (const k in eq) if (eq[k]?.set) n[eq[k].set] = (n[eq[k].set] || 0) + 1; return n; };
const fullSet = (s = S) => { const n = wornSets(s.eq); return Object.keys(n).find(k => n[k] >= 4); };
const setSeen = k => S.setlog?.[k]?.length || 0;
// a piece you have never found comes first
function setPiece(il, r = ST?.st.region ?? 0) { const k = setOfRegion(r), all = Object.keys(SETS[k].p), miss = all.filter(s => !(S.setlog[k] || []).includes(s)), slot = R.pick(miss.length ? miss : all); return makeItem(slot, il, 3, { set: k }); }
function logSet(it) { if (!it.set) return; const l = S.setlog[it.set] ??= []; if (!l.includes(it.slot)) { l.push(it.slot); if (l.length === 4) UI.toast(SETS[it.set].n + ' complete. Its look is now in your wardrobe at home.'); } }
const rarCol = it => it.set ? SETS[it.set].c : RAR[it.rar][1];
const rarName = it => it.set ? 'Set' : RAR[it.rar][0];
const reforgeCost = (it, il) => Math.round(purse(il) * 7);
function reforge(it, il) { // lifts an old set piece to a new level, keeping its rolls and upgrades
  const a = ATK_AT(il) / ATK_AT(it.il), h = HP_AT(il) / HP_AT(it.il); if (it.atk) it.atk = Math.round(it.atk * a); if (it.hp) it.hp = Math.round(it.hp * h); if (it.arm) it.arm = Math.round(it.arm * (4 + il * 1.6) / (4 + it.il * 1.6));
  it.af = it.af.map(([k, v]) => { const f = AFFIX[k], q = v * (f[1] + f[2] * Math.min(il, 60)) / (f[1] + f[2] * Math.min(it.il, 60)); return [k, q < 5 ? Math.round(q * 10) / 10 : Math.round(q)]; }); it.il = il; it.tier = clamp(Math.floor((il - 1) / 7), 0, 4);
}

/* ---- pets that grow: a trick at level 5, a new form at level 10 ---- */
const PET_MAX = 20, TRICK_LV = 5, EVO_LV = 10;
const PET_GROW = {
  fox: { evo: 'Three-tailed kitsune', trick: 'Foxfire', td: 'Sends three hungry blue flames after your enemies.', cd: 7 },
  frog: { evo: 'Monsoon king', trick: 'Belly Flop', td: 'Leaps up and lands on an enemy in a splash of poison.', cd: 8 },
  moth: { evo: 'Moon moth', trick: 'Dazzle', td: 'A flash of moonlight stuns every enemy nearby.', cd: 10 },
  cat: { evo: 'Sun lion', trick: 'Pounce', td: 'Bounces between enemies, clawing five times.', cd: 7 },
  owl: { evo: 'Blizzard griffin', trick: 'Whiteout', td: 'Bursts into a ring of freezing feathers.', cd: 8 },
  turtle: { evo: 'Reef elder', trick: 'Bubble', td: 'Wraps you in a bubble that swallows one hit.', cd: 13 },
  pup: { evo: 'Three-headed hound', trick: 'Howl of the Pit', td: 'Fire erupts around it, and you hit 25% harder for five seconds.', cd: 11 },
  garg: { evo: 'Cathedral drake', trick: 'Stone Drop', td: 'Turns to stone in mid-air and crashes down.', cd: 9 },
};
const petNeed = l => 6 + l * 3, petXpFor = l => { let n = 0; for (let i = 1; i < l; i++) n += petNeed(i); return n; };
const petLevel = (id, s = S) => { let x = s.petx?.[id] || 0, l = 1; while (l < PET_MAX && x >= petNeed(l)) { x -= petNeed(l); l++; } return l; };
const petPart = id => { const l = petLevel(id); return l >= PET_MAX ? 1 : ((S.petx[id] || 0) - petXpFor(l)) / petNeed(l); };
const petEvolved = (id, s = S) => petLevel(id, s) >= EVO_LV, petKind = id => petEvolved(id) ? PET_GROW[id].evo : PETS[id].kind;
const petBonus = (id, s = S) => { const l = petLevel(id, s), o = {}; for (const k in PETS[id].bonus) o[k] = Math.round(PETS[id].bonus[k] * (1 + .05 * (l - 1)) * 10) / 10; return o; };
const bonusText = o => Object.entries(o).map(([k, v]) => k === 'luck' ? '+' + v + '% loot luck' : '+' + v + (AFFIX[k][3] ? '% ' : ' ') + AFFIX[k][0]).join(', ');
const petMul = id => (1 + .08 * (petLevel(id) - 1)) * (petEvolved(id) ? 1.25 : 1) * (S.path === 'beast' ? 2 : 1);
function petXp(n) { // the pet beside you learns fastest; the ones at home still learn a little
  for (const id of S.pets) { const on = id === S.pet, a = petLevel(id); S.petx[id] = Math.min(petXpFor(PET_MAX), (S.petx[id] || 0) + n * (on ? 1 : S.home?.pond ? .5 : .25)); const b = petLevel(id); if (b === a) continue; if (!on || !G.pet) continue; petGrew(id, a, b); }
}
function petGrew(id, a, b) {
  const p = PETS[id], m = G.pet, e = PET_GROW[id]; G.T = stats(); Sound.play('level'); fx('ring', m.x, m.y - 8, .6, { r: 40, c: p.c }); part(m.x, m.y - 8, [p.c, '#ffffff', '#ffe27a'], 26, { v: 110, up: 40, glow: 1 });
  if (a < EVO_LV && b >= EVO_LV) { G.banner = { a: p.n + ' evolves', b: e.evo, t: 0 }; Sound.play('rare'); shake(4); fx('sunring', m.x, m.y, 1, { r: 110, c: p.c }); fx('pillar', m.x, m.y, 1, { c: p.c }); part(m.x, m.y - 10, ['#ffffff', p.c], 60, { v: 190, glow: 1, life: 1 }); m.evo = 1; }
  else if (a < TRICK_LV && b >= TRICK_LV) UI.toast(p.n + ' learned a trick: ' + e.trick + '.'); else text(m.x, m.y - 24, 'LV' + b, '#ffe27a', 1);
}

/* ---- mini-bosses: one lives in a hidden lair in each region, and sometimes they go for a walk ---- */
const MINIS = [
  { id: 'boar', n: 'Old Splitbark', shot: 'spore', d: 'A tuskling who ate a tree and won.' }, { id: 'toad', n: 'Duke Gulp', shot: 'spit', d: 'He demands a tribute of flies.' }, { id: 'shellback', n: 'The Tollkeeper', shot: 'shard', d: 'Pay the toll. The toll is you.' }, { id: 'mummy', n: 'Vizier Unwrapped', shot: 'orb', d: 'Still doing the paperwork.' },
  { id: 'yetling', n: 'Grandmother Snow', shot: 'snow', d: 'She only wants you to stay for dinner.' }, { id: 'crab', n: 'Clawdius Rex', shot: 'orb', d: 'He has pinched every king of the bay.' }, { id: 'fiend', n: 'Baron Scald', shot: 'fire', d: 'Vorgath\'s cousin. Nobody invited him.' }, { id: 'forgeknight', n: 'Sir Hollow', shot: 'dark', d: 'The armour is empty. It has not noticed.' },
];
function mkMini(r, x, y, roam) { const d = MINIS[r], f = mkFoe(d.id, x, y, { elite: true }), k = roam ? 2.6 : 3.5; f.mini = d; f.mr = r; f.roam = roam; f.sc = 1.9; f.w *= 1.45; f.h *= 1.45; f.hp = f.max = f.max * k; f.dmg *= .95; f.sp = 2.5; return f; }
function stepMini(f, dt) {
  const D = Math.hypot(P.x - f.x, P.y - f.y); if (!f.met && D < 190) { f.met = 1; G.banner = { a: f.mini.n, b: f.mini.d, t: 0, boss: 1 }; Sound.play('roar'); shake(4); } if (!f.met || P.hp <= 0) return;
  if ((f.sp -= dt) > 0) return; f.sp = R.f(3, 4.2); fx('alert', f.x, f.y - f.h - 10, .5, { big: 1 }); Sound.play('warn'); const k = f.sk = ((f.sk ?? R.i(0, 2)) + 1) % 3;
  after(.5, () => {
    if (f.dead) return; if (k === 0) { for (let i = 0; i < 9; i++) foeShot(f.mini.shot, f.x, f.y - f.h * .6, i / 9 * TAU, f.dmg * .6); Sound.play('cast'); }
    if (k === 1) for (let i = -1; i <= 1; i++) { const x = P.x + i * 46, y = groundAt(x, P.y - 20); fx('warnline', x, y, .6, { w: 20 }); after(.6, () => { if (f.dead) return; fx('erupt', x, y, .5, { c: SHOTS[f.mini.shot].c, dmg: f.dmg * .8 }); Sound.play('boom'); shake(3); }); }
    if (k === 2 && G.foes.length < 26) for (const s of [-1, 1]) mkFoe(R.pick(G.reg.foes), clamp(f.x + s * 40, 40, G.L.w * TS - 40), f.y - 6, { portal: 1, elite: false });
  });
}
function miniDown(f) {
  shake(9); G.slow = .5; fx('sunring', f.x, f.y, .9, { r: 140, c: '#ffb04a' }); Sound.play('rare'); drop('item', f.x, f.y - 14, { it: setPiece(ST.ml + 1) }); drop('item', f.x + 12, f.y - 14, { it: makeItem(null, ST.ml + 1, rollRarity(G.T.luck + 120, 2)) }); drop('potion', f.x, f.y - 10); for (let i = 0; i < 12; i++) drop('coin', f.x, f.y - 12, { v: purse(ST.ml) * .2 });
  if (f.rival) return; const k = 'm' + f.mr; if (!S.trophies[k]) UI.toast('New trophy for your wall: ' + f.mini.n + '.'); S.trophies[k] = (S.trophies[k] || 0) + 1; if (G.outer) { const x = clamp(f.x, 60, G.L.w * TS - 60); G.ents.push({ k: 'chest', x, y: groundAt(x, f.y - 20), good: 1, vault: 1, seed: 0 }); }
}

/* ---- secrets: a shimmering crack on every road, leading somewhere else for a while ---- */
const secretKey = i => i + ':' + S.tier;
const VAULT_NAME = { hoard: 'A forgotten hoard', trial: 'The spiked gallery', lair: 'Somebody\'s lair' };
function placeRift() { // sits beside something you can already reach
  const { st, idx, opt } = ST; if (idx == null || opt.floor || st.mode === 'boss' || S.secrets[secretKey(idx)]) return;
  const at = G.L.ents.filter(e => /^(prop|pot|crate|chest|foe)$/.test(e.k) && (e.k !== 'foe' || !/fly|dive|swim|jelly/.test(FOES[e.id].ai)) && Math.abs(e.x - P.x) + Math.abs(e.y - P.y) > 260 && G.L.solid(Math.floor(e.x / TS), Math.floor(e.y / TS) ) && G.L.get(Math.floor(e.x / TS), Math.floor(e.y / TS) - 1) === E_ && G.L.get(Math.floor(e.x / TS), Math.floor(e.y / TS) - 2) === E_ && Math.abs(e.x - G.L.goal[0] * TS) > 80); if (!at.length) return;
  const e = at[Math.floor(hash2(S.seed + idx * 31, S.tier + 5) * at.length)]; G.ents.push({ k: 'rift', x: e.x, y: e.y, seed: 0, kind: st.i === 1 ? 'lair' : hash2(S.seed + idx, 8) < .5 ? 'hoard' : 'trial' });
}
const riftSight = () => S.home.scope ? 210 : 105;
function roamer() { if (ST.idx == null && !ST.opt.floor || ST.st.mode === 'boss' || !R.chance(.14)) return; const c = G.foes.filter(f => Math.abs(f.x - P.x) + Math.abs(f.y - P.y) > 400 && !/fly|dive|swim|jelly/.test(f.ai)); if (!c.length) return; const f = R.pick(c); G.foes.splice(G.foes.indexOf(f), 1); mkMini(ST.st.region, f.x, f.y, 1); }
function enterVault(e) { // the road waits, frozen, while you look around
  const outer = { G: { ...G }, ST, P, e }, hp = P.hp / G.T.hp; e.used = 1; startStage({ mode: 'vault', vault: e.kind, region: ST.st.region, i: 0, name: VAULT_NAME[e.kind] }, ST.ml + 1, { seed: S.seed + ST.idx * 77 }); G.outer = outer; P.hp = G.T.hp * hp; ST.revive = outer.ST.revive; Save.now();
}
function leaveVault() {
  const o = G.outer, inn = ST; if (o.ST.idx != null) S.secrets[secretKey(o.ST.idx)] = 1; const hp = P.hp / G.T.hp; for (const d of G.drops) take(d); Object.assign(G, o.G); G.outer = null; ST = o.ST; P = o.P; G.T = stats(); P.hp = Math.max(1, G.T.hp * hp); P.inv = 1.5; for (const k of ['gold', 'xp', 'kills']) ST[k] += inn[k]; ST.items.push(...inn.items); ST.revive = inn.revive; IN.hit = {}; callPet(); G.paused = false; UI.enter(); fit(); camSnap();
  const q = G.reg.tune; Sound.start({ ...q, drive: q.drive }); Save.now();
}
function genVault(r, reg, st) {
  const t = st.vault, W = t === 'trial' ? 62 : 38, H = 26, L = new Level(W, H), g = 21; L.roof = true; L.pit = false; if (reg.water) L.swim = 1; L.fill(0, 0, W, 5, SOLID); L.fill(0, 0, 2, H, SOLID); L.fill(W - 2, 0, 2, H, SOLID); L.fill(0, g, W, H - g, SOLID); L.start = [4, g]; L.goal = [W - 5, g]; L.add('exit', 3, g);
  for (let x = 5; x < W - 3; x += r.i(4, 7)) L.add('prop', x, g, { id: r.pick(reg.props), back: 1 });
  if (t === 'hoard') { L.fill(9, 17, 5, 1, PLAT); L.fill(24, 17, 5, 1, PLAT); L.fill(16, 14, 6, 1, PLAT); for (let i = 0; i < 26; i++) L.add('coin', 7 + i, i % 2 ? 19 : 18); for (const [x, y] of [[11, 16], [26, 16]]) for (let i = -1; i < 2; i++) L.add('coin', x + i, y - 1); L.add('chest', 19, 14, { good: 1, vault: 1 }); L.add('chest', 30, g, {}); L.add('chest', 33, g, {}); for (const x of [14, 22, 27]) L.add('pot', x, g); }
  if (t === 'lair') { if (!L.swim) { L.fill(8, 17, 5, 1, PLAT); L.fill(25, 17, 5, 1, PLAT); } L.add('mini', 26, g); }
  if (t === 'trial') { let x = 9; L.fill(x, g, 44, 1, SOLID); for (let i = x; i < 53; i++) L.set(i, g - 1, SPIKE); let y = 18, n = 0; x = 8; while (x < 48) { const w = r.i(2, 4), k = n++ % 3; L.fill(x, y, w, 1, k === 1 ? CRUMB : PLAT); if (n % 2) L.add('coin', x + 1, y - 2); if (n % 3 === 0) L.add('foe', x + 1, y - 3, { id: r.pick(reg.foes.filter(q => /fly|dive|swim|jelly/.test(FOES[q].ai)).concat(reg.foes[0])) }); x += w + r.i(2, 3); y = clamp(y + r.i(-2, 2), 11, 18); } L.fill(50, 18, 3, 1, PLAT); L.add('chest', 56, g, { good: 1, vault: 1 }); L.add('chest', 58, g, { good: 1 }); for (let i = 0; i < 5; i++) L.add('coin', 54 + i, 18); L.add('exit', 55, g); }
  return L;
}

/* ---- town stories: find something, settle something, then decide something ---- */
const STORIES = [
  { n: 'Pell', look: { sex: 'f', hair: '#c86a2e', skin: '#f0c49a', col: ['#5a8ac0', '#ffd66a'] }, title: 'The lamplighter\'s kid', open: '"My da went up the Lantern Road to light the lamps. That was nine days ago. He never goes anywhere without his pole. Will you look?"', find: 'a lamplighter\'s pole', got: 'The pole leans against a rock, dry and undamaged. Somebody put it down on purpose.', kill: ['bat', 8], mid: '"That\'s his! But then where...? The bats took his hat, everybody saw. Get it back from them. Please."',
    end: 'Inside the hat is a note. "I was frightened, so I kept walking. Tell her I am sorry." Pell looks up at you.', good: ['Read it to her', 'She is quiet for a long time. Then: "He\'s alive, though." She takes the pole and lights the first lamp herself.', { soul: 12, set: 1 }], bad: ['Say he died a hero, and owed you', 'She empties her money box into your hands. It is mostly buttons, and a deed to a silver lamp.', { soul: -14, gold: 9 }], after: { good: '"I\'ve done the whole street tonight. Look!"', bad: '"I put flowers on the road for him. You\'re welcome to come, next time."' }, folk: { good: 'Pell lights our lamps now. She waves at you, have you noticed?', bad: 'That child sold her lamp to pay you. We all know it.' } },
  { n: 'Old Gant', look: { sex: 'm', hair: '#d8d0c8', skin: '#c08a64', col: ['#5a7a5a', '#c8a86a'] }, title: 'The eel that knew his name', open: '"Forty years I\'ve fished the Fen. Last week I lost my father\'s bell off the Stilt Walk, and since then something down there says my name at night. In my father\'s voice."', find: 'a fishing bell', got: 'The bell is hung neatly on a reed, just above the waterline. It is still swinging.', kill: ['toad', 8], mid: '"You found it. Now the toads have started saying my name too. I\'m old. I\'d like one night\'s sleep."',
    end: 'That night the voice comes again, soft, from under the boards. "Gant. Come down. I have kept your place." He looks at you, then at the water.', good: ['Ring the bell and sit with him', 'You ring until sunrise. Near dawn, the voice says "good lad", and does not speak again.', { soul: 12, set: 1 }], bad: ['Let him go down', 'The water closes without a sound. His boat, his nets and his savings are on the jetty.', { soul: -16, gold: 11 }], after: { good: '"Slept till noon. NOON. Have an eel."', bad: '' }, folk: { good: 'Gant is whistling again. We preferred the ghost, honestly.', bad: 'Nobody has seen Gant. You were the last with him, weren\'t you?' } },
  { n: 'Dorrit', art: ['man', '#c98a4a', '#5a7a9a', 'pick'], title: 'A kobold with references', open: '"Yes, I\'m a kobold. Yes, I want a job at the mine. The FRONT of the mine, with a hat. I had a brass work token, and some comedian threw it down the Lamplit Shaft."', find: 'a brass work token', got: 'It says "DORRIT, DIGGER, FIRST CLASS". She has polished it a great deal.', kill: ['slimeblue', 8], mid: '"There it is! Now the foreman says gels in the tunnels are \'my lot\'. They are jelly. I am not jelly. Clear them out and he will have to talk to me."',
    end: 'The foreman folds his arms. "Give me your word this one\'s safe, and she starts tomorrow. Or there\'s a bounty on kobolds. Your choice."', good: ['Vouch for her', 'She gets a hat. It is too big. She will never take it off.', { soul: 12, set: 1 }], bad: ['Collect the bounty', 'She does not run. "I had references," she says, as they lead her out.', { soul: -16, gold: 11 }], after: { good: '"Assistant to the deputy foreman! I have a DESK. It\'s a rock."', bad: '' }, folk: { good: 'Best digger we ever had, that Dorrit. Talks to the walls. They answer.', bad: 'The kobold had a token and everything. I keep thinking about the hat.' } },
  { n: 'Cook Amsa', look: { sex: 'f', hair: '#2a2030', skin: '#a8704e', col: ['#e8dcc0', '#d8734a'] }, title: 'The three-hundred-year loaf', open: '"My sourdough is three hundred years old. OLDER THAN THE KING. Beetles rolled the jar away up the Sandstorm Pass, and this town has eaten flatbread for a month."', find: 'a bubbling clay jar', got: 'The jar burps at you. It smells wonderful. It may be aware of you.', kill: ['scarab', 8], mid: '"BABY! Oh, he\'s hungry. The scarabs will be back for him. They have a taste for him now. Teach them some manners."',
    end: 'A thin man in funeral silk stops you outside. "His Majesty has not tasted bread in three centuries. He will pay a king\'s price for the jar."', good: ['Bring it home to Amsa', 'She bakes until midnight. The whole town eats in the street. She names the first loaf after you.', { soul: 10, set: 1 }], bad: ['Sell it to the dead', 'The gold is stamped with a face you will soon have to fight. Amsa stops cooking.', { soul: -12, gold: 14 }], after: { good: '"Eat! EAT! You are bones! Take two!"', bad: '"No bread today. No bread tomorrow. Next, please."' }, folk: { good: 'There is bread again. Real bread! I cried on it.', bad: 'Flatbread. Again. Thank you SO much.' } },
  { n: 'Runa', look: { sex: 'f', hair: '#e8d8b0', skin: '#f0c8a4', col: ['#7a5a4a', '#a8c8e8'] }, title: 'The wolf at the woodpile', open: '"My husband went out for firewood the night the beacon died. Since then a big grey wolf sleeps by our woodpile. It lost its collar on the Glasswalk. I want to see that collar."', find: 'a silver wedding band', got: 'It is threaded on a strip of leather, chewed at the edges. The engraving says "Runa, always".', kill: ['wolf', 8], mid: 'She turns the ring over for a long time. "The pack wants him to run with them. He won\'t go. They\'ll kill him for it. Help him. Help... it."',
    end: 'The grey wolf lies down at your feet. Wick\'s light could burn the curse out of him. It would hurt. A pelt like that is also worth a fortune.', good: ['Burn out the curse', 'It takes until morning. A tired man sits up in the snow and says, "I forgot the firewood."', { soul: 14, set: 1 }], bad: ['Take the pelt', 'It is the finest pelt in the mountains. You tell Runa he ran.', { soul: -18, gold: 13 }], after: { good: '"He still turns round three times before he sits down. I don\'t mind."', bad: '"He ran, you said. Then why does the woodpile look so empty?"' }, folk: { good: 'Runa\'s husband is back! Eats like a, well.', bad: 'Nice coat you sold in the market. Very grey.' } },
  { n: 'Ondine', look: { sex: 'f', hair: '#5a7ad0', skin: '#d8a07a', col: ['#3a8a9a', '#ffd0c0'] }, title: 'Mail from the deep', open: '"My brother works the salvage bells. He writes every week, in a bottle. The currents are wrong now, and it\'s been six weeks. It must be out in the Kelp Descent somewhere."', find: 'a letter in a bottle', got: 'The wax is unbroken. Something round and heavy rolls about inside, next to the paper.', kill: ['piranha', 8], mid: '"That\'s his seal! But look at the glass, all bitten. The gnashers are eating the mail! Please, thin them out. Then we\'ll open it together."',
    end: 'You see it before she does. The letter ends in the middle of a word. Wrapped with it is a pearl as big as a fist: "for Ondine\'s house, so she never has to dive".', good: ['Give her both, and stay a while', 'You read it aloud, twice. She buys the house with the blue door, and hangs his bell over it.', { soul: 12, set: 1 }], bad: ['Pocket the pearl', '"Just the letter," you say. She thanks you. That is the worst part.', { soul: -16, gold: 13 }], after: { good: '"The bell rings when the tide turns. I like to think he\'s being rude about the house."', bad: '"I\'ll dive again next season. The rent, you know. Thank you for finding his letter."' }, folk: { good: 'You did right by Ondine. The blue door is always open to you.', bad: 'Pearls that size don\'t turn up in the market every day. Funny, that.' } },
  { n: 'Azmo', look: { sex: 'm', hair: '#8a2a2e', skin: '#d8604a', col: ['#e8e0cc', '#8a5a3c'] }, title: 'The baker\'s hat', open: 'The baker\'s hat is very tall, and slightly on fire. "I am a normal human man," he says. "I lost my normal human horn... BRUSH. My brush. On the Causeway. Say nothing to the priests."', find: 'a horn file', got: 'It is a file for horns. It has "AZMO" on the handle, and flour on everything.', kill: ['imp', 8], mid: '"Ah, my brush. Listen. The imps know me from before. They say, come home to the Pits or we tell everyone. I only want to make buns. Could you...?"',
    end: 'Mother Calla catches your sleeve outside the chapel. "The baker. Is he what I think he is?" There is a purse in her other hand.', good: ['"He is the baker."', 'She looks at you, then at the queue outside his shop. "So he is," she says, and joins it.', { soul: 14, set: 1 }], bad: ['Tell her everything', 'He goes quietly. He asks them to take the buns out in ten minutes.', { soul: -18, gold: 14 }], after: { good: '"For you! A cinnamon horn. BUN. Cinnamon bun."', bad: '' }, folk: { good: 'Have you tried the cinnamon horns? He insists on calling them buns.', bad: 'The bakery burned down. Nobody had lit the oven.' } },
  { n: 'Little Ash', art: ['ghost', '#b8c0f0'], title: 'The girl who keeps the candles', open: '"I light the candles here. I have done it every night since the big dark came in. I can\'t find Mister Buttons, though. I dropped him on the bridge when I... when I fell asleep."', find: 'a rag bear with one eye', got: 'The bear is singed at the edges. Somebody has mended him very carefully, with a grown-up\'s stitches.', kill: ['shade', 8], mid: '"Mister Buttons! He says the shades were mean to him. They\'re mean to me too. They say I\'m one of them. I\'m not, am I?"',
    end: 'She already knows. She holds the bear very tight. "Is it nice, where the light goes?" Beside you, Wick has gone small and quiet. A soul like hers would burn for ever.', good: ['Walk her to the light', 'She holds your hand up to the last step. The candles stay lit all by themselves, and they are lit still.', { soul: 18, set: 1, pct: { hp: 3 } }], bad: ['Feed her to the flame', 'Wick burns brighter than it has in years. It will not look at you.', { soul: -25, pct: { atk: 5 } }], after: { good: '', bad: '' }, folk: { good: 'The candles light themselves now. We say goodnight to them.', bad: 'It is so dark without her. What did you do?' } },
];
const story = r => S.quests[r] || null;
const storyLine = r => { const q = S.quests[r], s = STORIES[r]; return !q ? '' : q.end ? (s[q.end][0].replace(/"/g, '') + '.') : q.st === 0 ? 'Find ' + s.find + ' on ' + STAGES[r * 4].name + '.' : q.st === 1 ? 'Go back to ' + s.n + ' in ' + TOWNS[r][0] + '.' : q.st === 2 ? 'Defeat ' + FOES[s.kill[0]].n + ': ' + Math.min(q.n, s.kill[1]) + ' of ' + s.kill[1] + '. They live in ' + REGIONS.filter(x => x.foes.includes(s.kill[0])).map(x => x.name).join(' and ') + '.' : 'Go back to ' + s.n + ' in ' + TOWNS[r][0] + '.'; };
const storyWaits = r => { const q = S.quests[r]; return !q || q.st === 1 || q.st === 3; };
function storyKill(id) { for (const r in S.quests) { const q = S.quests[r], k = STORIES[r].kill; if (q.end || q.st !== 2 || k[0] !== id) continue; if (++q.n >= k[1]) { q.st = 3; UI.toast('That is enough of them. Go back to ' + STORIES[r].n + ' in ' + TOWNS[r][0] + '.'); Sound.play('rare'); } } }
const storyGone = r => S.quests[r]?.end && !STORIES[r].after[S.quests[r].end];

/* ---- the cottage ---- */
const HOME = {
  garden: ['Kitchen garden', 'A potion or an elixir ripens each time you clear a stage.', 10], kitchen: ['Proper kitchen', 'Resting also gives +10% health, and twice the bonus experience.', 14], pond: ['Lily pond', 'Pets that stay at home learn twice as fast.', 16], scope: ['Brass telescope', 'Secret places glow from much further away.', 20], statue: ['A statue of you', 'It does nothing at all. It is magnificent.', 40],
};
const homeOpen = () => S.tier > 0 || litCount() > 0;
function genHome(r, reg) {
  const W = 66, H = 30, g = 24, L = new Level(W, H); L.pit = false; L.fill(0, g, W, 6, SOLID); L.fill(0, 0, 1, H, SOLID); L.fill(W - 1, 0, 1, H, SOLID); L.start = [18, g]; L.add('gate', 3, g, { side: 'l' }); L.add('house', 34, g, { back: 1 });
  L.add('plot', 9, g); L.add('hpond', 14, g); for (const [k, x] of [['bed', 23], ['robe', 27], ['hearth', 32], ['plans', 36.5], ['wall', 43]]) L.add(k, x, g); L.add('statue2', 56, g); L.add('scope', 61, g); for (const x of [6, 17, 52, 58, 63]) L.add('prop', x, g, { id: x % 2 ? 'flower' : 'fern', back: 1 }); L.add('prop', 53, g, { id: 'tree', back: 1 }); L.add('lampdeco', 19, g); L.add('lampdeco', 50, g);
  S.pets.filter(k => k !== S.pet).forEach((k, i) => L.add('homepet', 21 + i * 4, g, { pet: k })); Object.keys(S.comps).filter(k => k !== S.comp && !S.comps[k].away).forEach((k, i) => L.add('homemate', [30, 40, 47, 25, 49, 35, 45, 20][i], g, { id: k, seed: i })); return L;
}
function stepHomePet(e, dt) { if ((e.w = (e.w ?? R.f(0, 2)) - dt) <= 0) { e.w = R.f(1, 3.5); e.dir = R.pick([-1, 0, 0, 1]); if (e.dir) e.face = e.dir; } e.x = clamp(e.x + (e.dir || 0) * 26 * dt, 80, 60 * TS); }

/* ---- old saves ---- */
function upgrade(s) { // heroes made before paths, sets and stories get the new fields, and credit for what they already did
  if ((s.v || 1) >= 2) return upgrade3(s);
  s.path ??= null; s.petx ??= {}; s.setlog ??= {}; s.quests ??= {}; s.secrets ??= {}; s.trophies ??= {}; s.home ??= {}; s.petted ??= {}; s.outfit ??= null; s.rest ??= 0; s.grow ??= 1;
  for (const id of s.pets || []) s.petx[id] = Math.min(id === s.pet ? 180 : 70, Math.round((s.kills || 0) * (id === s.pet ? .5 : .2))); for (let r = 0; r < 8; r++) if (s.done?.[r * 4 + 3] || Object.keys(s.verdict || {}).some(k => k.startsWith(r + ':'))) s.trophies['b' + r] = 1; s.v = 2; upgrade3(s); return true;
}

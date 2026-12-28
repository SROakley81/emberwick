// What you did comes back: people you met before, towns that rise or fall, vows, and the reckoning at the end.

/* ---- echoes: two or three cleared stages after a choice, somebody finds you ---- */
const ECHO = [
  { good: { who: 'Somebody small', art: ['bat', '#e8a04a'], t: 'Another imp, smaller than the first, holding a parcel in both arms. "He said you are the one who opens snares. We had a collection. It is mostly teeth, but there is a good bit at the bottom."', fx: { gem: 1, gold: 4 } }, bad: { who: 'The mother of the imp', foe: 'imp', art: ['bat', '#a02a2a'], shot: 'fire', t: '"There was a snare," she says. "There was a purse beside it, and it was empty. He was only the POST."', d: 'She walked a long way to find you.' } },
  { good: { who: 'A boatload of pilgrims', art: ['man', '#e0c49a', '#4a6a7a', 'none'], t: '"You are the one from the ferryman\'s prayers! He says your name before supper. Every supper. Please, take something, so he will stop."', fx: { potion: 2, gem: 1 } }, bad: { who: 'The drowned ferryman', foe: 'bogman', art: ['man', '#6a8a7a', '#39472a', 'none'], shot: 'spit', t: 'Water runs out of his sleeves and does not stop. "I had enough for the crossing," he says. "I had it in my hand."', d: 'He still wants his boat money.' } },
  { good: { who: 'Six miners with a chest', art: ['man', '#d8a07a', '#6a5a4a', 'pick'], t: '"We were digging. We are always digging. We found this, and we took a vote, and it was unanimous except for Tobb. Tobb wanted the chest."', fx: { gold: 7, mat: { ember: 6 } } }, bad: { who: 'The cold behind your eyes', foe: 'shade', art: ['ghost', '#5fd6e0'], shot: 'shard', t: '"You have been a good house," says the voice from the crystal. It is standing in front of you now, and it has your face on crooked. "I would like to own."', d: 'It has your eyes.' } },
  { good: { who: 'A child in a gold mask', art: ['ghost', '#ffe0a0'], t: 'She does not speak. She holds out a closed fist, and waits, very seriously, until you hold out your hand.', fx: { star: 1 } }, bad: { who: 'The owner of the mask', foe: 'mummy', art: ['man', '#e8d8a0', '#d8a43a', 'none'], shot: 'orb', t: 'It is very small, for a mummy. It points at your purse, then at its own bare face, then at you.', d: 'It only wants its face back.' } },
  { good: { who: 'Five more deserters', art: ['man', '#e8c0a0', '#5a6a7a', 'sword'], t: '"We heard there was somebody handing out cloaks." They have brought back their swords, tied in a bundle. "We do not need these now. A smith might."', fx: { mat: { ember: 4, scrap: 14 }, gem: 1 } }, bad: { who: 'The deserter\'s sister', foe: 'forgeknight', art: ['man', '#b0b8c8', '#7a2a3a', 'sword'], shot: 'dark', t: '"He was coming home," she says, and lowers her visor. "He had written to say so."', d: 'She has his sword.' } },
  { good: { who: 'A thousand small lights', art: ['jelly', '#ffe9a0'], t: 'They come down out of the dark like snow and settle on your shoulders. They remember the bell. One of them has something heavy with it.', fx: { gem: 2, heal: 1 } }, bad: { who: 'What you drank', foe: 'jelly', art: ['jelly', '#9a8ac8'], shot: 'orb', t: 'It rises out of your own footprints, tasting of salt. A thousand voices say one birthday, all at once.', d: 'Everyone in it knows your name.' } },
  { good: { who: 'A very nervous choir', art: ['man', '#c2382e', '#8a5a6a', 'none', 1], t: 'Nine demons in borrowed robes. "She told us you knelt," says the tallest. They have learned one hymn. It is not good. It is the best thing you have heard all year.', fx: { gem: 1, star: 1 } }, bad: { who: 'Her congregation', foe: 'fiend', art: ['man', '#a02a2a', '#f3ead6', 'fork', 1], shot: 'fire', t: '"She did not turn around," he says. "She heard you coming, and she did not turn around. She was praying for YOU."', d: 'He has kept her place at the altar.' } },
  { good: { who: 'Nobody at all', art: ['ghost', '#8a7ab0'], t: 'There is a gift on the road in front of you, wrapped badly. When you look down, your shadow is looking the other way, whistling.', fx: { star: 1, gem: 1 } }, bad: { who: 'You, a little earlier', foe: 'shade', art: ['ghost', '#e0d8f0'], shot: 'dark', t: '"I am the one who would have said no," it says. It has your old coat on. "I want to see if I could have beaten you."', d: 'It remembers how you used to fight.' } },
];
const clears = () => S.clears || 0;
function owe(r, v) { S.echo.push({ r, v, due: clears() + 2 + S.echo.length }); }
const roadSpots = () => G.L.ents.filter(e => /^(prop|pot|crate|chest|foe)$/.test(e.k) && (e.k !== 'foe' || !/fly|dive|swim|jelly/.test(FOES[e.id].ai)) && Math.abs(e.x - P.x) + Math.abs(e.y - P.y) > 200 && G.L.solid(Math.floor(e.x / TS), Math.floor(e.y / TS)) && [1, 2].every(k => G.L.get(Math.floor(e.x / TS), Math.floor(e.y / TS) - k) === E_) && Math.abs(e.x - G.L.goal[0] * TS) > 90 && !G.ents.some(q => /rift|stranger|cage|relic|shrine/.test(q.k) && Math.abs(q.x - e.x) < 50 && Math.abs(q.y - e.y) < 40));
function placeEcho() {
  if (ST.idx == null || ST.st.mode === 'boss' || ST.st.mode === 'chase' || ST.st.mode === 'flood') return; const q = S.echo.find(e => e.due <= clears()); if (!q) return; const at = roadSpots().sort((a, b) => Math.abs(a.x - P.x) + Math.abs(a.y - P.y) - Math.abs(b.x - P.x) - Math.abs(b.y - P.y)); if (!at.length) return;
  const e = at[Math.floor(at.length * R.f(.15, .5))]; G.ents.push({ k: 'echo', x: e.x, y: e.y, q, seed: 0 });
}
function rival(e) { // the ones you wronged fight as rare beasts, under their own names
  const c = ECHO[e.q.r].bad, f = mkMini(e.q.r, e.x, e.y - 1, 1); f.id = c.foe; f.d = { ...FOES[c.foe], art: c.art }; f.ai = f.d.ai; f.role = null; f.mini = { id: c.foe, n: c.who, shot: c.shot, d: c.d }; f.rival = e.q; f.aware = 1; f.spawnT = .7; Sound.play('roar'); return f;
}
function rivalDown(f) { S.settled = (S.settled || 0) + 1; UI.toast(f.mini.n + ' is gone. The road is very quiet.'); drop('star', f.x, f.y - 12); }
function gift(d, il) { // everything applyFx can do, and the newer sorts of present
  const out = applyFx(d, il); if (d.gem) { const t = gemTier() + (d.gem === 2 ? 1 : 0), id = typeof d.gem === 'string' ? d.gem : R.pick(Object.keys(GEMS)), n = typeof d.gem === 'string' ? 3 : t; addGem(id, n); out.push(gemName(id, n)); } if (d.star) { addMat('star', d.star); out.push('Starmetal'); } if (d.mat) for (const k in d.mat) { addMat(k, d.mat[k]); out.push(d.mat[k] + ' ' + MATS[k][0].toLowerCase()); } if (d.heal && P) heal(G.T.hp); return out.map(s => s.replace(/^(\d) potion$/, '+$1 potions'));
}

/* ---- how a town is doing, from -3 to 3 ---- */
const lastOf = (o, r) => o[r + ':' + S.tier] || o[r + ':' + (S.tier - 1)], sideOf = v => v === 'good' ? 1 : v === 'bad' ? -1 : 0;
const fortune = r => clamp(sideOf(S.quests[r]?.end) + sideOf(lastOf(S.verdict, r)) + sideOf(lastOf(S.choice, r)) + (S.fort[r] || 0), -3, 3), fortuneName = r => { const f = fortune(r); return f > 1 ? 'Thriving' : f > 0 ? 'Hopeful' : f < -1 ? 'Fallen' : f < 0 ? 'Uneasy' : 'Getting by'; };
const FORTUNE_TALK = { up: ['We painted the doors. All of them. We had paint left over.', 'There is a market now! With a stall! One stall, but still.', 'My cousin has moved here. On purpose!', 'I slept with the window open last night.'], down: ['Do not look at the man by the last house. Do not buy from him, either.', 'Half the street has gone. They went at night.', 'It was not always like this. You would remember. You were here.', 'We bar the door now. Against the road, not the demons.'] };
function dressTown(L, r) { // called while the town is being built
  const f = fortune(r), g = 24; if (f > 1) { L.add('stall', 33.5, g); L.add('npc', 56, g, { role: 'folk', i: 4 }); L.add('npc', 72, g, { role: 'folk', i: 5 }); for (const x of [18, 32, 43, 57, 70]) L.add('bunting', x, g, { back: 1 }); }
  if (f < -1) { L.add('dealer', 80, g); for (const x of [19, 33, 43, 55, 71]) L.add('rubble', x, g, { seed: x }); }
}

/* ---- vows: harder promises, for people who have picked a side ---- */
const VOWS = {
  steady: { side: 1, n: 'Walk without falling', d: 'Clear three stages without your light going out.', k: 'clean', need: 3, vow: { hp: 4 } }, free: { side: 1, n: 'Free the possessed', d: 'Put twelve possessed foes to rest.', k: 'elite', need: 12, vow: { regen: .3 } }, grace: { side: 1, n: 'Turn aside', d: 'Dash through fifteen blows as they land.', k: 'dodge', need: 15, vow: { cdr: 3 } },
  mix: { side: -1, n: 'Make a mess', d: 'Set off eighty elemental reactions.', k: 'react', need: 80, vow: { react: 12 } }, thirst: { side: -1, n: 'Go thirsty', d: 'Clear three stages without a potion.', k: 'dry', need: 3, vow: { leech: .6 } }, heads: { side: -1, n: 'Cut off the head', d: 'Kill fifteen captains, menders or warders.', k: 'role', need: 15, vow: { atk: 3 } },
};
const vowKey = id => id + ':' + S.tier, vowOffer = side => Object.keys(VOWS).filter(k => VOWS[k].side === side && !S.vows.includes(vowKey(k)));
function vowTick(k, n = 1) { const v = S.vow, d = v && VOWS[v.id]; if (!d || d.k !== k || v.n >= d.need) return; v.n = Math.min(d.need, v.n + n); if (v.n >= d.need) { Sound.play('rare'); UI.toast('Vow kept: ' + d.n + '. ' + (d.side > 0 ? 'Tell any priest.' : 'Tell the hooded guest in any tavern.')); } }

/* ---- after each cleared stage ---- */
function falloutClear() { S.clears = clears() + 1; if (!ST.fell) vowTick('clean'); if (!ST.drank) vowTick('dry'); S.gemshop = null; const a = companyClear(); if (a) after0(a); else if (S.echo.some(e => e.due === clears())) after0('Somebody is waiting for you on the road ahead.'); }
const after0 = s => setTimeout(() => UI.toast(s), 600);

/* ---- the last fight remembers every choice ---- */
function reckoning(b) {
  const L = []; for (const r in CHOICES) { const v = lastOf(S.choice, r); if (v) L.push([v, CHOICES[r].who]); } for (const r in S.quests) if (S.quests[r].end) L.push([S.quests[r].end, STORIES[r].n]); const good = L.filter(q => q[0] === 'good'), bad = L.filter(q => q[0] === 'bad'); let d = 0;
  if (good.length) UI.toast(good.length > 4 ? 'You are not alone. You have not been alone for a long time.' : 'Somebody remembers a kindness.');
  for (const [, who] of good) after(d += .55, () => { if (b.dead || b.mode === 'dying') return; fx('pillar', b.x, b.floor, .8, { c: '#ffe9a0' }); text(b.x + R.f(-50, 50), b.y - b.h - 20, who, '#ffe9a0'); Sound.tone(523 * 1.122 ** (good.findIndex(q => q[1] === who) * 2), 523, .5, 'triangle', .14); hurt(b, b.max * .022 / G.T.atk, { proc: 1, soft: 1, rx: 1, col: '#ffe27a', kb: 0 }); heal(G.T.hp * .06); });
  for (const [, who] of bad.slice(0, 6)) after(d += .9, () => { if (b.dead || b.mode === 'dying' || P.hp <= 0) return; const f = mkFoe('shade', clamp(P.x + R.pick([-90, 90]), 60, G.L.w * TS - 60), b.floor - 20, { portal: 1, elite: false }); f.hp = f.max = f.max * .7; f.name = who; });
}

/* ---- drawing ---- */
const bangAt = (e, s, y, t) => pxText(g, s, e.x, e.y - y + Math.sin(t * 4) * 2, '#ffe27a', 2, .5);
function drawDeep(e, t) {
  if (e.k === 'echo' && !e.used) { const c = ECHO[e.q.r][e.q.v]; sprite(Art.foe(c.art, Math.floor(t * 2) % 2), e.x, e.y - (/bat|ghost|jelly/.test(c.art[0]) ? 4 + Math.sin(t * 3) * 2 : 0), P.x < e.x ? -1 : 1, 15, 26); add(() => glowAt(e.q.v === 'good' ? '#ffe9a0' : '#a040ff', e.x, e.y - 12, 26, .35)); bangAt(e, '!', 46, t); }
  if (e.k === 'stall') { g.drawImage(Art.stall(), rnd(e.x - 24), e.y - 43); drawHero(g, e.x, e.y, { cls: 'folk', sex: 'f', hair: '#7a4ab0', skin: '#a8704e', col: ['#c84a7a', '#ffe27a'] }, 'idle', Math.floor(t * 1.8) % 2, P.x < e.x ? -1 : 1, { unarmed: 1 }); g.drawImage(Art.stall(1), rnd(e.x - 24), e.y - 43); }
  if (e.k === 'dealer') { drawHero(g, e.x, e.y, { cls: 'grave', sex: 'm', hair: '#1a1020', skin: '#8a7a8a', col: ['#2a2038', '#6a3a8a'], soul: -100 }, 'idle', Math.floor(t * 1.4) % 2, P.x < e.x ? -1 : 1, { unarmed: 1 }); add(() => glowAt('#8a3ac0', e.x, e.y - 14, 26, .35)); }
  if (e.k === 'homemate') { const c = COMPANY[e.id]; if (c.art) sprite(Art.foe(c.art, Math.floor(t * 2 + e.seed) % 2), e.x, e.y - (c.fly ? 6 + Math.sin(t * 3) * 2 : 0), P.x < e.x ? -1 : 1, 15, 26); else drawHero(g, e.x, e.y, { ...c.look }, 'idle', Math.floor(t * 1.8 + e.seed) % 2, P.x < e.x ? -1 : 1, { unarmed: 1 }); if (chWaits(e.id)) bangAt(e, '!', 46, t); }
}
function drawDeepBack(e, t) {
  if (e.k === 'bunting') { const x0 = e.x - 52, y = e.y - 62; for (let i = 0; i < 104; i += 2) dot(x0 + i, y + Math.sin(i / 104 * Math.PI) * 12, 1, '#5a3a34'); for (let i = 6; i < 104; i += 12) { const yy = y + Math.sin(i / 104 * Math.PI) * 12, s = Math.sin(t * 3 + i) * 1; g.fillStyle = ['#ff6a5a', '#ffd24a', '#5ac8d8', '#9ae06a'][(i / 12 | 0) % 4]; for (let k = 0; k < 6; k++) g.fillRect(rnd(x0 + i + k / 2 + s * k / 6), rnd(yy + 1 + k), 7 - k, 1); } }
  if (e.k === 'rubble') { for (let i = 0; i < 6; i++) { const h = hash2(e.x, i); g.fillStyle = i % 2 ? '#4a3a44' : '#3a2c38'; g.fillRect(rnd(e.x - 16 + i * 6), rnd(e.y - 3 - h * 7), 7, 4 + rnd(h * 7)); } lineDots(e.x - 12, e.y, e.x - 4, e.y - 26, '#5a3a34', 3); lineDots(e.x + 14, e.y, e.x + 2, e.y - 18, '#4a2e2a', 2); if (R.chance(.04)) part(e.x, e.y - 8, '#6a5a70', 1, { v: 8, g: -22, life: 1.6, s: 2 }); }
}
Object.assign(Art, {
  gem(id, t) { return this.get('gem' + id + t, () => { const p = new Painter(16, 16), c = GEMS[id].c, s = 2.6 + t * .75; if (id === 'diamond' || id === 'sapphire') p.poly([[8 - s, 7], [8 - s / 2, 7 - s], [8 + s / 2, 7 - s], [8 + s, 7], [8, 8 + s]], c); else if (id === 'ruby' || id === 'emerald') p.rect(8 - s, 8 - s, s * 2, s * 2, c); else p.ell(8, 8, s, s, c); p.px('#ffffff', 7, 6, 8, 6, 7, 7); return p.done(); }); },
  starmetal() { return this.get('starm', () => { const p = new Painter(16, 16); p.poly([[8, 0], [10, 6], [16, 8], [10, 10], [8, 16], [6, 10], [0, 8], [6, 6]], '#c8b8ff'); p.ell(8, 8, 2, 2, '#ffffff'); return p.done(); }); },
  mat(k) { return k === 'star' ? this.starmetal() : this.get('mat' + k, () => { const p = new Painter(16, 16); if (k === 'scrap') { p.poly([[2, 11], [5, 4], [9, 8], [6, 14]], '#b8bcc8'); p.poly([[8, 13], [10, 5], [14, 9], [13, 14]], '#8a90a4'); } else { p.ell(8, 11, 6, 4, '#c85a2a'); p.ell(8, 10, 4, 3, '#ff9a4a'); p.px('#fff2b0', 8, 6, 6, 8, 11, 8, 8, 3); } return p.done(); }); },
  stall(front) { return this.get('stall' + (front ? 1 : 0), () => { const p = new Painter(48, 44), w = '#6a4638'; if (front) { p.rect(3, 30, 42, 14, '#8a5a3c'); p.rect(1, 28, 46, 3, '#b8845a'); ['#ff5a4a', '#5ab0ff', '#ffe04a', '#5ad07a', '#b06aff'].forEach((c, i) => p.ell(8 + i * 8, 26, 2.4, 2.4, c)); } else { p.rect(3, 8, 3, 36, w); p.rect(42, 8, 3, 36, w); for (let i = 0; i < 6; i++) p.poly([[i * 8, 10], [i * 8 + 2, 1], [i * 8 + 8, 1], [i * 8 + 8, 10], [i * 8 + 4, 14]], i % 2 ? '#f6ead0' : '#c84a7a'); } return p.done(); }); },
});

/* ---- heroes made before all this ---- */
function upgrade3(s) {
  if (s.v >= 3) return false; s.aug ??= {}; s.mats ??= { scrap: 0, ember: 0, star: 0 }; s.gems ??= {}; s.known ??= []; s.comp ??= null; s.comps ??= {}; s.echo ??= []; s.fort ??= {}; s.vow ??= null; s.vows ??= []; s.vowed ??= {}; s.tips ??= {}; s.clears ??= Object.values(s.done || {}).reduce((a, b) => a + (+b || 1), 0);
  const seen = Object.entries(s.choice || {}); for (const [k, v] of seen) { const r = +k.split(':')[0]; for (const id in COMPANY) if (COMPANY[id].from[0] === r && COMPANY[id].from[1] === v && !s.comps[id]) s.comps[id] = { bond: 25, ch: 0 }; if (!s.echo.some(e => e.r === r)) s.echo.push({ r, v, due: s.clears + 1 + s.echo.length }); }
  for (const it of [...Object.values(s.eq || {}), ...(s.bag || [])]) if (it?.pow && LEGEND[it.pow]) it.gems ??= []; if (seen.length) { s.mats.star += 1; s.gems.ruby1 = s.gems.topaz1 = s.gems.sapphire1 = 1; } s.v = 3; return true;
}

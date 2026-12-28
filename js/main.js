// Input, sizing and the main loop.
let last = 0, acc = 0;
function fit() {
  const s = $('#stage'), w = s.clientWidth, h = s.clientHeight; if (!w || !h) return; const k = Math.max(Math.min(w / 232, h / 188), w / 460, h / 290);
  G.W = Math.ceil(w / k); G.H = Math.ceil(h / k); if (cv.width !== G.W || cv.height !== G.H) { cv.width = G.W; cv.height = G.H; } if (G.on) camSnap();
}
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ' ': 'jump', z: 'jump', j: 'atk', x: 'atk', k: 'dash', Shift: 'dash', c: 'dash', u: 's0', i: 's1', o: 's2', 1: 's0', 2: 's1', 3: 's2', q: 'pot' };
const press = k => { if (!IN[k]) { IN.hit[k] = 1; if (k === 'atk' && ST?.town) UI.act(); } IN[k] = 1; }, release = k => { IN[k] = 0; };
const playing = () => G.on && !G.paused;
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; Sound.unlock(); const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!playing()) { if (key === 'Escape' && UI.scr === 'pause') ACT.resume(); return; }
  if (key === 'Escape') { UI.pause(); return; } if ((key === 'e' || key === 'Enter') && !e.repeat) { e.preventDefault(); UI.act(); return; } if (KEYS[key]) { e.preventDefault(); $('#app').classList.remove('touch'); press(KEYS[key]); }
});
addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) release(k); }); addEventListener('blur', () => { for (const k in IN) if (k !== 'hit') IN[k] = 0; });
// the pad follows the thumb, so sliding between directions works
{
  const d = $('#dpad'), set = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; const on = { left: x < -.1, right: x > .1, up: y < -.2 && Math.abs(y) > Math.abs(x) * .7, down: y > .2 && Math.abs(y) > Math.abs(x) * .7 }; if (Math.abs(y) > Math.abs(x) * 1.6) on.left = on.right = false; for (const k in on) IN[k] = on[k] ? 1 : 0; show(); }, off = () => { IN.left = IN.right = IN.up = IN.down = 0; show(); }, show = () => { for (const [q, k] of [['.l', 'left'], ['.r', 'right'], ['.u', 'up'], ['.d', 'down']]) $('#dpad ' + q).classList.toggle('on', !!IN[k]); };
  let id = null; d.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { d.setPointerCapture(id); } catch (x) { } set(e); }); d.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(n, e => { if (e.pointerId === id) { id = null; off(); } });
  for (const b of $$('#btns button')) { const k = b.dataset.b; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add('on'); press(k); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { b.classList.remove('on'); release(k); }); }
}
for (const n of ['touchend', 'pointerup', 'click']) addEventListener(n, () => Sound.unlock(), true);
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !$('#app').classList.contains('touch')) { $('#app').classList.add('touch'); fit(); } }, true); addEventListener('contextmenu', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scr,.box')) e.preventDefault(); }, { passive: false }); document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) { Sound.play('ui'); ACT[b.dataset.act]?.(b.dataset.id, b); } }); document.addEventListener('input', e => { if (e.target.id === 'hname') { UI.draft.name = e.target.value; UI.draft.typed = 1; } });
$('#act').addEventListener('click', () => UI.act()); $('#pause').addEventListener('click', () => { if (playing()) UI.pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing() && !ST.dead && !ST.done) UI.pause(); Save.now(); Save.push(); } }); addEventListener('resize', () => { fit(); if (UI.scr === 'map') UI.map(); });

// title screen: the whole party on the road
let road = null; const PARTY = [['knight', 'm', '#5a2f22'], ['priest', 'f', '#e8c05a'], ['ranger', 'f', '#a8562e'], ['mage', 'm', '#2a2030'], ['rogue', 'f', '#2a2030'], ['grave', 'm', '#d8d4dc'], ['witch', 'f', '#c86a2e'], ['monk', 'm', '#2a2030'], ['druid', 'f', '#8a5a34'], ['lancer', 'f', '#e8c05a'], ['bard', 'm', '#a8562e'], ['tinker', 'm', '#5a2f22']];
function attract(t) {
  const reg = REGIONS[0], { W, H } = G, x = t * 46, gy = H - Math.round(H * .3); drawBackdrop(reg, x, 0, W, H, t); if (!road) { road = new Level(64, 14); road.reg = reg; road.openSides = 0; road.fill(0, 1, 64, 13, SOLID); }
  const o = Math.floor(x) % 1024; for (let i = 0; i < 6; i++) { const px = i * 256 - o; if (px < W && px > -256) g.drawImage(road.chunks[i % 4] || (road.chunks[i % 4] = drawChunk(road, i % 4)), px, gy - TS); } for (let i = 0; i < 7; i++) { const px = ((i * 131 - x) % 917 + 917) % 917 - 60; g.drawImage(Art.prop(reg.props[i % 4], reg), Math.round(px), gy - 71); if (i % 3 === 0) { g.drawImage(Art.thing('lamp', 1), Math.round(px) + 62, gy - 43); add(() => glowAt('#ffb84a', px + 74, gy - 32, 36, .6)); } }
  const sp = Math.min(40, W / 7.4); [...PARTY, ...PARTY].slice(Math.floor(t / 24) % 2 * 6).slice(0, 6).forEach(([cls, sex, hair], i) => drawHero(g, W / 2 + (2.5 - i) * sp, gy, { cls, sex, hair, skin: SKIN[i % 4], soul: 0 }, 'run', Math.floor(t * 11 + i * 1.7) % 6, 1)); const wx = W / 2 + 3.6 * sp, wy = gy - 26 + Math.sin(t * 3) * 4; g.drawImage(Art.wick(Math.floor(t * 8) % 2, 0), Math.round(wx - 6), Math.round(wy - 7)); add(() => glowAt('#ff9a3a', wx, wy, 34, .7)); drawWeather(reg, x, 0, W, H, t);
}
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  if (G.on) { if (!G.paused) { acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 3) { acc -= 1 / 60; if (G.stop > 0) { G.stop -= 1 / 60; stepLook(1 / 60); } else { step(1 / 60); stepLook(1 / 60); } IN.hit = {}; if (G.paused || !G.on) break; } if (n >= 3) acc = 0; if (S) S.time += dt; } if (G.on && !(G.paused && UI.scr && UI.scr !== 'dialog')) render(); for (let i = 0; i < 3; i++) { const b = $('#btns .s' + i), q = clamp(P.cd[i] / (P.cdm[i] || 1), 0, 1), v = q.toFixed(2); if (b._v !== v) { b._v = v; b.style.setProperty('--cd', v); b.classList.toggle('ready', !q && !!S?.load[i]); } } }
  else if (UI.scr === 'title') { g.imageSmoothingEnabled = false; attract(now / 1000); }
}
function start(hot) {
  cv = $('#cv'); g = cv.getContext('2d'); if (matchMedia('(any-pointer:coarse)').matches) $('#app').classList.add('touch'); if (hot?.draft) UI.draft = hot.draft; Save.load(hot); Sound.on = !!Save.d.snd; Sound.music = !!Save.d.mus; fit(); UI.title(); if (hot?.scr === 'make') UI.make(); fit(); requestAnimationFrame(tick);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => { if (S) Save.now(); return { save: { heroes: Save.d.heroes, gone: Save.d.gone }, draft: UI.draft, scr: UI.scr }; }); hot?.ready ? hot.ready(start) : start(hot?.data ?? {});

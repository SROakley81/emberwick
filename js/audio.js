// All sound is synthesised: short chip effects plus a small looping tune per region.
const Sound = {
  ctx: null, on: true, music: true, master: null, mus: null, timer: 0, tries: 0, hush: null, step: 0, tune: null, next: 0,
  // iOS only lets sound start when a finger lifts (touchend, click), not when it lands, so this runs on every
  // such event until the context is really running. A context that refuses twice is thrown away and rebuilt.
  unlock() {
    this.session(); const c = this.ctx;
    if (c && c.state === 'running') { this.tries = 0; return; }
    if (c && this.tries < 2) { this.tries++; try { c.resume()?.catch?.(() => { }); this.blip(); } catch (e) { } return; }
    if (c) { try { c.close()?.catch?.(() => { }); } catch (e) { } this.ctx = null; }
    this.tries = 0; this.last = {}; this.next = 0;
    try {
      const A = window.AudioContext || window.webkitAudioContext, x = this.ctx = new A();
      const lim = x.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .16; lim.connect(x.destination);
      this.master = x.createGain(); this.master.gain.value = 1; this.master.connect(lim);
      this.sfx = x.createGain(); this.sfx.gain.value = 2.4; this.sfx.connect(this.master);
      this.mus = x.createGain(); this.mus.gain.value = .6; this.mus.connect(this.master);
      const n = x.sampleRate * .5 | 0; this.nb = x.createBuffer(1, n, x.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.blip(); if (x.state !== 'running') x.resume()?.catch?.(() => { });
      if (!this.timer) this.timer = setInterval(() => this.sched(), 90);
    } catch (e) { this.ctx = null; }
  },
  blip() { const b = this.ctx.createBufferSource(); b.buffer = this.ctx.createBuffer(1, 1, 22050); b.connect(this.ctx.destination); b.start(0); },
  // The iPhone silent switch mutes web audio unless the page says it is a player, like a music app.
  session() {
    const want = this.on || this.music, ses = navigator.audioSession;
    try {
      if (ses) { const t = want ? 'playback' : 'auto'; if (ses.type !== t) ses.type = t; }
      else if (/iP(hone|ad|od)/.test(navigator.userAgent) && !this.hush) { const n = 4000, w = new DataView(new ArrayBuffer(44 + n)), tx = (o, t) => [...t].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0))); tx(0, 'RIFF'); w.setUint32(4, 36 + n, true); tx(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 8000, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); tx(36, 'data'); w.setUint32(40, n, true); for (let i = 0; i < n; i++) w.setUint8(44 + i, 128); const a = this.hush = new Audio(URL.createObjectURL(new Blob([w], { type: 'audio/wav' }))); a.loop = true; a.play().catch(() => { this.hush = null; }); }
    } catch (e) { }
  },
  test() { this.unlock(); setTimeout(() => { const ok = this.ctx?.state === 'running'; if (ok) { const o = this.on; this.on = true; this.play('rare'); this.on = o; } UI.toast(ok ? 'Playing a chime now. If you hear nothing, turn the volume up.' : 'This app is blocking sound. Tap again, or open the game in Safari.'); }, 250); },
  tone(f0, f1, t, type = 'square', v = .15, at = 0, out) {
    if (!this.ctx) return; const c = this.ctx, s = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + t); o.connect(g); g.connect(out || this.sfx); o.start(s); o.stop(s + t + .02);
  },
  noise(t, f, v = .2, at = 0, out, type = 'bandpass') {
    if (!this.ctx) return; const c = this.ctx, s = c.currentTime + at, b = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter();
    b.buffer = this.nb; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + t); b.connect(q); q.connect(g); g.connect(out || this.sfx); b.start(s); b.stop(s + t);
  },
  last: {},
  play(n) {
    if (!this.on || !this.ctx) return; const now = this.ctx.currentTime; if (now - (this.last[n] || 0) < .035) return; this.last[n] = now;
    const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a);
    ({
      jump: () => T(260, 520, .13, 'square', .07), djump: () => T(380, 760, .14, 'square', .07), land: () => N(.06, 300, .12),
      swing: () => N(.09, 1800, .13), bow: () => { T(700, 240, .08, 'triangle', .14); N(.05, 3000, .07); }, cast: () => T(520, 1100, .12, 'sawtooth', .05),
      hit: () => { N(.08, 900, .28); T(190, 80, .09, 'square', .1); }, crit: () => { N(.12, 1400, .32); T(520, 110, .15, 'square', .14); },
      hurt: () => { T(220, 70, .25, 'sawtooth', .16); N(.15, 500, .2); }, die: () => { T(300, 50, .28, 'square', .1); N(.2, 600, .16); },
      coin: () => { T(990, 990, .05, 'square', .06); T(1480, 1480, .12, 'square', .06, .05); }, loot: () => [523, 659, 784].forEach((f, i) => T(f, f, .12, 'triangle', .16, i * .06)),
      rare: () => [523, 659, 784, 1046, 1318].forEach((f, i) => T(f, f, .22, 'triangle', .18, i * .08)),
      boom: () => { N(.4, 180, .6, 0, null, 'lowpass'); T(120, 30, .4, 'sine', .4); }, ice: () => [1800, 2300, 2700].forEach((f, i) => T(f, f * .7, .12, 'triangle', .08, i * .03)),
      zap: () => { N(.12, 4000, .16); T(1600, 200, .12, 'sawtooth', .07); }, dash: () => N(.14, 1100, .2), potion: () => [330, 440, 550].forEach((f, i) => T(f, f * 1.3, .1, 'sine', .2, i * .07)),
      level: () => [392, 523, 659, 784, 1046].forEach((f, i) => T(f, f, .3, 'square', .08, i * .09)), beacon: () => [262, 330, 392, 523, 659, 784].forEach((f, i) => T(f, f, .7, 'triangle', .16, i * .12)),
      heal: () => [440, 554, 659].forEach((f, i) => T(f, f, .2, 'sine', .16, i * .07)), ui: () => T(640, 760, .05, 'square', .06), no: () => T(180, 140, .12, 'square', .09), warn: () => T(880, 700, .12, 'square', .08), lamp: () => [440, 660, 880].forEach((f, i) => T(f, f, .25, 'triangle', .12, i * .08)), roar: () => { T(140, 50, .7, 'sawtooth', .22); N(.6, 240, .3); },
    })[n]?.();
  },
  // tune = {root, scale, bpm, seed, drive}
  start(t) { if (this.tune === t) return; this.tune = t; this.step = 0; this.next = 0; if (t) { const r = mulberry(t.seed); this.ch = r.pick([[0, 5, 3, 4], [0, 3, 5, 4], [0, 2, 5, 3]]); this.mel = Array.from({ length: 32 }, (_, i) => r.chance(i % 4 === 0 ? .85 : i % 2 ? .22 : .5) ? r.pick([0, 2, 4, 4, 7, 6, 9]) : null); for (let i = 16; i < 28; i++) this.mel[i] = this.mel[i - 16]; } },
  sched() {
    if (!this.music || !this.tune || !this.ctx || this.ctx.state !== 'running' || document.hidden) { this.next = 0; return; }
    const t = this.tune, spb = 60 / t.bpm / 4, c = this.ctx; if (this.next < c.currentTime) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .25) {
      const s = this.step, at = this.next - c.currentTime, bar = Math.floor(s / 16) % 4, i = s % 16, root = this.ch[bar];
      const f = d => 440 * 2 ** ((t.root + 12 * Math.floor(d / 7) + t.scale[((d % 7) + 7) % 7] - 69) / 12);
      if (i % 4 === 0 || (t.drive && i % 2 === 0)) this.tone(f(root - 14), f(root - 14), spb * 1.8, 'triangle', .3, at, this.mus);
      if (i % 2 === 0) this.tone(f(root + [0, 2, 4, 2][i / 2 % 4]), f(root + [0, 2, 4, 2][i / 2 % 4]), spb * 1.4, 'square', .045, at, this.mus);
      const m = this.mel[s % 32]; if (m != null && Math.floor(s / 64) % 3 !== 2) this.tone(f(root + m), f(root + m), spb * 3.4, 'square', .085, at, this.mus);
      if (t.drive) { if (i % 8 === 0) this.tone(120, 40, .1, 'sine', .5, at, this.mus); if (i % 8 === 4) this.noise(.07, 1800, .22, at, this.mus); if (i % 2) this.noise(.02, 7000, .1, at, this.mus); }
      this.step++; this.next += spb;
    }
  }
};

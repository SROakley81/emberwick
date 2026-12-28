// Sprites. Heroes are assembled from class, gender, hair and worn gear; foes share body plans with different colours.
const Art = {
  cache: {},
  get(k, f) { return this.cache[k] || (this.cache[k] = f()); },

  // 40x42, feet at y=39, centre x=19, facing right; painted with an offset that leaves room for antlers and wings
  hero(L, pose, f = 0) {
    const k = ['h', L.cls, L.sex, L.hair, L.skin, L.armor, L.helm, L.boots, L.soul <= -25 ? -30 : 0, L.col, L.set, L.trim, pose, f].join('|');
    return this.get(k, () => {
      const p = new Painter(40, 42), fem = L.sex === 'f', skin = L.skin || '#efc19a', C = L.col || CLASSES[L.cls].col, main = L.armor || C[0], trim = L.trim || C[1], boot = L.boots || '#5a3a34', hair = L.hair;
      const run = pose === 'run', ph = run ? f / 6 * TAU : 0, bob = run ? Math.round(Math.abs(Math.sin(ph)) * -1.4) : pose === 'idle' ? (f ? 1 : 0) : 0;
      p.ox = 4; p.oy = 8; let a = 0, b = 0, la = 0, lb = 0;
      if (run) { a = Math.sin(ph) * 5; b = -a; la = Math.max(0, Math.cos(ph)) * 3; lb = Math.max(0, -Math.cos(ph)) * 3; }
      if (pose === 'jump') { a = 3; b = -2; la = 3; lb = 1; } if (pose === 'fall') { a = 3; b = -3; la = 1; lb = 2; } if (pose === 'dash') { a = -5; b = -7; la = 1; lb = 2; }
      const lean = pose === 'dash' ? 3 : run ? 1 : 0, robe = L.cls === 'mage' || L.cls === 'priest' || L.cls === 'grave' || L.cls === 'druid' || L.cls === 'witch', y = bob, cx = 15 + lean;
      // back hair and cape
      const sw = run ? Math.round(Math.sin(ph) * 1.4) : 0, back = run || pose === 'dash' ? 4 : 0;
      if (L.set) OUTFIT_BACK[L.set](p, cx, y, back, sw); else if (L.cls === 'knight' || L.cls === 'ranger' || L.cls === 'rogue') p.poly([[cx - 3, 16 + y], [cx + 1, 16 + y], [cx - 4 - back, 28 + y + sw], [cx - 8 - back, 26 + y - sw]], L.cls === 'ranger' ? mix(C[0], '#10302a', .4) : trim); else CLASS_BACK[L.cls]?.(p, cx, y, back, sw, main, trim);
      if (fem) p.poly([[cx - 6, 6 + y], [cx - 1, 6 + y], [cx - 3, 18 + y], [cx - 6 - back / 2, 20 + y + sw], [cx - 8 - back / 2, 17 + y]], hair);
      // legs
      const leg = (dx, lift, s) => { p.line(cx - lean + s, 23 + y, cx - lean + s + dx * .5, 26 + y - lift * .4, mix(main, '#2a1a3a', .45), 3); p.rect(Math.round(cx - lean + s + dx - 1), Math.round(27 - lift), 4, 4, boot); };
      leg(b, lb, -1); leg(a, la, 1);
      // body
      const waist = fem ? 1 : 0;
      if (robe) p.poly([[cx - 4 + waist, 15 + y], [cx + 4 - waist, 15 + y], [cx + 5 + (run ? 0 : 1), 28 + y], [cx - 6 - back * .6, 28 + y + (sw > 0 ? 1 : 0)]], main);
      else { p.rect(cx - 4, 15 + y, 9 - waist, 5, main); p.rect(cx - 4 + waist, 20 + y, 8 - waist, 4, mix(main, '#2a1a3a', .15)); if (fem) p.poly([[cx - 4, 22 + y], [cx + 4, 22 + y], [cx + 5, 26 + y], [cx - 5 - back / 3, 26 + y]], trim); }
      p.rect(cx - 4 + waist, 21 + y, 9 - waist * 2, 1, trim, 1); p.px(mix(trim, '#fff6d8', .6), cx + 1, 21 + y);
      if (L.cls === 'priest') p.rect(cx, 15 + y, 2, 12, trim, 1);
      if (L.cls === 'grave') p.px('#7ff0b0', cx, 17 + y, cx + 1, 18 + y, cx, 19 + y);
      if (L.cls === 'knight') { p.ell(cx - 3, 16 + y, 2.6, 2.2, mix(main, '#ffffff', .15)); }
      if (L.cls === 'rogue') p.rect(cx - 4, 14 + y, 9, 2, trim);
      // head
      p.ell(cx + 1, 9 + y, 5.4, 5.2, skin);
      p.ell(cx - .5, 6.4 + y, 5.6, 3.6, hair); p.rect(cx - 5, 7 + y, 3, fem ? 6 : 4, hair); if (fem) { p.px(hair, cx + 4, 6 + y, cx + 5, 7 + y); }
      p.eye(cx + 2, 9 + y, '#2a1838', 3); p.eye(cx + 5, 9 + y, '#2a1838', 3); p.px('#ffffff', cx + 2, 9 + y, cx + 5, 9 + y);
      p.px(mix(skin, '#e0506a', fem ? .5 : .28), cx + 1, 12 + y, cx + 6, 12 + y); if (fem) p.px('#2a1838', cx + 1, 8 + y, cx + 6, 8 + y);
      if (!fem && L.cls !== 'rogue' && (L.cls === 'knight' || L.cls === 'grave')) p.px(hair, cx + 2, 13 + y, cx + 3, 13 + y, cx + 4, 13 + y, cx + 3, 14 + y);
      const H = L.helm;
      if (L.cls === 'knight') { const m = H || '#9aa8c0'; p.poly([[cx - 5, 8 + y], [cx - 4, 3 + y], [cx + 1, 1 + y], [cx + 6, 4 + y], [cx + 7, 7 + y]], m); p.rect(cx - 5, 7 + y, 3, 5, m); p.poly([[cx - 2, 2 + y], [cx + 1, -1 + y], [cx - 4 - back / 2, -1 + y + 1], [cx - 9 - back / 2, 5 + y + sw]], trim); }
      if (L.cls === 'ranger') { const m = H || C[0]; p.poly([[cx - 6, 11 + y], [cx - 6, 4 + y], [cx - 1, 1 + y], [cx + 6, 5 + y], [cx + 1, 6 + y], [cx - 2, 8 + y], [cx - 3, 13 + y]], m); p.poly([[cx - 4, 3 + y], [cx - 1, 2 + y], [cx - 9, -1 + y]], '#e8e0cc'); }
      if (L.cls === 'mage') { const m = H || C[0]; p.poly([[cx - 3, 4 + y], [cx + 5, 4 + y], [cx - 1, 0 + y], [cx - 7 - back / 2, 0 + y + sw]], m); p.rect(cx - 7, 4 + y, 16, 2, m); p.rect(cx - 4, 3 + y, 9, 1, trim, 1); }
      if (L.cls === 'rogue') { const m = H || C[0]; p.poly([[cx - 6, 13 + y], [cx - 6, 4 + y], [cx, 2 + y], [cx + 6, 4 + y], [cx + 2, 6 + y], [cx - 2, 8 + y], [cx - 3, 13 + y]], m); p.rect(cx - 1, 12 + y, 8, 2, trim); }
      if (L.cls === 'grave') { const m = H || C[0]; p.poly([[cx - 7, 14 + y], [cx - 6, 4 + y], [cx, 1 + y], [cx + 6, 4 + y], [cx + 6, 6 + y], [cx, 6 + y], [cx - 3, 9 + y], [cx - 3, 14 + y]], m); p.px('#7ff0b0', cx + 2, 4 + y, cx + 3, 3 + y, cx + 4, 4 + y); }
      if (L.cls === 'priest') { const m = H || C[0]; if (fem) { p.poly([[cx - 6, 16 + y], [cx - 6, 4 + y], [cx, 2 + y], [cx + 5, 5 + y], [cx - 1, 6 + y], [cx - 3, 9 + y], [cx - 3, 17 + y]], m); p.rect(cx - 3, 4 + y, 8, 1, trim, 1); } else { p.poly([[cx - 4, 5 + y], [cx - 3, 0 + y], [cx + 1, -2 + y], [cx + 5, 0 + y], [cx + 6, 5 + y]], m); p.rect(cx, 0 + y, 2, 5, trim, 1); p.rect(cx - 4, 4 + y, 11, 1, trim, 1); } }
      CLASS_HAT[L.cls]?.(p, cx, y, H, C, trim, fem, back, sw, hair, main);
      if (L.soul <= -25) { p.line(cx - 3, 3 + y, cx - 5, 0 + y, '#c22e3a', 2); p.line(cx + 5, 3 + y, cx + 8, 0 + y, '#c22e3a', 2); p.px('#ff4a4a', cx + 2, 10 + y, cx + 5, 10 + y); }
      if (L.set) OUTFIT_FRONT[L.set](p, cx, y);
      return p.done();
    });
  },
  // points right; the grip sits at (6,8)
  weapon(type, tier, col) {
    return this.get(['w', type, tier, col].join('|'), () => {
      const p = new Painter(38, 17), m = col, wood = '#8a5a3c';
      if (type === 'Sword') { p.poly([[9, 6], [22 + tier * 1.5, 6 - (tier > 2)], [26 + tier * 1.6, 8], [22 + tier * 1.5, 9 + (tier > 2)], [9, 9]], m); p.line(10, 8, 20 + tier, 8, mix(m, '#ffffff', .5)); p.rect(7, 4, 2, 8, '#e0b04a'); p.rect(3, 7, 4, 2, wood); p.px('#ff6a5a', 2, 7, 2, 8); }
      if (type === 'Daggers') { p.poly([[8, 7], [16 + tier, 6], [19 + tier, 8], [8, 9]], m); p.rect(7, 5, 1, 6, '#e0b04a'); p.rect(3, 7, 4, 2, '#5a3a5a'); }
      if (type === 'Bow') { for (let i = -7; i <= 7; i++) p.rect(12 - Math.round(i * i / 9), 8 + i, 2, 1, Math.abs(i) < 3 ? wood : m, 1); p.line(7, 1, 7, 15, '#f0ead8'); if (tier > 1) p.px('#ffe08a', 13, 8, 14, 8); }
      if (type === 'Staff') { p.rect(1, 7, 23, 2, wood); p.ell(26, 8, 3.4 + tier * .3, 3.4 + tier * .3, m); p.px('#ffffff', 25, 6); if (tier > 1) { p.line(22, 4, 26, 2, '#e0b04a'); p.line(22, 12, 26, 14, '#e0b04a'); } }
      if (type === 'Scythe') { p.rect(0, 7, 27, 2, wood); p.poly([[24, 6], [28, 6], [27 + tier * .5, 12], [22, 16], [16 - tier, 16], [21, 13], [24, 9]], m); }
      if (type === 'Sceptre') { p.rect(3, 7, 16, 2, '#e0b04a'); p.ell(23, 8, 4, 4, '#e8b23c'); p.ell(23, 8, 2.2, 2.2, m); for (const [x, y] of [[23, 2], [23, 14], [29, 8]]) p.rect(x, y, 1, 2, '#ffe9a8', 1); if (tier > 2) p.px('#ffffff', 23, 7, 22, 8); }
      CLASS_WEAPON[type]?.(p, tier, m, wood);
      return p.done();
    });
  },
  shield() { return this.get('shield', () => { const p = new Painter(12, 14); p.poly([[1, 2], [10, 2], [10, 8], [5.5, 13], [1, 8]], '#d2413c'); p.rect(5, 3, 2, 8, '#f2d27a', 1); p.rect(2, 5, 8, 2, '#f2d27a', 1); return p.done(); }); },
  wick(f, soul) { return this.get('wick' + f + (soul <= -25), () => { const p = new Painter(12, 14), c = soul <= -25 ? '#c04aff' : '#ff8a2e'; p.poly([[6, f ? 0 : 1], [9 + f * .5, 6], [9, 10], [6, 12], [3, 10], [2.5, 6]], c); p.ell(6, 9, 2.4, 2.6, soul <= -25 ? '#f0b0ff' : '#ffe27a', 1); p.eye(5, 8, '#3a1420'); p.eye(7, 8, '#3a1420'); return p.done(); }); },

  foe(art, f) {
    return this.get('f' + art.join() + f, () => {
      const [k, c, c2, w, horn] = art, p = new Painter(30, 28), q = f ? 1 : 0; // feet at y=26, centre 15
      const dk = mix(c, '#1c0f38', .5);
      if (k === 'blob') { p.ell(15, 20 + q, 8 + q, 6 - q, c); p.ell(12, 17 + q, 2, 1, mix(c, '#ffffff', .75), 1); p.eye(17, 19 + q, '#1a1020', 3); p.eye(21, 19 + q, '#1a1020', 3); p.px('#ffffff', 17, 19 + q, 21, 19 + q); p.px(dk, 18, 23, 19, 23, 20, 23); }
      if (k === 'shroom') { p.rect(11, 18, 9, 7, '#f0e0c0'); p.rect(11 + q, 25, 3, 2, '#c0a080'); p.rect(17 - q, 25, 3, 2, '#c0a080'); p.ell(15.5, 14 + q, 9, 6, c); p.rect(6, 17 + q, 20, 2, mix(c, '#2a1030', .4)); p.ell(12, 12 + q, 2, 1.6, '#ffeeda', 1); p.ell(19, 13 + q, 1.5, 1, '#ffeeda', 1); p.eye(15, 20, '#1a1020', 3); p.eye(19, 20, '#1a1020', 3); }
      if (k === 'bat') { const u = f ? -7 : 4; p.poly([[14, 14], [2, 14 + u], [5, 17 + u * .4], [8, 16 + u * .2], [14, 19]], mix(c, '#1c0f38', .25)); p.poly([[17, 14], [29, 14 + u], [26, 17 + u * .4], [23, 16 + u * .2], [17, 19]], c); p.ell(15.5, 15, 5, 5, c); p.poly([[11, 12], [12, 7], [14, 11]], c); p.poly([[17, 11], [19, 7], [20, 12]], c); p.px('#ffe04a', 14, 14, 18, 14, 14, 15, 18, 15); p.px('#ffffff', 14, 18, 17, 18); }
      if (k === 'bug') { p.ell(12, 9 + q, 5, 3 - q, '#d8f0ea', 1); p.ell(19, 9 + q, 5, 3 - q, '#eefaf4', 1); p.ell(13, 16, 6, 3.6, c); p.rect(9, 14, 2, 5, dk); p.rect(13, 13, 2, 6, dk); p.ell(20, 15, 3, 3, dk); p.px('#ff5a4a', 21, 14, 22, 15); p.line(22, 17, 26, 20, '#f0e8d8'); }
      if (k === 'beast') { const l = q ? 3 : -2; p.rect(8 - l * .5, 20, 3, 6, dk); p.rect(18 + l * .5, 20, 3, 6, dk); p.rect(10 + l * .5, 20, 3, 6, c); p.rect(16 - l * .5, 20, 3, 6, c); p.ell(14, 17, 9, 5, c); p.poly([[5, 15], [1, 11 + q], [6, 18]], c); p.ell(22, 14, 5, 4.4, c); p.rect(25, 14, 4, 4, mix(c, '#fff0dc', .3)); p.poly([[18, 11], [19, 6], [22, 10]], c); p.px('#1a1020', 28, 14); p.px('#ff4a3a', 23, 12, 24, 13); if (c2) { p.line(26, 18, 28, 14, '#fff4dc', 2); p.poly([[8, 12], [12, 9], [20, 10], [16, 14]], '#5a3626'); } else p.px('#ffffff', 26, 18, 28, 18); }
      if (k === 'toad') { p.ell(15, 19 + q, 9, 7 - q, c); p.ell(16, 22, 7, 4, mix(c, '#fff0b0', .55)); p.rect(5, 23, 6, 3, dk); p.rect(19, 23, 6, 3, dk); p.ell(12, 12 + q, 3, 3, c); p.ell(20, 12 + q, 3, 3, c); p.ell(12.5, 12 + q, 1.6, 1.6, '#ffe26a', 1); p.ell(20.5, 12 + q, 1.6, 1.6, '#ffe26a', 1); p.px('#1a1020', 13, 12 + q, 21, 12 + q); p.line(11, 19 + q, 23, 19 + q, dk); }
      if (k === 'crab') { for (let i = 0; i < 3; i++) { p.line(8 + i * 5, 22, 6 + i * 6 + (i + q) % 2, 26, dk, 2); } p.ell(15, 18, 9, 6, c); p.rect(6, 20, 19, 2, mix(c, '#1c0f38', .35)); p.ell(12, 15, 2, 1.4, mix(c, '#fff', .5), 1); p.ell(25, 17 + q, 3.4, 3, c); p.line(24, 15 + q, 27, 13 + q, c, 2); p.eye(20, 17, '#1a1020', 3); p.eye(23, 17, '#1a1020', 2); }
      if (k === 'man') {
        const l = q ? 3 : -2; p.rect(11 - l * .5, 21, 4, 6, c2); p.rect(16 + l * .5, 21, 4, 6, mix(c2, '#1c0f38', .3));
        p.poly([[10, 13 + q], [20, 13 + q], [21, 23], [9, 23]], c2); p.ell(16, 9 + q, 5, 5, c);
        if (horn) { p.line(12, 5 + q, 9, 1 + q, '#f0dcb0', 2); p.line(19, 5 + q, 22, 1 + q, '#f0dcb0', 2); p.line(9, 21, 4, 17 + q * 3, c, 2); p.poly([[3, 17 + q * 3], [6, 14 + q * 3], [6, 18 + q * 3]], c); }
        const glow = horn ? '#ffe04a' : w === 'staff' ? '#ff5a8a' : '#2a1428'; p.eye(16, 9 + q, glow); p.eye(20, 9 + q, glow);
        if (w === 'staff') { p.poly([[10, 12 + q], [11, 4 + q], [16, 1 + q], [21, 5 + q], [15, 6 + q], [13, 12 + q]], c); p.rect(24, 6 + q, 2, 20, '#6a4a3a'); p.ell(24.5, 5 + q, 2.6, 2.6, '#ff5a8a'); p.rect(14, 14 + q, 2, 8, '#d8a43a', 1); }
        p.rect(20, 15 + q, 5, 3, c);
        if (w === 'pick') { p.line(24, 9 + q, 24, 20 + q, '#8a5a3c', 2); p.line(20, 10 + q, 28, 10 + q, '#c8ccd8', 2); p.rect(11, 3 + q, 10, 3, '#e0b04a'); p.px('#fff6b0', 20, 3 + q, 20, 4 + q); }
        if (w === 'sword') { p.rect(25, 4 + q, 2, 13, '#d8dce8'); p.rect(23, 16 + q, 6, 1, '#e0b04a', 1); p.rect(11, 3 + q, 10, 3, c2); }
        if (w === 'fork') { p.line(26, 6 + q, 26, 25, '#4a2a2a', 1); p.line(24, 3 + q, 24, 7 + q, '#ffb84a'); p.line(26, 2 + q, 26, 7 + q, '#ffb84a'); p.line(28, 3 + q, 28, 7 + q, '#ffb84a'); }
      }
      if (k === 'bomb') { p.rect(11 + q, 24, 3, 3, '#e08a3a'); p.rect(18 - q, 24, 3, 3, '#e08a3a'); p.ell(15.5, 18, 7, 7, c); p.rect(14, 9, 4, 3, '#8a90a4'); p.line(16, 9, 19, 5, '#e8d8b0'); p.px(q ? '#ffffff' : '#ffb03a', 19, 4, 20, 4, 20, 5, 19, 3); p.eye(17, 17, '#ffd23e', 3); p.eye(20, 17, '#ffd23e', 3); }
      if (k === 'eye') { p.ell(15, 16 + q, 8, 8, c); p.ell(17, 16 + q, 5, 5, '#fff6e4'); p.ell(18, 16 + q, 2.6, 3, '#c0304a'); p.px('#1a1020', 19, 15 + q, 19, 16 + q, 19, 17 + q); for (const a of [-2.6, -2, -1.4, -.8]) p.line(15 + Math.cos(a) * 8, 16 + q + Math.sin(a) * 8, 15 + Math.cos(a) * 11, 16 + q + Math.sin(a) * 11, c); }
      if (k === 'wisp') { p.poly([[15, 4 + q], [22, 14], [19, 24], [15, 26 - q], [11, 24], [8, 14]], c); p.ell(15, 15, 4, 5, mix(c, '#ffffff', .6), 1); p.eye(15, 13, '#24407a', 3); p.eye(18, 13, '#24407a', 3); p.poly([[5, 12 + q], [8, 15], [6, 18]], c); p.poly([[25, 12 - q], [22, 15], [24, 18]], c); }
      if (k === 'ghost') { p.poly([[9, 12], [12, 6], [18, 5], [22, 10], [23, 22], [20, 26 - q * 2], [17, 23], [14, 26 - q], [11, 23], [7, 26 - q * 2]], c); p.poly([[14, 9], [21, 9], [21, 15], [16, 15]], '#160c26', 1); p.px('#fff0a0', 16, 11, 19, 11, 16, 12, 19, 12); p.line(21, 16, 26, 14 + q, c, 2); }
      if (k === 'fish') { p.poly([[7, 16], [1, 11 + q * 2], [2, 21 - q * 2]], c); p.ell(15, 16, 9, 5, c); p.poly([[12, 12], [16, 7], [19, 12]], mix(c, '#1c0f38', .2)); p.ell(20, 14.5, 1.8, 1.8, '#ffffff', 1); p.px('#1a1020', 21, 14); p.line(19, 19, 24, 18, '#1a1020'); p.px('#ffffff', 20, 18, 22, 18, 21, 20, 23, 19); }
      if (k === 'jelly') { p.ell(15, 12, 8, 7 - q, c); p.rect(7, 13, 17, 3, c); for (let i = 0; i < 4; i++) p.line(9 + i * 4, 16, 9 + i * 4 + ((i + q) % 2 ? 2 : -1), 25 - q * 2, mix(c, '#ffffff', .3)); p.eye(14, 12, '#3a1a4a', 2); p.eye(18, 12, '#3a1a4a', 2); p.ell(11, 9, 2, 1.2, '#ffffff', 1); }
      if (k === 'urchin') { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + q * .15; p.line(15, 17, 15 + Math.cos(a) * 11, 17 + Math.sin(a) * 9, mix(c, '#fff', .35)); } p.ell(15, 17, 6, 6, c); p.eye(15, 15, '#ffe04a', 3); p.eye(18, 15, '#ffe04a', 3); }
      return p.done();
    });
  },
  // 80x72, feet at y=69, centre 40, facing right
  boss(id, f) {
    return this.get('b' + id + f, () => {
      const p = new Painter(80, 72), c = BOSSES[id].c, q = f ? 1 : 0, dk = mix(c, '#1c0f38', .45), lt = mix(c, '#fff0dc', .35), horn = '#f0dcb0';
      if (id === 'thornhide') { for (const [x, s] of [[20, 1], [30, -1], [48, 1], [57, -1]]) p.rect(x + s * q * 3, 54, 8, 15, s > 0 ? dk : c); p.ell(39, 43, 27, 18, c); for (let i = 0; i < 8; i++) p.poly([[14 + i * 6, 31 - Math.sin(i / 7 * 3) * 5], [17 + i * 6, 14 + (i % 2) * 5 + q], [21 + i * 6, 31 - Math.sin(i / 7 * 3) * 5]], '#4f8a3e'); p.ell(60, 44, 14, 12, c); p.rect(68, 43, 9, 10, lt); p.px('#2a1420', 75, 46, 75, 47, 72, 46, 72, 47); p.poly([[66, 55], [74, 58], [79, 42], [72, 52]], '#fff4dc'); p.ell(63, 39, 2.4, 2, '#ff3a2a', 1); p.poly([[52, 34], [50, 22], [59, 31]], dk); p.line(57, 35, 66, 37, dk, 2); p.poly([[60, 33], [66, 22], [66, 35]], horn); }
      if (id === 'croak') { p.ell(39, 45 + q, 32, 23 - q, c); p.ell(43, 55, 25, 13, mix(c, '#f4eaa0', .6)); p.rect(6, 60, 20, 9, dk); p.rect(54, 60, 20, 9, dk); for (const [x, y] of [[20, 34], [14, 46], [30, 28], [24, 48]]) p.ell(x, y + q, 3.4, 2.6, lt); for (const x of [36, 58]) { p.ell(x, 23 + q, 8, 8, c); p.ell(x + 1, 23 + q, 5, 5, '#ffd84a'); p.rect(x + 1, 20 + q, 2, 7, '#1a1020', 1); } p.line(28, 46 + q, 70, 43 + q, '#2a1420', 2); p.poly([[33, 47 + q], [36, 47 + q], [34, 53 + q]], '#fff'); p.poly([[62, 45 + q], [66, 45 + q], [64, 51 + q]], '#fff'); p.poly([[42, 15 + q], [44, 6 + q], [47, 11 + q], [50, 4 + q], [53, 11 + q], [57, 7 + q], [56, 16 + q]], '#e8b23c'); }
      if (id === 'shardback') { p.rect(20 - q, 52, 13, 17, dk); p.rect(44 + q, 52, 13, 17, c); p.poly([[14, 28], [30, 15], [54, 18], [64, 34], [56, 56], [20, 56]], c); for (const [x, h, w] of [[16, 20, 7], [26, 26, 8], [36, 22, 7], [46, 14, 6]]) p.poly([[x - w / 2, 26], [x - 3, 26 - h + q], [x + w, 25]], '#6af0f0'); p.poly([[42, 26], [60, 24], [66, 34], [60, 42], [44, 42]], lt); p.rect(48, 32, 5, 3, '#ffef8a', 1); p.rect(57, 32, 5, 3, '#ffef8a', 1); p.ell(66, 50 + q * 2, 9, 9, c); p.ell(12, 50 - q * 2, 8, 9, dk); p.poly([[34, 45], [40, 41], [44, 48], [38, 53]], '#6af0f0'); }
      if (id === 'pharaoh') { const u = f ? -14 : 2; p.poly([[34, 30], [6, 18 + u], [2, 34 + u * .5], [30, 44]], '#8af0e0'); p.poly([[46, 30], [74, 18 + u], [78, 34 + u * .5], [50, 44]], '#b8fff0'); p.ell(40, 42, 17, 20, '#2a8a94'); p.line(40, 26, 40, 62, '#123a4a', 2); for (const y of [40, 48, 56]) { p.line(24, y, 14, y + 8, '#123a4a', 2); p.line(56, y, 66, y + 8, '#123a4a', 2); } p.poly([[24, 32], [28, 10], [52, 10], [58, 32], [50, 34], [31, 34]], c); for (let i = 0; i < 5; i++) p.line(28 + i * 6, 12, 27 + i * 6, 32, '#2a5ab0', 2); p.ell(42, 23, 9, 10, '#2f3a50'); p.rect(38, 21, 4, 3, '#ff4a6a', 1); p.rect(46, 21, 4, 3, '#ff4a6a', 1); p.ell(40, 5 + q, 5, 4.5, '#ff8a2e'); }
      if (id === 'rimewyrm') { p.ell(34, 38, 20, 14, c); p.poly([[44, 28], [70, 32], [76, 40], [68, 46], [46, 50]], lt); p.poly([[46, 48], [70, 48 + q * 3], [66, 54 + q * 3], [44, 54]], c); for (let i = 0; i < 4; i++) p.poly([[52 + i * 6, 46], [55 + i * 6, 46], [53 + i * 6, 51]], '#fff'); p.poly([[36, 28], [20, 8], [46, 25]], '#f4fcff'); p.poly([[28, 28], [8, 14], [36, 26]], '#d8ecfa'); p.ell(54, 34, 3, 2.4, '#2a3a9a', 1); p.px('#fff', 55, 33); for (let i = 0; i < 5; i++) p.poly([[14 + i * 5, 28], [12 + i * 5, 18 + i], [19 + i * 5, 27]], '#eafaff'); }
      if (id === 'lure') { p.poly([[14, 40], [0, 24 + q * 3], [4, 40], [0, 58 - q * 3]], dk); p.ell(40, 42, 28, 20, c); p.poly([[30, 26], [38, 12], [52, 24]], dk); p.poly([[44, 44], [70, 38], [72, 52], [50, 58]], '#1a0c20', 1); for (let i = 0; i < 6; i++) { p.poly([[46 + i * 4.4, 42 - i * .7], [49 + i * 4.4, 42 - i * .7], [47.5 + i * 4.4, 49]], '#f4fce4'); p.poly([[49 + i * 4, 58 - i], [52 + i * 4, 57 - i], [50.5 + i * 4, 51]], '#f4fce4'); } p.ell(53, 32, 5, 5, '#fff8d8'); p.ell(54.5, 32, 2, 2.4, '#1a1020', 1); for (let i = 0; i < 12; i++) p.rect(46 + i * 2, 20 - Math.round(Math.sin(i / 11 * 3) * 12), 2, 2, lt, 1); p.ell(71, 20 + q, 5, 5, '#fff2a0'); p.ell(70, 18 + q, 2, 2, '#ffffff', 1); }
      if (id === 'titan') { p.rect(26 - q, 54, 11, 15, dk); p.rect(43 + q, 54, 11, 15, dk); p.poly([[18, 26], [60, 26], [56, 56], [24, 56]], c); p.ell(17, 30, 9, 8, c); p.ell(61, 30, 9, 8, c); p.poly([[34, 34], [46, 34], [43, 50], [37, 50]], '#ff8a1e'); p.poly([[37, 37], [43, 37], [41, 46], [39, 46]], '#fff0a0', 1); p.line(28, 40, 33, 48, '#ff8a1e'); p.line(52, 38, 48, 50, '#ff8a1e'); p.ell(40, 18, 9, 9, '#7a2a2e'); p.poly([[32, 14], [20, 10], [18, -1], [26, 6], [36, 9]], horn); p.poly([[48, 14], [60, 10], [62, -1], [54, 6], [44, 9]], horn); p.rect(37, 16, 4, 3, '#fff04a', 1); p.rect(45, 16, 4, 3, '#fff04a', 1); p.line(37, 23, 47, 23, '#1a0a12', 2); p.px('#fff', 38, 23, 41, 23, 44, 23); p.rect(64, 20 + q * 2, 3, 46, '#6a4a3a'); p.rect(57, 10 + q * 2, 18, 13, '#9aa0b4'); p.rect(57, 15 + q * 2, 18, 3, '#ff8a1e', 1); p.ell(65, 42, 5, 5, c); }
      if (id === 'snuffer') { const u = q * 4; p.poly([[34, 26], [6, 6 + u], [0, 34 + u], [10, 30 + u], [14, 44 + u], [32, 42]], '#4a1a3a'); p.poly([[46, 26], [70, 4 + u], [79, 32 + u], [69, 30 + u], [65, 42 + u], [48, 42]], '#6a2448'); p.poly([[30, 22], [50, 22], [58, 62], [52, 69 - q * 2], [45, 63], [38, 69 - q], [32, 63], [24, 69 - q * 2], [22, 60]], c); p.rect(38, 24, 4, 34, '#b0304e', 1); p.poly([[32, 22], [34, 8], [41, 4], [49, 9], [50, 22]], c); p.ell(42, 16, 6, 7, '#e8e0d4'); p.rect(39, 14, 3, 4, '#1a0a20', 1); p.rect(45, 14, 3, 4, '#1a0a20', 1); p.px('#ff4a7a', 40, 16, 46, 16); p.poly([[35, 9], [26, 2], [28, -2], [38, 5]], horn); p.poly([[48, 9], [57, 2], [55, -2], [45, 5]], horn); p.rect(60, 14 + q, 2, 52, '#c8a04a'); p.poly([[56, 16 + q], [66, 16 + q], [61, 3 + q]], '#e0b85a'); p.ell(59, 38, 3.4, 3.4, '#e8e0d4'); }
      return p.done();
    });
  },
  pet(id, f) { // 26x22, feet at y=20, centre 13
    return this.get('pet' + id + f, () => {
      const p = new Painter(26, 22), c = PETS[id].c, q = f ? 1 : 0, lt = mix(c, '#ffffff', .5), dk = mix(c, '#1c0f38', .4), E = '#1a1020';
      const quad = (ears, tail) => { p.rect(8 - q, 16, 2, 4, dk); p.rect(15 + q, 16, 2, 4, dk); p.rect(10 + q, 16, 2, 4, c); p.rect(17 - q, 16, 2, 4, c); p.ell(12, 14, 6, 3.6, c); p.ell(18.5, 10, 4.4, 4, c); p.ell(20.5, 12, 2.6, 1.8, lt, 1); p.px(E, 23, 11); p.eye(20, 8, E); p.eye(17, 8, E); ears(); tail(); };
      if (id === 'fox') quad(() => { p.poly([[14, 8], [14, 2], [18, 6]], c); p.poly([[19, 6], [22, 2], [22, 8]], c); }, () => { p.poly([[7, 13], [1, 6 + q], [3, 14], [6, 16]], c); p.ell(2, 8 + q, 1.6, 2, '#fff4e0', 1); });
      if (id === 'cat') quad(() => { p.poly([[14, 7], [14, 3], [17, 6]], c); p.poly([[19, 6], [22, 3], [22, 7]], c); p.px(dk, 10, 11, 12, 11, 14, 11); }, () => { p.line(6, 13, 3, 8, c, 2); p.line(3, 8, 5 + q, 4, c, 2); });
      if (id === 'pup') quad(() => { p.poly([[14, 7], [12, 11], [16, 8]], dk); p.line(16, 6, 15, 3, '#f0dcb0'); p.line(21, 6, 22, 3, '#f0dcb0'); p.px('#ffe04a', 20, 8, 17, 8); }, () => { p.line(6, 13, 2, 9 + q * 2, c, 2); p.px('#ffb03a', 1, 8 + q * 2, 2, 8 + q * 2, 1, 7 + q * 2); });
      if (id === 'frog') { p.ell(13, 15 + q, 7, 5 - q, c); p.ell(14, 17, 5, 2.4, lt); p.rect(5, 18, 5, 2, dk); p.rect(16, 18, 5, 2, dk); p.ell(10, 9 + q, 2.6, 2.6, c); p.ell(17, 9 + q, 2.6, 2.6, c); p.px(E, 11, 9 + q, 18, 9 + q, 11, 8 + q, 18, 8 + q); p.line(11, 15 + q, 18, 15 + q, dk); p.poly([[11, 6 + q], [14, 1 + q], [16, 6 + q]], '#6fae4a'); }
      if (id === 'moth') { const u = q * 4; p.poly([[12, 10], [2, 3 + u], [3, 12 + u * .5], [11, 14]], c); p.poly([[14, 10], [24, 3 + u], [23, 12 + u * .5], [15, 14]], c); p.ell(6, 8 + u * .6, 1.6, 1.6, '#fff6c0', 1); p.ell(20, 8 + u * .6, 1.6, 1.6, '#fff6c0', 1); p.ell(13, 12, 2.6, 5, '#f4f0e0'); p.px(E, 12, 9, 15, 9); p.line(12, 7, 9, 3, lt); p.line(14, 7, 17, 3, lt); }
      if (id === 'owl') { const u = q ? -4 : 3; p.poly([[9, 11], [1, 9 + u], [3, 15 + u], [9, 16]], '#c8dcf0'); p.poly([[17, 11], [25, 9 + u], [23, 15 + u], [17, 16]], '#c8dcf0'); p.ell(13, 12, 5.4, 6.4, c); p.ell(10.6, 9, 2, 2, '#ffd23e', 1); p.ell(15.6, 9, 2, 2, '#ffd23e', 1); p.px(E, 11, 9, 16, 9); p.px('#ff9a3a', 13, 11, 13, 12); p.px('#a8c0dc', 11, 14, 14, 15, 12, 16); }
      if (id === 'turtle') { p.ell(12, 12, 7, 5, c); p.ell(9, 11, 1.6, 1.4, lt, 1); p.ell(14, 10, 1.6, 1.4, lt, 1); p.ell(12, 14, 1.6, 1.2, lt, 1); p.ell(21, 12, 3, 2.8, '#c8e89a'); p.px(E, 22, 11, 22, 12); p.poly([[15, 15], [20, 20 - q * 4], [13, 17]], '#c8e89a'); p.poly([[8, 15], [3, 19 - q * 3], [10, 17]], '#c8e89a'); }
      if (id === 'garg') { const u = q ? -4 : 3; p.poly([[10, 10], [1, 4 + u], [3, 12 + u], [10, 14]], dk); p.poly([[16, 10], [25, 4 + u], [23, 12 + u], [16, 14]], dk); p.ell(13, 14, 4.6, 5, c); p.ell(14, 8, 4.4, 4, c); p.line(11, 5, 9, 2, '#e8e0d0'); p.line(17, 5, 19, 2, '#e8e0d0'); p.eye(13, 7, '#ffe04a'); p.eye(16, 7, '#ffe04a'); p.px('#ffffff', 13, 10, 16, 10); }
      return p.done();
    });
  },
  cage() { return this.get('cage', () => { const p = new Painter(34, 34); p.rect(3, 4, 28, 3, '#8a90a4'); p.rect(3, 29, 28, 4, '#8a90a4'); for (const x of [4, 10, 16, 22, 28]) p.rect(x, 6, 2, 24, '#6a7084'); p.rect(15, 0, 4, 4, '#8a90a4'); p.rect(14, 16, 6, 6, '#e8b23c'); return p.done(); }); },
  segment(i) { return this.get('seg' + i, () => { const p = new Painter(30, 30), r = 11 - i * .9; p.ell(15, 16, r, r, i % 2 ? '#7cc0e8' : '#8fd0f0'); p.poly([[12, 16 - r], [10, 14 - r], [18, 17 - r]], '#f4fcff'); return p.done(); }); },

  prop(k, reg) {
    return this.get('p' + k + reg.id, () => {
      const p = new Painter(64, 72), g = reg.top, wd = '#6a4638'; // base y=71, centre 32
      const leaf = (x, y, r, c) => { p.ell(x, y, r, r * .8, c); };
      if (k === 'tree') { p.rect(29, 34, 6, 38, wd); p.line(32, 44, 42, 34, wd, 3); leaf(20, 26, 14, mix(g, '#1a4a4a', .4)); leaf(44, 24, 14, mix(g, '#1a4a4a', .25)); leaf(32, 16, 17, g); leaf(26, 11, 7, mix(g, '#f4f0a0', .3)); }
      if (k === 'fern') { for (let i = -3; i <= 3; i++) p.line(32, 71, 32 + i * 5, 58 + Math.abs(i) * 3, mix(g, '#1a4a4a', Math.abs(i) * .1), 2); }
      if (k === 'shroom') { p.rect(30, 60, 4, 12, '#f0e0c0'); p.ell(32, 58, 9, 6, '#e0584a'); p.px('#ffeeda', 28, 56, 29, 56, 34, 55, 36, 58); p.rect(41, 66, 2, 6, '#f0e0c0'); p.ell(42, 65, 4, 3, '#e0584a'); }
      if (k === 'flower') { for (const [x, h, c] of [[24, 10, '#ffd86a'], [32, 14, '#ff8aa8'], [40, 9, '#c0a0ff']]) { p.line(x, 71, x, 71 - h, g); p.ell(x, 70 - h, 2.6, 2.6, c); p.px('#fff6c0', x, 70 - h); } }
      if (k === 'deadtree') { p.poly([[28, 71], [30, 30], [34, 30], [37, 71]], '#4a4238'); p.line(32, 40, 16, 22, '#4a4238', 3); p.line(33, 34, 48, 16, '#4a4238', 3); p.line(20, 27, 12, 30, '#4a4238', 2); p.line(42, 23, 52, 24, '#4a4238', 2); for (const x of [14, 20, 46, 50]) p.line(x, 26, x + 1, 40, '#7f9a4a'); }
      if (k === 'reed') { for (const [x, h] of [[24, 22], [30, 30], [36, 24], [41, 16]]) { p.line(x, 71, x + 1, 71 - h, '#7f9440'); p.rect(x, 66 - h, 3, 7, '#7a4a2a'); } }
      if (k === 'lily') { p.ell(32, 69, 10, 2, '#6fae4a'); p.ell(34, 66, 3, 3, '#ffc0dc'); }
      if (k === 'crystal' || k === 'crystal2') { const c = k === 'crystal' ? '#5fe0ea' : '#b58aff'; p.poly([[26, 71], [24, 50], [30, 38], [35, 50], [35, 71]], c); p.poly([[36, 71], [40, 56], [46, 52], [46, 71]], mix(c, '#2a2a7a', .25)); p.poly([[18, 71], [16, 60], [21, 56], [25, 71]], c); p.line(29, 42, 28, 66, '#ffffff'); }
      if (k === 'cart') { p.poly([[18, 54], [46, 54], [43, 66], [21, 66]], '#7a5a4a'); p.rect(17, 53, 31, 3, '#a8a8ba'); p.ell(25, 68, 3.4, 3.4, '#5a5a70'); p.ell(40, 68, 3.4, 3.4, '#5a5a70'); p.ell(27, 51, 4, 4, '#5fe0ea'); p.ell(36, 50, 5, 4, '#b58aff'); }
      if (k === 'lampost') { p.rect(31, 40, 2, 32, wd); p.line(32, 41, 40, 41, wd, 2); p.ell(40, 47, 3.4, 4, '#ffc65a'); }
      if (k === 'cactus') { p.rect(29, 40, 7, 32, '#4f9a5a'); p.rect(20, 50, 9, 4, '#4f9a5a'); p.rect(19, 42, 4, 10, '#4f9a5a'); p.rect(36, 56, 8, 4, '#4f9a5a'); p.rect(42, 46, 4, 12, '#4f9a5a'); p.ell(32, 39, 3, 2, '#ff7a9a'); }
      if (k === 'pillar') { const c = reg.id === 'keep' ? '#6f6a94' : '#e0b070'; p.rect(25, 24, 14, 44, c); for (const x of [28, 32, 36]) p.line(x, 26, x, 66, mix(c, '#2a1648', .3)); p.rect(21, 20, 22, 5, c); p.rect(21, 67, 22, 5, c); }
      if (k === 'skull') { p.ell(32, 64, 9, 7, '#f0e4c8'); p.rect(28, 68, 10, 4, '#f0e4c8'); p.rect(33, 62, 3, 4, '#3a2430', 1); p.rect(38, 62, 2, 4, '#3a2430', 1); p.poly([[24, 60], [14, 52], [22, 64]], '#e0d0a8'); }
      if (k === 'urn') { p.ell(32, 62, 7, 9, '#c0683e'); p.rect(28, 51, 9, 3, '#d8844e'); p.rect(26, 60, 13, 2, '#2a5ab0', 1); }
      if (k === 'snowpine') { p.rect(30, 58, 5, 14, wd); for (let i = 0; i < 4; i++) { p.poly([[32, 14 + i * 11], [48 - (3 - i) * 3, 32 + i * 11], [16 + (3 - i) * 3, 32 + i * 11]], '#2f6a6a'); p.poly([[32, 13 + i * 11], [38, 21 + i * 11], [26, 21 + i * 11]], '#f8fdff'); } }
      if (k === 'iceshard') { p.poly([[22, 71], [28, 44], [33, 71]], '#c8f0ff'); p.poly([[32, 71], [40, 54], [44, 71]], '#9ad8f4'); }
      if (k === 'snowman') { p.ell(32, 63, 9, 8, '#f6fcff'); p.ell(32, 51, 6, 6, '#f6fcff'); p.px('#1a1020', 33, 50, 36, 50); p.poly([[35, 52], [42, 53], [35, 54]], '#ff8a3a'); p.rect(27, 55, 11, 2, '#d2413c'); }
      if (k === 'rockp') { p.poly([[18, 71], [22, 60], [32, 56], [42, 62], [46, 71]], reg.ground); }
      if (k === 'coral') { for (const [x, y] of [[20, 50], [28, 42], [38, 46], [45, 54]]) { p.line(32, 71, x, y + 8, '#ff7a8a', 3); p.line(x, y + 8, x, y, '#ff7a8a', 3); p.ell(x + 1, y, 2.4, 2, '#ffb0a8'); } }
      if (k === 'coral2') { p.ell(32, 60, 13, 11, '#f0b84a'); for (let i = 0; i < 5; i++) p.line(22 + i * 5, 54, 24 + i * 4, 70, '#b87a3a'); }
      if (k === 'kelpp') { for (const x of [22, 32, 42]) for (let y = 20 + (x % 3) * 8; y < 72; y += 1) p.rect(x + Math.round(Math.sin(y / 6 + x) * 3), y, 3, 1, y % 8 < 3 ? '#4fc88a' : '#2f9a7a', 1); }
      if (k === 'shell') { p.ell(32, 66, 8, 6, '#ffd0c0'); for (let i = -2; i <= 2; i++) p.line(32, 71, 32 + i * 3, 61, '#e08a8a'); }
      if (k === 'anvil') { p.rect(24, 58, 18, 5, '#8a90a4'); p.poly([[24, 58], [14, 59], [24, 63]], '#8a90a4'); p.rect(29, 63, 8, 4, '#6a7084'); p.rect(26, 67, 14, 5, '#8a90a4'); }
      if (k === 'furnace') { p.rect(18, 40, 28, 32, '#5a4048'); p.rect(26, 22, 12, 18, '#4a343c'); p.ell(32, 60, 8, 8, '#ff8a1e'); p.ell(32, 63, 5, 5, '#ffe08a', 1); p.rect(23, 58, 18, 1, '#2a1a20', 1); }
      if (k === 'chainp') { p.rect(30, 26, 3, 46, '#4a343c'); p.poly([[33, 28], [48, 32], [33, 42]], '#c22e3a'); p.poly([[24, 20], [31, 28], [38, 20], [31, 24]], '#c22e3a'); }
      if (k === 'candle') { for (const [x, h] of [[24, 14], [32, 24], [40, 10]]) { p.rect(x - 2, 71 - h, 5, h + 1, '#f0e4cc'); p.poly([[x, 62 - h], [x + 3, 68 - h], [x, 71 - h], [x - 2, 68 - h]], '#c06aff'); } }
      if (k === 'banner') { p.rect(31, 12, 2, 60, '#c8a04a'); p.poly([[33, 14], [50, 14], [50, 46], [42, 40], [33, 46]], '#a02a4a'); p.ell(41, 27, 4, 4, '#e8b85a'); p.ell(41, 27, 2, 2, '#1a0a20', 1); }
      if (k === 'statue') { p.rect(20, 62, 24, 10, '#77779a'); p.poly([[26, 62], [28, 38], [36, 38], [40, 62]], '#8f8fb4'); p.ell(32, 33, 5, 6, '#8f8fb4'); p.poly([[28, 42], [12, 30], [16, 50]], '#77779a'); p.poly([[36, 42], [52, 30], [48, 50]], '#77779a'); }
      return p.done();
    });
  },
  building(kind, reg) {
    return this.get('bd' + kind + reg.id, () => {
      const p = new Painter(130, 130), wall = { smith: '#b08a6a', alch: '#8aa08a', chapel: '#e6dcc8', inn: '#c8a070', house: '#b89a80' }[kind], roof = { smith: '#6a5a7a', alch: '#4a7a8a', chapel: '#4a6ac0', inn: '#c0503e', house: '#8a4a4a' }[kind], tb = '#5a3a34', lit = '#ffd66a', B = 129;
      const win = (x, y, w = 11, h = 12, c = lit) => { p.rect(x - 1, y - 1, w + 2, h + 2, tb); p.rect(x, y, w, h, c, 1); p.rect(x + (w >> 1), y, 1, h, tb, 1); p.rect(x, y + (h >> 1), w, 1, tb, 1); };
      const door = (x, w = 18, h = 28) => { p.rect(x - 2, B - h - 2, w + 4, h + 3, tb); p.rect(x, B - h, w, h + 1, '#8a5a3c'); p.line(x + w / 3, B - h, x + w / 3, B, tb); p.line(x + w * 2 / 3, B - h, x + w * 2 / 3, B, tb); p.px('#ffe08a', x + w - 4, B - 13, x + w - 4, B - 12); };
      if (kind === 'chapel') {
        p.rect(24, 62, 82, 68, wall); p.poly([[16, 64], [65, 34], [114, 64]], roof); p.rect(51, 26, 28, 50, wall); p.poly([[47, 28], [65, 0], [83, 28]], roof); p.ell(65, 46, 9, 9, tb, 1);
        ['#ff6a5a', '#ffc65a', '#7fe0a0', '#6ab0ff', '#c08aff', '#ff8ac0'].forEach((c, i) => { const a = i / 6 * TAU; p.ell(65 + Math.cos(a) * 4.6, 46 + Math.sin(a) * 4.6, 2.6, 2.6, c); }); p.ell(65, 46, 2, 2, '#fff6d0', 1);
        for (const x of [32, 90]) { p.rect(x - 1, 76, 11, 32, tb); p.rect(x, 78, 9, 9, '#ffc65a', 1); p.rect(x, 87, 9, 10, '#6ab0ff', 1); p.rect(x, 97, 9, 10, '#ff6a5a', 1); p.rect(x + 4, 78, 1, 29, tb, 1); } door(55, 20, 34); p.rect(64, -4 + 6, 2, 6, '#ffe08a', 1);
      } else {
        const top = kind === 'inn' ? 48 : kind === 'house' ? 74 : 66; p.rect(20, top, 90, B - top + 1, wall); for (const x of [20, 62, 107]) p.rect(x, top, 3, B - top + 1, tb); p.rect(20, top + 28, 90, 3, tb); if (kind === 'inn') p.rect(20, top + 54, 90, 2, tb);
        p.poly([[10, top + 3], [30, top - 28], [100, top - 28], [120, top + 3]], roof); for (let i = 0; i < 5; i++) p.line(16 + i * 4, top - 4 - i * 6, 114 - i * 4, top - 4 - i * 6, mix(roof, '#2a1648', .35));
        p.rect(88, top - 38, 10, 16, '#7a6a70'); door(72); if (kind === 'inn') { win(30, 56); win(46, 56); win(74, 56); win(90, 56); } win(30, top + 34, 12, 14); win(47, top + 34, 10, 14);
        if (kind === 'smith') { p.rect(26, 106, 34, 24, '#4a4050'); p.ell(43, 119, 11, 9, '#ff8a1e'); p.ell(43, 122, 7, 6, '#ffe08a', 1); p.rect(2, 116, 17, 4, '#8a90a4'); p.rect(7, 120, 7, 9, '#6a7084'); }
        if (kind === 'alch') { p.rect(24, 108, 36, 3, tb); ['#ff5a5a', '#7fe0a0', '#c08aff', '#ffc65a'].forEach((c, i) => { p.ell(29 + i * 9, 104, 3.4, 3.4, c); p.rect(28 + i * 9, 98, 3, 3, '#f0ead8'); }); }
        const s = { smith: '#c8ccd8', alch: '#ff6a8a', inn: '#e8b23c' }[kind]; if (s) { p.line(108, top + 14, 124, top + 14, tb, 2); p.rect(113, top + 17, 14, 13, tb); if (kind === 'smith') { p.line(116, top + 27, 123, top + 20, s, 2); } if (kind === 'alch') { p.ell(120, top + 25, 3.4, 3.4, s); p.rect(119, top + 19, 2, 4, '#f0ead8'); } if (kind === 'inn') { p.rect(116, top + 20, 6, 8, s); p.rect(116, top + 19, 6, 2, '#ffffff', 1); p.rect(122, top + 22, 2, 4, s, 1); } }
      }
      return p.done();
    });
  },
  thing(k, f = 0) {
    return this.get('t' + k + f, () => {
      let p = new Painter(24, 24);
      if (k === 'chest') { p.rect(3, 13, 18, 10, '#a8663a'); if (f) { p.poly([[3, 12], [4, 5], [20, 5], [21, 12]], '#6a3a2a'); p.rect(4, 12, 16, 2, '#ffe08a', 1); } else p.ell(12, 12, 9, 5, '#c07a44'); if (!f) p.rect(3, 13, 18, 1, '#5a3024', 1); for (const x of [4, 17]) p.rect(x, f ? 14 : 9, 3, f ? 9 : 14, '#e8b23c'); p.rect(10, 13, 4, 5, '#ffe08a'); }
      if (k === 'pot') { p.ell(12, 17, 6, 6, '#c8744a'); p.rect(9, 9, 7, 3, '#e0905e'); p.rect(7, 16, 11, 2, '#f0d0a0', 1); }
      if (k === 'crate') { p.rect(4, 8, 16, 16, '#a8703c'); p.line(5, 9, 18, 22, '#6a4028', 2); p.rect(4, 8, 16, 2, '#c88a4e'); p.rect(4, 21, 16, 2, '#7a4a2c'); }
      if (k === 'coin') { const w = [4, 3, 1, 3][f]; p.ell(12, 12, w, 4, '#ffc93e'); if (w > 2) p.px('#fff4b8', 11, 10, 11, 11); }
      if (k === 'heart') { p.ell(9.5, 10, 3, 3, '#ff5a6a'); p.ell(14.5, 10, 3, 3, '#ff5a6a'); p.poly([[6.5, 11], [17.5, 11], [12, 18]], '#ff5a6a'); p.px('#ffffff', 9, 9); }
      if (k === 'potion') { p.ell(12, 15, 5, 5, '#ff4a62'); p.rect(10, 6, 4, 5, '#e8f0f4'); p.rect(10, 5, 4, 2, '#a8703c'); p.px('#ffffff', 10, 13, 10, 14); }
      if (k === 'lamp') { p = new Painter(24, 44); p.rect(11, 16, 3, 28, '#4a3a4a'); p.rect(8, 41, 9, 3, '#5a4a5a'); p.rect(7, 4, 11, 13, '#4a3a4a'); p.rect(9, 6, 7, 9, f ? '#ffd66a' : '#2a2438', 1); if (f) p.ell(12, 11, 2, 3, '#ffffff', 1); p.poly([[6, 5], [12, 0], [18, 5]], '#6a5468'); }
      if (k === 'beacon') { p = new Painter(48, 60); p.poly([[12, 59], [17, 30], [31, 30], [36, 59]], '#8a8494'); for (let y = 36; y < 58; y += 7) p.line(15, y, 33, y, '#5a5468'); p.rect(8, 26, 32, 5, '#a8a2b4'); p.poly([[7, 27], [10, 18], [38, 18], [41, 27]], '#c8963e'); p.ell(24, 42, 4, 4, f ? '#ffd66a' : '#3a3448'); p.rect(12, 16, 24, 3, f ? '#ff8a2e' : '#3a3040'); }
      if (k === 'shrine') { p = new Painter(34, 44); p.rect(5, 36, 24, 7, '#a8a2b4'); p.rect(9, 30, 16, 7, '#c4bed0'); p.poly([[11, 30], [13, 14], [21, 14], [23, 30]], '#e6dfe8'); p.ell(17, 10, 4, 4.4, '#e6dfe8'); p.poly([[12, 16], [3, 8], [5, 24]], '#d4ccdc'); p.poly([[22, 16], [31, 8], [29, 24]], '#d4ccdc'); p.ell(17, 21, 2.6, 2.6, f ? '#5a5468' : '#ffd66a'); }
      if (k === 'bounce') { p = new Painter(24, 16); p.ell(12, 7 + f * 3, 9, 5 - f, '#ff7aa8'); p.rect(9, 9, 7, 7, '#f4e4cc'); p.px('#ffffff', 8, 5 + f * 3, 9, 4 + f * 3, 14, 5 + f * 3); }
      if (k === 'sign') { p.rect(11, 12, 2, 12, '#6a4638'); p.rect(4, 5, 16, 8, '#a8703c'); p.line(7, 8, 16, 8, '#5a3624'); p.line(7, 10, 13, 10, '#5a3624'); }
      if (k === 'well') { p = new Painter(44, 48); p.rect(8, 32, 28, 16, '#8a8494'); p.rect(6, 29, 32, 5, '#a8a2b4'); p.rect(10, 10, 3, 20, '#6a4638'); p.rect(31, 10, 3, 20, '#6a4638'); p.poly([[4, 12], [22, 1], [40, 12]], '#c0503e'); p.line(22, 12, 22, 25, '#e0d0b0'); }
      return p.done();
    });
  },
  icon(slot, tier, col) {
    return this.get(['i', slot, tier, col].join(), () => {
      if (['Sword', 'Bow', 'Staff', 'Daggers', 'Scythe', 'Sceptre'].includes(slot) || CLASS_WEAPON[slot]) { const c = mkCanvas(32, 32), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(16, 16); g.rotate(-Math.PI / 4); const w = this.weapon(slot, tier, col), ox = { Bow: 11, Daggers: 11, Sceptre: 15, Wraps: 9, Lute: 14, Boomstick: 13, Broom: 19, Spear: 18 }[slot] || 16; if (slot === 'Wraps') g.scale(2.1, 2.1); g.drawImage(w, -ox, -8); return c; }
      const p = new Painter(32, 32), au = '#e8b23c', gem = ['#ff5a6a', '#5ab0ff', '#7fe0a0', '#c08aff', '#ffd66a'][tier];
      if (slot === 'helm') { p.ell(16, 15, 9, 9, col); p.rect(7, 15, 18, 9, col); p.rect(14, 14, 11, 4, '#1a1020', 1); p.rect(18, 18, 3, 6, '#1a1020', 1); if (tier > 2) { p.poly([[7, 12], [2, 3], [11, 7]], au); p.poly([[25, 12], [30, 3], [21, 7]], au); } }
      if (slot === 'armor') { p.poly([[6, 7], [12, 5], [20, 5], [26, 7], [28, 14], [23, 15], [23, 27], [9, 27], [9, 15], [4, 14]], col); p.rect(9, 20, 14, 2, au); p.poly([[13, 5], [19, 5], [16, 11]], '#2a1a3a', 1); if (tier > 1) p.ell(16, 15, 2.4, 2.4, gem); }
      if (slot === 'boots') { p.rect(8, 6, 7, 16, col); p.rect(8, 21, 12, 5, col); p.rect(8, 9, 7, 2, au); p.rect(18, 4, 7, 14, mix(col, '#1c0f38', .3)); p.rect(18, 17, 11, 5, mix(col, '#1c0f38', .3)); }
      if (slot === 'ring') { for (let a = 0; a < TAU; a += .06) p.rect(16 + Math.cos(a) * 8, 19 + Math.sin(a) * 7, 2, 2, a > 3.6 && a < 5.4 ? mix(au, '#fff', .4) : au, 1); p.poly([[16, 3], [22, 9], [17, 14], [11, 9]], gem); }
      if (slot === 'charm') { for (let a = Math.PI; a < TAU; a += .08) p.rect(16 + Math.cos(a) * 9, 13 + Math.sin(a) * 9, 1, 1, '#d8c8a8', 1); p.poly([[7, 14], [25, 14], [16, 29]], au); p.poly([[11, 16], [21, 16], [16, 25]], gem); }
      if (slot === 'potion') { p.ell(16, 20, 8, 8, '#ff4a62'); p.rect(13, 6, 6, 7, '#e8f0f4'); p.rect(12, 4, 8, 3, '#a8703c'); p.ell(13, 18, 1.6, 2.2, '#ffffff', 1); }
      if (slot === 'elixir') { p.poly([[13, 12], [19, 12], [26, 27], [6, 27]], col); p.rect(13, 5, 6, 8, '#e8f0f4'); p.rect(12, 3, 8, 3, '#a8703c'); p.px('#ffffff', 11, 22, 12, 19); }
      return p.done();
    });
  },
  url(c) { return c._u || (c._u = c.toDataURL()); }
};
// stepped soft light used for glows; additive
function glow(col, r) { return Art.get('g' + col + r, () => { const c = mkCanvas(r * 2, r * 2), g = c.getContext('2d'), k = rgb(col), im = g.createImageData(r * 2, r * 2); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = 1 - Math.hypot(x - r + .5, y - r + .5) / r; if (d <= 0) continue; const q = Math.floor(d * 5 + bayer(x, y)) / 5, i = (y * r * 2 + x) * 4; im.data[i] = k[0]; im.data[i + 1] = k[1]; im.data[i + 2] = k[2]; im.data[i + 3] = q * q * 200; } g.putImageData(im, 0, 0); return c; }); }

// Skill icons are drawn from a tiny recipe each
const SKILL_ART = { charge: '#d2413c', whirl: '#c8d4ea', blades: '#ffd66a', banner: '#e8584a', sunfall: '#ffb03a', volley: '#8ad06a', snare: '#ff8ab0', falcons: '#7ae0ff', phoenix: '#ff7a2e', storm: '#ffe27a', fireball: '#ff6a2a', nova: '#9ae8ff', prism: '#ff8af0', well: '#a07aff', thunder: '#ffe84a', knives: '#7fe07a', step: '#8a6aff', moon: '#f4f0c0', smoke: '#c07aff', cuts: '#ff4a6a', spear: '#f0e8d0', wisps: '#7ff0b0', raise: '#c8e0c0', hands: '#4ae0a0', harvest: '#5af0c0', smite: '#ffe27a', mend: '#8af0a0', halo: '#ffd24a', choir: '#fff0b0', wings: '#ffffff' };
function skillIcon(id) {
  return Art.get('sk' + id, () => {
    const p = new Painter(24, 24), c = SKILL_ART[id], L = (...a) => p.line(...a), n = (k, f) => { for (let i = 0; i < k; i++) f(i, i / k * TAU); };
    ({
      charge: () => { p.poly([[8, 4], [20, 4], [20, 13], [14, 21], [8, 13]], c); p.rect(13, 6, 2, 11, '#ffe9a8', 1); L(2, 8, 5, 8, '#fff'); L(1, 13, 6, 13, '#fff'); }, whirl: () => { for (let a = 0; a < 5; a += .1) p.rect(12 + Math.cos(a) * (4 + a), 12 + Math.sin(a) * (4 + a), 2, 2, c, 1); p.ell(12, 12, 2, 2, '#fff'); },
      blades: () => n(3, i => { p.poly([[4 + i * 7, 2 + i % 2 * 3], [7 + i * 7, 2 + i % 2 * 3], [6 + i * 7, 19 + i % 2 * 3]], c); L(3 + i * 7, 7 + i % 2 * 3, 8 + i * 7, 7 + i % 2 * 3, '#fff'); }), banner: () => { p.rect(6, 2, 2, 20, '#e8b85a'); p.poly([[8, 3], [20, 3], [17, 8], [20, 14], [8, 14]], c); p.ell(12, 8, 2, 2, '#ffe9a8', 1); },
      sunfall: () => { n(8, (i, a) => L(12, 12, 12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, c, 2)); p.ell(12, 12, 5, 5, '#ffe27a'); }, volley: () => n(3, i => { L(3, 12, 20, 4 + i * 8, c, 2); p.px('#fff', 20, 4 + i * 8, 21, 4 + i * 8, 20, 5 + i * 8); }), snare: () => { n(5, (i, a) => p.ell(12 + Math.cos(a) * 6, 12 + Math.sin(a) * 6, 4, 4, c)); p.ell(12, 12, 3, 3, '#ffe27a'); },
      falcons: () => { p.poly([[12, 10], [1, 4], [6, 13], [12, 16]], c); p.poly([[12, 10], [23, 4], [18, 13], [12, 16]], c); p.poly([[10, 8], [14, 8], [12, 21]], '#fff'); }, phoenix: () => { p.poly([[14, 12], [2, 3], [5, 12], [2, 20]], c); p.poly([[8, 9], [22, 12], [8, 15]], '#ffe27a'); }, storm: () => n(4, i => { const x = 5 + i * 5, y = 6 + (i * 7) % 13; L(x + 3, y - 5, x, y, c); p.px('#fff', x, y, x - 1, y, x + 1, y, x, y - 1, x, y + 1); }),
      fireball: () => { p.ell(13, 14, 7, 7, c); p.ell(13, 15, 4, 4, '#ffe27a'); p.poly([[8, 10], [6, 1], [13, 7]], c); p.poly([[14, 8], [18, 1], [20, 11]], c); }, nova: () => { n(6, (i, a) => { L(12, 12, 12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, c, 1, 3); p.ell(12 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, 1.6, 1.6, '#fff', 1); }); }, prism: () => ['#ff5a5a', '#ffb03a', '#ffee5a', '#6ae07a', '#5ab0ff', '#c07aff'].forEach((k, i) => p.rect(2, 5 + i * 2.4, 20, 3, k, 1)),
      well: () => { p.ell(12, 12, 9, 5, c); p.ell(12, 12, 4, 3, '#160c26', 1); n(7, (i, a) => p.px('#fff', 12 + Math.cos(a) * 9, 12 + Math.sin(a) * 8)); }, thunder: () => p.poly([[13, 1], [5, 13], [11, 13], [8, 23], [19, 9], [13, 9], [17, 1]], c), knives: () => n(5, i => { const a = -2.6 + i * .52; L(12, 20, 12 + Math.cos(a) * 15, 20 + Math.sin(a) * 15, c, 2); }),
      step: () => { p.ell(9, 13, 5, 8, mix(c, '#160c26', .4)); p.ell(15, 11, 5, 8, c); p.px('#fff', 15, 9, 18, 9, 15, 10, 18, 10); }, moon: () => { p.ell(12, 12, 9, 9, c); const d = p.d; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (Math.hypot(x - 16, y - 9) < 8) d[y * 24 + x] = null; }, smoke: () => { p.ell(8, 14, 6, 5, c); p.ell(15, 12, 7, 6, c); p.ell(12, 7, 5, 4, c); p.px('#ffd6ff', 8, 12, 15, 9, 17, 14, 11, 16); },
      cuts: () => { L(3, 3, 20, 20, c, 2); L(20, 3, 3, 20, c, 2); L(1, 12, 22, 12, '#fff', 1); }, spear: () => { L(2, 21, 16, 7, c, 2); p.poly([[13, 5], [22, 1], [18, 10]], c); }, wisps: () => { for (const [x, y] of [[7, 8], [16, 7], [12, 16]]) { p.ell(x, y, 3.6, 3.6, c); p.poly([[x - 2, y], [x + 2, y], [x - 1, y + 6]], c); p.px('#0a3a2a', x, y, x + 2, y); } },
      raise: () => { p.ell(12, 9, 7, 7, c); p.rect(8, 14, 8, 5, c); p.rect(8, 8, 3, 4, '#160c26', 1); p.rect(14, 8, 3, 4, '#160c26', 1); L(10, 16, 10, 18, '#160c26'); L(13, 16, 13, 18, '#160c26'); }, hands: () => { p.rect(8, 13, 9, 10, c); n(4, i => p.rect(7 + i * 3, 4 + (i === 0 || i === 3 ? 3 : 0), 2, 10, c)); p.rect(4, 13, 4, 3, c); }, harvest: () => { for (let a = 0; a < 7; a += .1) p.rect(12 + Math.cos(a) * a * 1.4, 12 + Math.sin(a) * a * 1.4, 2, 2, c, 1); p.ell(12, 12, 2.4, 2.4, '#fff'); },
      smite: () => { p.poly([[8, 0], [15, 0], [18, 21], [5, 21]], c); p.rect(10, 0, 4, 21, '#fffbe0', 1); p.ell(12, 21, 10, 2, '#fff'); }, mend: () => { p.ell(12, 12, 10, 10, mix(c, '#1a5a4a', .4)); p.rect(10, 5, 4, 14, '#fff'); p.rect(5, 10, 14, 4, '#fff'); }, halo: () => { for (let a = 0; a < TAU; a += .05) p.rect(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 6, 2, 2, c, 1); p.px('#fff', 12, 5, 13, 5, 3, 12, 21, 12); },
      choir: () => { L(2, 18, 9, 5, c, 2); L(9, 5, 15, 17, c, 2); L(15, 17, 21, 4, c, 2); for (const [x, y] of [[2, 18], [9, 5], [15, 17], [21, 4]]) p.ell(x, y, 1.8, 1.8, '#fff'); }, wings: () => { for (const s of [-1, 1]) n(4, i => L(12 + s * 2, 9 + i * 2, 12 + s * (10 - i * 1.6), 3 + i * 5, i % 2 ? c : '#ffe9a8', 2)); p.ell(12, 5, 2.4, 1.4, '#ffd24a'); },
      ...Object.fromEntries(Object.keys(PATH_ICON).map(k => [k, () => PATH_ICON[k](p, c, L)])),
    })[id]();
    return p.done();
  });
}

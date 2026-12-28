// Small helpers: seeded random, colour ramps, and the pixel painter that draws every sprite in the game.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sgn = v => v < 0 ? -1 : 1;

function mulberry(seed) {
  let a = seed >>> 0;
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.i = (a, b) => a + Math.floor(r() * (b - a + 1));   // inclusive
  r.f = (a, b) => a + r() * (b - a);
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.chance = p => r() < p;
  r.weighted = pairs => { let s = 0; for (const p of pairs) s += p[1]; let t = r() * s; for (const p of pairs) if ((t -= p[1]) <= 0) return p[0]; return pairs[0][0]; };
  return r;
}
const R = mulberry(Date.now());   // for play; levels use their own seeds
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// smooth value noise, optionally repeating every `per` cells along x
function vnoise(x, y, per) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, w = v => per ? ((v % per) + per) % per : v;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(w(xi), yi), hash2(w(xi + 1), yi), u), lerp(hash2(w(xi), yi + 1), hash2(w(xi + 1), yi + 1), u), v);
}

const rgb = h => typeof h === 'string' ? h.length < 6 ? [1, 2, 3].map(i => parseInt(h[i] + h[i], 16)) : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : h;
const hex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
const rampCache = {};
// four tones, dark to light; shadows lean violet and lights lean warm
function ramp(c) {
  const k = typeof c === 'string' ? c : hex(c);
  return rampCache[k] || (rampCache[k] = [mix(k, '#1c0f38', .62), mix(k, '#2a1648', .32), rgb(k), mix(k, '#fff3cf', .42)]);
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

class Painter {
  constructor(w, h) { this.w = w; this.h = h; this.ox = this.oy = 0; this.d = new Array(w * h).fill(null); }
  put(x, y, c) { x = Math.round(x) + this.ox; y = Math.round(y) + this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  ell(cx, cy, rx, ry, c, flat) {
    const r = ramp(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / (rx + .01), ny = (y - cy) / (ry + .01); if (nx * nx + ny * ny > 1.02) continue;
      const l = -(nx * .55 + ny * .85);
      this.put(x, y, flat ? r[2] : r[l > .55 ? 3 : l > -.2 ? 2 : l > -.7 ? 1 : 0]);
    }
    return this;
  }
  rect(x, y, w, h, c, flat) {
    const r = ramp(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, r[flat ? 2 : j === 0 && h > 1 ? 3 : (j === h - 1 && h > 2) || (i === w - 1 && w > 2) ? 1 : 2]);
    return this;
  }
  poly(pts, c, flat) {
    const r = ramp(c); let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const [x, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    for (let y = Math.floor(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; const yy = y + .01; if ((ay <= yy) !== (by <= yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax)); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        const l = 1 - ((y - y0) / (y1 - y0 + 1) * .65 + (x - x0) / (x1 - x0 + 1) * .5);
        this.put(x, y, r[flat ? 2 : l > .72 ? 3 : l > .3 ? 2 : l > .1 ? 1 : 0]);
      }
    }
    return this;
  }
  line(x0, y0, x1, y1, c, t = 1, tone = 2) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), r = ramp(c);
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); for (let k = 0; k < t; k++) this.put(x + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? k : 0), y + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? 0 : k), r[t > 1 && k === t - 1 ? 1 : tone]); }
    return this;
  }
  px(c, ...p) { const r = rgb(c); for (let i = 0; i < p.length; i += 2) this.put(p[i], p[i + 1], r); return this; }
  eye(x, y, c = '#1a1020', h = 2) { for (let j = 0; j < h; j++) this.put(x, y + j, rgb(c)); return this; }
  done(outline = true) {
    const { w, h, d } = this, out = d.slice();
    if (outline) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!d[y * w + x]) {
      const n = (x > 0 && d[y * w + x - 1]) || (x < w - 1 && d[y * w + x + 1]) || (y > 0 && d[(y - 1) * w + x]) || (y < h - 1 && d[(y + 1) * w + x]);
      if (n) out[y * w + x] = mix(n, '#130a22', .82);
    }
    const c = mkCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h);
    out.forEach((p, i) => { if (p) { im.data[i * 4] = p[0]; im.data[i * 4 + 1] = p[1]; im.data[i * 4 + 2] = p[2]; im.data[i * 4 + 3] = p[3] ?? 255; } });
    g.putImageData(im, 0, 0); return c;
  }
}
function silhouette(c, color) {
  const k = '_s' + color; if (c[k]) return c[k];
  const o = mkCanvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c[k] = o;
}

// 3x5 pixel font for numbers and short words drawn inside the game picture
const GLYPH = {}; '0:75557 1:26227 2:71747 3:71717 4:55711 5:74717 6:74757 7:71122 8:75757 9:75717 A:25755 B:65656 C:34443 D:65556 E:74647 F:74644 G:34553 H:55755 I:72227 J:11152 K:55655 L:44447 M:57755 N:65555 O:25552 P:65644 Q:25573 R:65655 S:34216 T:72222 U:55557 V:55552 W:55775 X:55255 Y:55222 Z:71247 !:22202 +:02720 -:00700 .:00002 %:51245 /:11244 \':22000 ?:71202'.split(' ').forEach(s => GLYPH[s[0]] = [...s.slice(2)].map(Number));
GLYPH[':'] = [0, 2, 0, 2, 0];
function pxText(g, s, x, y, color, scale = 1, align = 0, shadow = '#130a22') {
  s = String(s).toUpperCase(); const w = s.length * 4 * scale - scale; x = Math.round(x - w * align); y = Math.round(y);
  const pass = (ox, oy, c) => { g.fillStyle = c; for (let i = 0; i < s.length; i++) { const m = GLYPH[s[i]]; if (m) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (m[r] >> 2 - b & 1) g.fillRect(x + (i * 4 + b) * scale + ox, y + r * scale + oy, scale, scale); } };
  if (shadow) { pass(scale, 0, shadow); pass(-scale, 0, shadow); pass(0, scale, shadow); pass(0, -scale, shadow); }
  pass(0, 0, color); return w;
}

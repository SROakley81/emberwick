// Heroes are kept in this browser, and also in the player's private cloud storage when it is available.
const Save = {
  key: 'emberwick1', d: { heroes: [], gone: [], snd: 1, mus: 1 }, db: null, uid: null, busy: 0, last: '', ok: false,
  load(hot) { try { const j = localStorage.getItem(this.key); if (j) this.d = { ...this.d, ...JSON.parse(j) }; } catch (e) { } if (hot?.save) this.merge(hot.save); this.cloud(); },
  merge(o) { let ch = false; if (!o || !Array.isArray(o.heroes)) return false; this.d.gone = [...new Set([...this.d.gone, ...(o.gone || [])])]; for (const h of o.heroes) { if (!h || !CLASSES[h.cls] || this.d.gone.includes(h.id)) continue; const i = this.d.heroes.findIndex(k => k.id === h.id); if (i < 0) { this.d.heroes.push(h); ch = true; } else if (h.saved > this.d.heroes[i].saved && S !== this.d.heroes[i]) { this.d.heroes[i] = h; ch = true; } } const n = this.d.heroes.length; this.d.heroes = this.d.heroes.filter(h => !this.d.gone.includes(h.id)); return ch || n !== this.d.heroes.length; },
  async cloud() {
    try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const ref = db.doc('data/users/' + id + '/save'), s = await ref.get();
      if (s.exists) { this.last = s.data().json; if (this.merge(JSON.parse(this.last))) { this.local(); UI.saved(); } } else if (s.metadata?.fromCache) return; this.db = ref; this.ok = true; this.push();
    } catch (e) { }
  },
  local() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { } },
  now() { if (S) { S.saved = Date.now(); if (!this.d.heroes.includes(S)) this.d.heroes.push(S); } this.local(); clearTimeout(this.tm); this.tm = setTimeout(() => this.push(), 2500); },
  async push() { if (!this.db || this.busy) return; const j = JSON.stringify({ heroes: this.d.heroes, gone: this.d.gone.slice(-60) }); if (j === this.last) return; this.busy = 1; try { await this.db.set({ json: j, at: Date.now() }); this.last = j; } catch (e) { } this.busy = 0; if (JSON.stringify({ heroes: this.d.heroes, gone: this.d.gone.slice(-60) }) !== j && !this.failed) { clearTimeout(this.tm); this.tm = setTimeout(() => this.push(), 6000); } },
  // A hero as text, so it can be carried to another device or to the offline game.
  async pack(h) { const raw = new TextEncoder().encode(JSON.stringify(h)); let b = raw, tag = 'EMBER0.'; if (window.CompressionStream) try { b = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); tag = 'EMBER1.'; } catch (e) { } let s = ''; for (const c of b) s += String.fromCharCode(c); return tag + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  async unpack(t) {
    const m = /EMBER([01])\.([\w-]+)/.exec(String(t).replace(/\s+/g, '')); if (!m) throw 0; let b = Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (m[1] === '1') b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const h = JSON.parse(new TextDecoder().decode(b)), safe = v => typeof v === 'string' ? !/[<>"&]/.test(v) : v && typeof v === 'object' ? Object.entries(v).every(([k, x]) => safe(k) && safe(x)) : true; h.name = String(h.name || 'Wren').slice(0, 14); if (!CLASSES[h.cls] || !(h.lv >= 1) || !h.eq || !Array.isArray(h.bag) || !h.tal || !safe({ ...h, name: '' })) throw 0; upgrade(h); stats(h, h.eq); h.id = 'h' + Date.now(); h.saved = Date.now(); return h;
  },
  drop(h) { this.d.heroes = this.d.heroes.filter(k => k !== h); this.d.gone.push(h.id); this.now(); }
};

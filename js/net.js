// القتال المباشر: اتصال من جهاز إلى جهاز (WebRTC) بدون خادم خاص باللعبة.
// خادم PeerJS العام يعرّف الجهازين على بعض فقط، والأوامر تنتقل بينهما مباشرة.
const PRE = 'fazaa-v5-', VER = 5; let lib;
const load = () => lib || (lib = new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = new URL('../vendor/peerjs.min.js', import.meta.url); s.onload = ok; s.onerror = () => { lib = null; no(new Error('net')); }; document.head.append(s); }));
const cfg = () => window.FAZAA_PEER || {};
const mk = id => new Promise((ok, no) => { const p = id ? new window.Peer(id, cfg()) : new window.Peer(cfg()); let d = 0; const t = setTimeout(() => { if (!d) { d = 1; p.destroy(); no(new Error('net')); } }, 12000); p.on('open', () => { if (!d) { d = 1; clearTimeout(t); ok(p); } }); p.on('error', e => { if (!d) { d = 1; clearTimeout(t); p.destroy(); no(e); } }); });

export class Link {
  constructor() { this.dead = false; }
  close() { this.dead = true; try { this.conn && this.conn.close(); } catch {} try { this.peer && this.peer.destroy(); } catch {} }
  send(o) { try { this.conn && this.conn.open && this.conn.send(o); } catch {} }
  bind(c, host) { this.conn = c; this.host = host; this.q = []; c.on('data', d => { if (this.on) this.on(d); else if (this.q.length < 50) this.q.push(d); }); c.on('close', () => { if (!this.dead && this.onclose) this.onclose(); this.lost = true; }); c.on('error', () => {}); }
  listen(f) { this.on = f; this.q.splice(0).forEach(f); }
  wait(peer) { // ينتظر أول لاعب
    return new Promise(ok => { peer.on('connection', c => { if (this.conn) { c.on('open', () => c.close()); return; } this.bind(c, true); const go = () => { peer.disconnect(); ok(this); }; c.open ? go() : c.on('open', go); setTimeout(() => { if (!c.open) { this.conn = null; } }, 9000); }); });
  }
  dial(peer, id) { return new Promise((ok, no) => { const c = peer.connect(id, { reliable: true, serialization: 'json' }), t = setTimeout(() => { c.close(); no(new Error('timeout')); }, 9000), er = e => { clearTimeout(t); peer.off('error', er); no(e); }; peer.on('error', er); c.on('open', () => { clearTimeout(t); peer.off('error', er); this.bind(c, false); ok(this); }); }); }
  async create(code) { await load(); this.peer = await mk(PRE + 'r' + code); if (this.dead) { this.peer.destroy(); throw new Error('stop'); } return this.wait(this.peer); }
  async join(code) { await load(); this.peer = await mk(); return this.dial(this.peer, PRE + 'r' + code); }
  // مباراة سريعة: ثلاث غرف انتظار ثابتة. من يجد الغرفة فارغة يحجزها وينتظر، ومن يجدها محجوزة ينضم لصاحبها
  async quick() {
    await load(); const stop = () => { if (this.dead) { this.peer && this.peer.destroy(); throw new Error('stop'); } };
    for (;;) for (let i = 1; i <= 3; i++) {
      stop(); let h = null; try { h = await mk(PRE + 'q' + i); } catch (e) { if (e.type !== 'unavailable-id') throw e; }
      if (h) { this.peer = h; stop(); const w = this.wait(h); if (i === 1) return w; const r = await Promise.race([w, new Promise(k => setTimeout(k, 20000))]); if (r || this.conn) return r || w; h.destroy(); break; }
      this.peer = await mk(); stop(); try { return await this.dial(this.peer, PRE + 'q' + i); } catch { stop(); this.peer.destroy(); }
    }
  }
}
export { VER };

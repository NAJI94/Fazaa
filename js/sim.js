// محرّك القتال. حتمي تمامًا: نفس الإعداد ونفس الأوامر يعطيان نفس النتيجة على كل جهاز،
// وعليه تقوم المعركة المباشرة والإعادات. لذلك لا يُستخدم هنا Math.random ولا sin/cos/pow/hypot.
import { W, H, TPS, UNITS, BUILDS, HEROES, BRIDGES, BHALF, cellX, cellY, DOCTRINES, CAP_ATT, CAP_DEF, DECK, COLS, ROWS, MAXLV } from './data.js';

const DT = 1 / TPS, R0 = 15, R1 = 17;
const OFF = [[0, 0], [-.7, .2], [.7, .2], [0, -.8], [-.7, -.8], [.7, -.8], [0, .9]];
const lvMul = lv => { let m = 1; for (let i = 1; i < lv; i++) m *= 1.09; return m; };
const RANK = [0, 1, 1.5, 1.85, 2.6, 3.4];
export const FORTS = { tower: { hp: 2500, dmg: 92, as: .85, rg: 6.3, r: 1.25, air: 1, shot: 'arrow' }, keep: { hp: 4200, dmg: 120, as: 1, rg: 6.2, r: 1.8, air: 1, shot: 'ball' } };

export class Sim {
  constructor(setup) {
    this.cfg = setup; this.tick = 0; this.rs = (setup.seed >>> 0) || 1; this.nid = 1;
    this.E = []; this.P = []; this.Z = []; this.ev = []; this.over = null; this.wellOwn = -1; this.well = 0;
    this.len = (setup.time || 180) * TPS; this.wx = setup.weather || 'clear';
    this.S = setup.sides.map((c, s) => {
      const deck = c.deck.slice(0, DECK);
      return { c, s, water: 5, q: deck.map((_, i) => i), deck, forts: 0, kills: 0, horn: 0, hornCd: 0, rally: 0, abl: .45, heroId: 0, heroT: 0, think: 1 + s * .3, lane: 1, fz: 0, dealt: 0 };
    });
    this.S.forEach(sd => {
      for (let i = sd.q.length - 1; i > 0; i--) { const j = this.ri(i + 1); [sd.q[i], sd.q[j]] = [sd.q[j], sd.q[i]]; }
      const s = sd.s, fl = lvMul(sd.c.fort || 1);
      this.fort(s, 'tower', 3.5, 6, fl, 0); this.fort(s, 'keep', 9, 2.8, fl, 1); this.fort(s, 'tower', 14.5, 6, fl, 2);
      const d = sd.c.doctrine;
      for (const p of sd.c.plan || []) {
        const x = cellX(p.c), y = cellY(p.r);
        if (BUILDS[p.id]) this.build(s, p.id, x, y, fl);
        else this.squad(s, p.id, x, y, { rank: p.rank || 1, col: p.c, doc: d, guard: !!sd.c.guard, lvAdd: p.lvAdd || 0 });
      }
      if (sd.c.hero) this.hero(s, 9, 9.3);
    });
  }
  rnd() { let t = this.rs = (this.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  ri(n) { return Math.floor(this.rnd() * n); }
  fx(s, x) { return s ? W - x : x; }
  fy(s, y) { return s ? H - y : y; }
  add(e) { e.id = this.nid++; e.px = e.x; e.py = e.y; e.cd = 0; e.tgt = 0; e.stun = 0; e.slow = 0; e.buff = 0; e.shield = 0; e.dead = 0; e.fx = 0; e.fy = e.s ? -1 : 1; e.anim = 0; e.mv = 0; this.E.push(e); return e; }
  fort(s, k, x, y, m, slot) { const f = FORTS[k]; return this.add({ s, k, slot, st: 1, fort: 1, x: this.fx(s, x), y: this.fy(s, y), hp: f.hp * m, max: f.hp * m, dmg: f.dmg * m, as: f.as, rg: f.rg, r: f.r, air: 1, shot: f.shot, sp: 0 }); }
  build(s, k, x, y, m) { const f = BUILDS[k]; return this.add({ s, k, st: 1, x: this.fx(s, x), y: this.fy(s, y), hp: f.hp * m, max: f.hp * m, dmg: f.dmg * m, as: f.as, rg: f.rg, r: f.r, air: f.air, shot: f.shot, splash: f.splash, trap: f.trap, sp: 0 }); }
  unit(s, k, x, y, o = {}) {
    const f = UNITS[k], sd = this.S ? this.S[s] : null, lv = (o.lv || (this.cfg.sides[s].lv || {})[k] || 1) + (o.lvAdd || 0);
    const m = lvMul(lv) * RANK[o.rank || 1]; let hp = f.hp * m, dmg = f.dmg * m, as = f.as, sp = f.sp;
    if (o.doc === 'qalb' && o.col >= 2 && o.col <= 4) hp *= 1.2;
    if (o.doc === 'kamasha' && (o.col <= 1 || o.col >= 5)) dmg *= 1.22;
    if (o.doc === 'hilal') as /= 1.15;
    if (o.doc === 'karr') sp *= 1.18;
    if (o.doc === 'sadd') { hp *= 1.18; sp *= .9; }
    if (this.wx === 'rain' && f.mount) sp *= .85;
    let rg = f.rg; if (this.wx === 'storm' && f.shot && rg > 3) rg *= .8;
    return this.add({ s, k, x, y, hp, max: hp, dmg, as, rg, sp, r: f.r * (o.rank > 3 ? 1.5 : 1), air: f.air, shot: f.shot, splash: f.splash, fly: f.fly, bld: f.bld, heal: f.heal, min: f.min || 0, mount: f.mount, anti: f.anti, charge: f.charge ? 1 : 0, run: 0, hide: f.hide || 0, sneak: f.sneak, push: f.push, slowHit: f.slow, charm: f.charm ? 2.5 : 0, burn: f.burn, rank: o.rank || 1, guard: o.guard ? { x, y } : null, spawn: o.spawn || 0, life: o.life || 0 });
  }
  squad(s, k, bx, by, o = {}) {
    const n = o.n || (o.rank > 3 ? 1 : UNITS[k].n);
    for (let i = 0; i < n; i++) { const f = n === 1 ? OFF[0] : n === 2 ? OFF[1 + i] : OFF[n === 3 ? i : i % 7]; this.unit(s, k, this.clampX(this.fx(s, bx + f[0] * .8)), this.fy(s, by + f[1] * .8), o); }
  }
  clampX(x) { return x < .4 ? .4 : x > W - .4 ? W - .4 : x; }
  hero(s, x, y) {
    const c = this.cfg.sides[s].hero, f = HEROES[c.id], m = lvMul(c.lv || 1);
    let rg = f.rg; if (this.wx === 'storm' && rg > 3) rg *= .8;
    const e = this.add({ s, k: c.id, hero: 1, x: this.fx(s, x), y: this.fy(s, y), hp: f.hp * m, max: f.hp * m, dmg: f.dmg * m, as: f.as, rg, sp: f.sp, r: f.r, air: f.air, shot: f.shot, splash: f.splash, fly: f.fly, mount: f.mount, min: 0, rank: 1, hide: 0, charm: 0, charge: 0, run: 0, guard: this.cfg.sides[s].guard ? { x: this.fx(s, x), y: this.fy(s, y) } : null, reborn: c.id === 'anqa' ? 1 : 0, rage: 0, spawn: 0, life: 0, burn: c.id === 'anqa' });
    this.S[s].heroId = e.id; return e;
  }
  get(id) { return id ? this.E.find(e => e.id === id && !e.dead) : null; }
  hand(s) { const sd = this.S[s]; return sd.q.slice(0, 4).map(i => sd.deck[i]); }
  next(s) { const sd = this.S[s]; return sd.deck[sd.q[4]]; }
  fortAlive(s, slot) { return this.E.some(e => e.fort && e.s === s && e.slot === slot && !e.dead); }
  // هل يجوز النشر في هذه النقطة؟
  canPlace(s, x, y, k) {
    const lx = this.fx(s, x), ly = this.fy(s, y);
    if (lx < .3 || lx > W - .3 || ly < .3) return false;
    if (ly > 14.6) {
      if (ly < 17.4 || ly > 21.5) return false;
      const foe = 1 - s, left = this.fx(foe, 3.5) === this.fx(s, 3.5);
      const slotL = left ? 0 : 2;
      if (lx < 7 && this.fortAlive(foe, slotL)) return false;
      if (lx > 11 && this.fortAlive(foe, 2 - slotL)) return false;
      if (lx >= 7 && lx <= 11) return false;
    }
    for (const e of this.E) if (e.st && !e.dead && !e.trap) { const dx = e.x - x, dy = e.y - y; if (dx * dx + dy * dy < e.r * e.r) return false; }
    return true;
  }
  cmd(c) {
    if (this.over) return false; const sd = this.S[c.s];
    if (c.c === 'dep') {
      const qi = sd.q[c.i], k = sd.deck[qi]; if (!(c.i >= 0 && c.i < 4) || !k) return false; const u = UNITS[k];
      if (sd.water < u.cost || !this.canPlace(c.s, c.x, c.y, k)) return false;
      sd.water -= u.cost; sd.q.splice(c.i, 1); sd.q.push(qi); if (sd.q.length > 4) { const nx = sd.q.splice(3, 1)[0]; sd.q.splice(c.i, 0, nx); }
      this.squad(c.s, k, this.fx(c.s, c.x), this.fy(c.s, c.y), { spawn: .7 });
      this.ev.push({ e: 'dep', s: c.s, k, x: c.x, y: c.y }); return true;
    }
    if (c.c === 'abl') { const h = this.get(sd.heroId); if (!h || sd.abl < 1 || h.stun > 0) return false; sd.abl = 0; this.ability(h, sd); return true; }
    if (c.c === 'horn') { if (sd.hornCd > 0) return false; sd.horn = 4; sd.hornCd = sd.c.doctrine === 'karr' ? 16 : 22; this.ev.push({ e: 'horn', s: c.s }); return true; }
    if (c.c === 'emo') { this.ev.push({ e: 'emo', s: c.s, n: c.n | 0 }); return true; }
    return false;
  }
  foes(s, x, y, r, f) { const o = []; for (const e of this.E) if (e.s !== s && !e.dead && !e.trap && !(e.spawn > 0)) { const dx = e.x - x, dy = e.y - y, q = r + e.r; if (dx * dx + dy * dy <= q * q && (!f || f(e))) o.push(e); } return o; }
  mates(s, x, y, r) { const o = []; for (const e of this.E) if (e.s === s && !e.dead && !e.st) { const dx = e.x - x, dy = e.y - y; if (dx * dx + dy * dy <= r * r) o.push(e); } return o; }
  dense(s, x, y, r) { let b = null, bn = -1; for (const e of this.foes(s, x, y, r)) { const n = this.foes(s, e.x, e.y, 2.4).length + (e.st ? .5 : 0); if (n > bn) { bn = n; b = e; } } return b; }
  ability(h, sd) {
    const s = h.s, m = h.dmg / HEROES[h.k].dmg; this.ev.push({ e: 'abl', s, k: h.k, x: h.x, y: h.y, id: h.id });
    const push = (e, p) => { if (e.st || e.rank > 3) return; const dx = e.x - h.x, dy = e.y - h.y, d = Math.sqrt(dx * dx + dy * dy) || 1; e.x = this.clampX(e.x + dx / d * p); e.y += dy / d * p; };
    switch (h.k) {
      case 'malik': for (const o of [-1.3, 1.3]) this.unit(s, 'horse', this.clampX(h.x + o), h.y, { lv: this.cfg.sides[s].hero.lv, spawn: .5 }); break;
      case 'zarqa': for (const e of this.foes(s, h.x, h.y, 7)) if (!e.fort) e.stun = Math.max(e.stun, 2.6); break;
      case 'antar': { const t = this.dense(s, h.x, h.y, 7); if (t && !t.st) { h.x = t.x; h.y = t.y; h.jump = 1; } else if (t) { const dx = h.x - t.x, dy = h.y - t.y, d = Math.sqrt(dx * dx + dy * dy) || 1; h.x = t.x + dx / d * (t.r + .7); h.y = t.y + dy / d * (t.r + .7); h.jump = 1; } for (const e of this.foes(s, h.x, h.y, 2.6)) { this.hurt(e, 400 * m, h); if (!e.fort) e.stun = Math.max(e.stun, .7); } this.ev.push({ e: 'boom', x: h.x, y: h.y, r: 2.6 }); break; }
      case 'hatim': sd.water = Math.min(10, sd.water + 4); this.ev.push({ e: 'txt', x: h.x, y: h.y, t: '+4 ماء' }); break;
      case 'zeer': h.rage = 7; break;
      case 'zenobia': { const t = this.dense(s, h.x, h.y, 9); if (t) this.Z.push({ k: 'rain', s, x: t.x, y: t.y, r: 2.5, t: 2.6, dmg: 78 * m, iv: .4, c: 0, by: h.id }); break; }
      case 'yazan': for (const e of this.mates(s, h.x, h.y, 5.5)) e.shield = 520 * m; break;
      case 'yarubi': { let t = null, bd = 1e9; for (const e of this.E) if (e.s !== s && e.st && !e.dead && !e.trap) { const dx = e.x - h.x, dy = e.y - h.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; t = e; } } if (t) this.Z.push({ k: 'shell', s, x: t.x, y: t.y, r: 2.2, t: 1.9, dmg: 210 * m, iv: .6, c: .5, by: h.id }); break; }
      case 'saladin': for (const e of this.mates(s, h.x, h.y, 6)) { e.hp = Math.min(e.max, e.hp + e.max * .28); e.buff = 6; } break;
      case 'sindbad': this.unit(s, 'rukh', h.x, h.y, { lv: this.cfg.sides[s].hero.lv, life: 14, spawn: .5 }); break;
      case 'marid': for (const e of this.foes(s, h.x, h.y, 3.4)) { this.hurt(e, 430 * m, h); push(e, 1.8); if (!e.fort) e.stun = Math.max(e.stun, .8); } this.ev.push({ e: 'boom', x: h.x, y: h.y, r: 3.4 }); break;
      case 'anqa': this.Z.push({ k: 'fire', s, x: h.x, y: h.y, r: 2.8, t: 4, dmg: 72 * m, iv: .5, c: 0, by: h.id }); break;
    }
  }
  hurt(e, d, by) {
    if (e.dead) return;
    if (e.shield > 0) { const a = Math.min(e.shield, d); e.shield -= a; d -= a; }
    e.hp -= d; e.hit = 1; if (e.guard) e.guard = null;
    if (by && by.rage > 0) by.hp = Math.min(by.max, by.hp + d * .35);
    if (e.fort && by) this.S[1 - e.s].dealt += d;
    if (e.hp > 0) return;
    if (e.reborn) { e.reborn = 0; e.hp = e.max * .5; this.Z.push({ k: 'fire', s: e.s, x: e.x, y: e.y, r: 2.4, t: 2, dmg: 70, iv: .5, c: 0, by: e.id }); this.ev.push({ e: 'reborn', x: e.x, y: e.y }); return; }
    e.dead = 1; const foe = this.S[1 - e.s], own = this.S[e.s];
    this.ev.push({ e: 'die', id: e.id, k: e.k, s: e.s, x: e.x, y: e.y, st: e.st, fort: e.fort, hero: e.hero });
    if (e.hero) own.heroT = 32;
    if (!e.st) foe.kills++;
    if (e.fort) {
      foe.forts++;
      if (e.k === 'keep') { foe.forts = 3; this.end(1 - e.s, 'keep'); return; }
      // الفزعة: من يخسر قلعة تأتيه النجدة
      own.fz++; const x = this.fx(e.s, e.x), lv = this.avg(e.s);
      this.squad(e.s, 'horse', x, 3.2, { lv, spawn: .6 }); this.squad(e.s, 'sword', x, 4.6, { lv, spawn: .6 }); if (own.fz > 1) this.squad(e.s, 'archer', 9, 6, { lv, spawn: .6 });
      own.water = Math.min(10, own.water + 2);
      this.ev.push({ e: 'fazaa', s: e.s });
    }
  }
  avg(s) { const l = this.cfg.sides[s].lv || {}, d = this.S[s].deck; let t = 0; for (const k of d) t += l[k] || 1; return Math.max(1, Math.round(t / d.length)); }
  end(w, why) { if (!this.over) { this.over = { w, why }; this.ev.push({ e: 'over', w, why }); } }

  valid(u, t) { return t && !t.dead && !t.trap && t.s !== u.s && !(t.fly && !u.air) && !(t.hide > 0) && !(u.bld && !t.st) && !(t.spawn > 0); }
  pick(u) {
    const sight = u.guard ? Math.max(5.5, u.rg + .5) : Math.max(5.2, u.rg + .8); let b = null, bd = 1e9;
    for (const t of this.E) {
      if (!this.valid(u, t)) continue; const dx = t.x - u.x, dy = t.y - u.y; let d = Math.sqrt(dx * dx + dy * dy) - t.r;
      if (d > sight) continue; if (d < u.min) continue;
      if (u.sneak && !t.st && t.rg > 3) d -= 3; if (t.st && !t.fort && t.dmg === 0) d += 1.5; if (t.fort) d += .6;
      // ما وراء الوادي أبعد من حقيقته على المشاة
      if (!u.fly && u.rg < 3 && !t.st && ((t.y < R0 && u.y > R1) || (t.y > R1 && u.y < R0))) d += 2.5;
      if (d < bd) { bd = d; b = t; }
    }
    if (b || u.st || u.guard) return b;
    for (const t of this.E) { if (!t.fort || t.dead || t.s === u.s) continue; const dx = t.x - u.x, dy = t.y - u.y, d = Math.sqrt(dx * dx * 2.2 + dy * dy) + (t.k === 'keep' ? 1.5 : 0); if (d < bd) { bd = d; b = t; } }
    return b;
  }
  go(u, gx, gy, sp) {
    let tx = gx, ty = gy;
    if (!u.fly) {
      const below = u.y < R0 - .05, above = u.y > R1 + .05, gb = gy < 16;
      if ((below && !gb && gy > R0) || (above && gb && gy < R1)) {
        let bi = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const a = u.x - BRIDGES[i], c = gx - BRIDGES[i]; const d = (a < 0 ? -a : a) + (c < 0 ? -c : c) * .8 - (i === 1 ? .4 : 0); if (d < bd) { bd = d; bi = i; } }
        const bx = BRIDGES[bi], hw = BHALF[bi] - .35, ex = below ? R0 - .4 : R1 + .4; const near = u.x > bx - hw && u.x < bx + hw;
        tx = near ? u.x : (u.x < bx ? bx - hw * .5 : bx + hw * .5); ty = near ? (below ? R1 + .6 : R0 - .6) : ex;
        const dy = ex - u.y; if (!near && dy * dy > 4) { ty = ex; }
      } else if (!below && !above) { ty = gb ? R0 - .6 : R1 + .6; tx = u.x; }
    }
    const dx = tx - u.x, dy = ty - u.y, d = Math.sqrt(dx * dx + dy * dy); if (d < .02) return;
    const st = Math.min(d, sp * DT); u.x += dx / d * st; u.y += dy / d * st; u.fx = dx / d; u.fy = dy / d; u.mv = 1; u.run += st;
  }
  strike(u, t) {
    let d = u.dmg * (u.buff > 0 ? 1.3 : 1) * (this.S[u.s].rally > 0 && !u.st ? 1.2 : 1); u.anim = 1;
    if (u.charge && u.run > 3.5) { d *= 2; this.ev.push({ e: 'txt', x: t.x, y: t.y, t: 'طعنة!' }); } u.run = 0;
    if (u.anti && t.mount) d *= 2;
    if (u.shot) {
      const dx = t.x - u.x, dy = t.y - u.y, ds = Math.sqrt(dx * dx + dy * dy), v = u.shot === 'rock' ? 7 : u.shot === 'fire' ? 8 : 13;
      this.P.push({ id: this.nid++, k: u.shot, s: u.s, x0: u.x, y0: u.y, x: t.x, y: t.y, tgt: t.id, t: 0, dur: Math.max(.12, ds / v), dmg: d, splash: u.splash || 0, by: u.id, burn: u.burn, h: u.fort ? (u.k === 'keep' ? 3.6 : 3.4) : u.fly ? 2.6 : u.mount ? 1.5 : u.k === 'btower' ? 2.4 : .9, slow: u.slowHit, tf: t.fly ? 1 : 0 });
      this.ev.push({ e: 'shot', k: u.shot, x: u.x, y: u.y });
    } else this.land(u.s, t.x, t.y, t, d, u.splash, u);
  }
  land(s, x, y, t, d, splash, by) {
    const list = splash ? this.foes(s, x, y, splash) : (t && !t.dead ? [t] : []);
    for (const e of list) {
      if (e.fly && by && !by.air) continue; this.hurt(e, e === t || !splash ? d : d * .75, by);
      if (by && by.slowHit && !e.st) e.slow = 1.6;
      if (by && by.push && !e.st && !e.hero && e.rank < 4) { const dx = e.x - by.x, dy = e.y - by.y, q = Math.sqrt(dx * dx + dy * dy) || 1; e.x = this.clampX(e.x + dx / q * by.push); e.y += dy / q * by.push; e.stun = Math.max(e.stun, .35); }
    }
    this.ev.push({ e: 'hit', x, y, r: splash || 0, k: by && by.shot || 'melee' });
  }
  step() {
    if (this.over) return; this.tick++;
    const E = this.E, T = this.tick, left = this.len - T;
    // الماء
    const fast = left < 60 * TPS ? 2 : 1, wm = this.wx === 'rain' ? 1.15 : this.wx === 'noon' ? .85 : 1;
    for (const sd of this.S) {
      const wb = this.wellOwn === sd.s ? (this.wx === 'noon' ? 1.45 : 1.28) : 1;
      sd.water = Math.min(10, sd.water + DT / 2.7 * fast * wm * wb * (sd.c.gain || 1));
      if (sd.horn > 0) { sd.horn -= DT; if (sd.horn <= 0) { sd.rally = 4.5; this.ev.push({ e: 'rally', s: sd.s }); } } if (sd.rally > 0) sd.rally -= DT; if (sd.hornCd > 0) sd.hornCd -= DT;
      if (sd.c.hero) { if (this.get(sd.heroId)) sd.abl = Math.min(1, sd.abl + DT / 22 * (fast > 1 ? 1.4 : 1)); else if ((sd.heroT -= DT) <= 0) { const h = this.hero(sd.s, 9, 5.6); h.spawn = .6; h.guard = null; this.ev.push({ e: 'back', s: sd.s, x: h.x, y: h.y }); } }
      if (sd.c.ai) this.think(sd);
    }
    if (left === 60 * TPS) this.ev.push({ e: 'rush' });
    // البئر
    let w0 = 0, w1 = 0;
    for (const e of E) if (!e.st && !e.dead) { const dx = e.x - 9, dy = e.y - 16; if (dx * dx + dy * dy < 7.3) { const v = 1 + e.max / 1500; e.s ? w1 += v : w0 += v; } }
    if (w0 !== w1) { this.well += (w0 > w1 ? 1 : -1) * DT / 2; if (this.well > 1) this.well = 1; if (this.well < -1) this.well = -1; const o = this.well >= 1 ? 0 : this.well <= -1 ? 1 : this.wellOwn; if (o !== this.wellOwn) { this.wellOwn = o; this.ev.push({ e: 'well', s: o }); } }
    // الوحدات
    for (let i = 0; i < E.length; i++) {
      const u = E[i]; u.px = u.x; u.py = u.y; if (u.dead) continue; u.mv = 0;
      if (u.spawn > 0) { u.spawn -= DT; continue; }
      if (u.life > 0) { u.life -= DT; if (u.life <= 0) { u.dead = 1; this.ev.push({ e: 'die', id: u.id, k: u.k, s: u.s, x: u.x, y: u.y }); continue; } }
      if (u.buff > 0) u.buff -= DT; if (u.slow > 0) u.slow -= DT; if (u.hide > 0) u.hide -= DT; if (u.cd > 0) u.cd -= DT; if (u.rage > 0) u.rage -= DT;
      if (u.stun > 0) { u.stun -= DT; continue; }
      if (u.trap || (u.st && !u.dmg)) continue;
      const sd = this.S[u.s], as = u.as * (u.rage > 0 ? .5 : 1);
      if (u.charm) { u.charm -= DT; if (u.charm <= 0) { const f = this.foes(u.s, u.x, u.y, 2.6, e => !e.fort && !(e.rank > 3)); if (f.length) { for (const e of f) e.stun = Math.max(e.stun, 1.2); u.charm = 5; this.ev.push({ e: 'charm', x: u.x, y: u.y }); } else u.charm = .4; } }
      let sp = u.sp * (u.slow > 0 ? .55 : 1);
      for (const z of E) if (z.trap && z.s !== u.s && !u.fly) { const dx = z.x - u.x, dy = z.y - u.y; if (dx * dx + dy * dy < 2.9) { sp *= .5; break; } }
      // الفرّ
      if (sd.horn > 0 && !u.st && !u.guard) { const ly = this.fy(u.s, u.y); if (ly > 9) { u.tgt = 0; this.go(u, u.x, this.fy(u.s, 8.5), sp * 1.35); continue; } }
      if (u.heal) {
        let b = null, bw = 1; for (const m of E) if (m.s === u.s && !m.st && !m.dead && m !== u && m.hp < m.max * .98) { const dx = m.x - u.x, dy = m.y - u.y, d = Math.sqrt(dx * dx + dy * dy), w = m.hp / m.max + d * .06; if (d < 8 && w < bw + .5 && (!b || w < bw)) { bw = w; b = m; } }
        if (b) { const dx = b.x - u.x, dy = b.y - u.y; if (dx * dx + dy * dy <= u.rg * u.rg) { u.fx = dx; u.fy = dy; if (u.cd <= 0) { u.cd = as; u.anim = 1; for (const m of this.mates(u.s, b.x, b.y, 1.6)) m.hp = Math.min(m.max, m.hp + u.dmg); this.ev.push({ e: 'heal', x: b.x, y: b.y }); } continue; } this.go(u, b.x, b.y, sp); continue; }
        let f = null, fd = 1e9; for (const m of E) if (m.s === u.s && !m.st && !m.dead && !m.heal) { const d = -this.fy(u.s, m.y) + (m.max < 600 ? 3 : 0); if (d < fd) { fd = d; f = m; } }
        if (f) { const gy = f.y - (u.s ? -2 : 2); const dx = f.x - u.x, dy = gy - u.y; if (dx * dx + dy * dy > 1) this.go(u, f.x, gy, sp); } continue;
      }
      let t = u.tgt ? this.get(u.tgt) : null; if (!this.valid(u, t)) t = null;
      if (!t || (T + u.id) % 6 === 0) { const keep = t && u.st; if (keep) { const dx = t.x - u.x, dy = t.y - u.y, q = u.rg + t.r + u.r; if (dx * dx + dy * dy > q * q) t = this.pick(u); } else t = this.pick(u); u.tgt = t ? t.id : 0; }
      if (!t) { if (u.guard) { const dx = u.guard.x - u.x, dy = u.guard.y - u.y; if (dx * dx + dy * dy > .2) this.go(u, u.guard.x, u.guard.y, sp); } continue; }
      const dx = t.x - u.x, dy = t.y - u.y, d = Math.sqrt(dx * dx + dy * dy), gap = d - t.r - (u.st ? 0 : u.r);
      if (gap <= u.rg) { if (d > .01) { u.fx = dx / d; u.fy = dy / d; } u.hide = u.cd <= 0 ? 0 : u.hide; if (u.cd <= 0) { u.cd = as; this.strike(u, t); if (this.over) return; } }
      else if (!u.st) this.go(u, t.x, t.y, sp);
    }
    this.sep();
    // المقذوفات
    for (const p of this.P) { p.t += DT; const t = this.get(p.tgt); if (t) { p.x = t.x; p.y = t.y; } if (p.t >= p.dur) { p.done = 1; const by = this.get(p.by) || { s: p.s, air: 1, shot: p.k, x: p.x0, y: p.y0 }; this.land(p.s, p.x, p.y, t, p.dmg, p.splash, by); if (p.burn && !this.over) this.Z.push({ k: 'fire', s: p.s, x: p.x, y: p.y, r: 1.2, t: 1.6, dmg: p.dmg * .14, iv: .4, c: .3, by: 0 }); if (this.over) return; } }
    this.P = this.P.filter(p => !p.done);
    for (const z of this.Z) { z.t -= DT; z.c -= DT; if (z.c <= 0) { z.c += z.iv; const by = this.get(z.by) || { s: z.s }; for (const e of this.foes(z.s, z.x, z.y, z.r)) this.hurt(e, z.dmg * (e.fort && z.k !== 'shell' ? .4 : 1), by); this.ev.push({ e: 'zone', k: z.k, x: z.x, y: z.y, r: z.r }); if (this.over) return; } }
    this.Z = this.Z.filter(z => z.t > 0);
    if (T % 10 === 0) this.E = E.filter(e => !e.dead);
    if (T >= this.len) this.judge();
  }
  judge() {
    const f = s => { let h = 0; for (const e of this.E) if (e.fort && e.s === s && !e.dead) h += e.hp / e.max; return h; };
    if (this.cfg.siege) { const a = this.S[0].forts; return this.end(a > 0 && a > this.S[1].forts ? 0 : 1, 'time'); }
    const a = this.S[0].forts, b = this.S[1].forts; if (a !== b) return this.end(a > b ? 0 : 1, 'time');
    const x = f(0), y = f(1), d = x - y; this.end(d > .01 ? 0 : d < -.01 ? 1 : -1, 'time');
  }
  sep() {
    const E = this.E, n = E.length;
    for (let i = 0; i < n; i++) {
      const a = E[i]; if (a.dead || a.trap) continue;
      for (let j = i + 1; j < n; j++) {
        const b = E[j]; if (b.dead || b.trap || (a.st && b.st) || !a.fly !== !b.fly) continue;
        const m = a.r + b.r, dx = b.x - a.x; if (dx > m || dx < -m) continue; const dy = b.y - a.y; if (dy > m || dy < -m) continue;
        const q = dx * dx + dy * dy; if (q >= m * m) continue; let d = Math.sqrt(q), ux, uy; if (d < .01) { ux = (a.id & 1) ? 1 : -1; uy = .3; d = .01; } else { ux = dx / d; uy = dy / d; }
        const o = m - d;
        if (a.st || b.st) { const u = a.st ? b : a, k = a.st ? 1 : -1; const sd = (u.x > (a.st ? a : b).x) === (u.y > (a.st ? a : b).y) ? 1 : -1; u.x += (ux * k) * o; u.y += (uy * k) * o; if (u.mv) { const side = (u.id & 1) || u.x > (a.st ? a : b).x ? 1 : -1; u.x += side * .03; } }
        else { const wa = b.max / (a.max + b.max), wb = 1 - wa, f = o * .5; a.x -= ux * f * wa; a.y -= uy * f * wa; b.x += ux * f * wb; b.y += uy * f * wb; }
      }
    }
    for (const u of E) if (!u.st && !u.dead) {
      u.x = this.clampX(u.x); if (u.y < .4) u.y = .4; if (u.y > H - .4) u.y = H - .4;
      if (!u.fly && u.y > R0 && u.y < R1) { let ok = false, bi = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const a = u.x - BRIDGES[i], d = (a < 0 ? -a : a) - BHALF[i]; if (d <= -.2) ok = true; if (d < bd) { bd = d; bi = i; } } if (!ok) { if (bd < .5) { const b = BRIDGES[bi], w = BHALF[bi] - .22; u.x = u.x < b ? b - w : b + w; } else u.y = u.y < 16 ? R0 : R1; } }
    }
  }
  // عقل الكمبيوتر
  think(sd) {
    if ((sd.think -= DT) > 0) return; const s = sd.s, a = sd.c.ai; sd.think = 2.6 - a * 1.9 + this.rnd() * .8;
    const h = this.get(sd.heroId);
    if (h && sd.abl >= 1 && (h.k === 'hatim' ? sd.water < 6 : this.foes(s, h.x, h.y, 5).length > (a > .5 ? 1 : 0))) this.cmd({ c: 'abl', s });
    const hand = this.hand(s); let thr = null, td = 1e9, mass = 0, own = 0;
    for (const e of this.E) { if (e.st || e.dead) continue; const ly = this.fy(s, e.y); if (e.s !== s) { if (ly < 15) { mass += e.max * e.dmg; if (ly < td) { td = ly; thr = e; } } } else own++; }
    if (a > .55 && sd.hornCd <= 0 && thr && td < 7 && own > 3 && this.rnd() < .3) this.cmd({ c: 'horn', s });
    let best = -1, bv = -1e9;
    for (let i = 0; i < hand.length; i++) {
      const k = hand[i]; if (!k) continue; const u = UNITS[k]; if (u.cost > sd.water) continue; let v = this.rnd() * (3 - a * 2);
      if (thr) { if (u.bld) v -= 4; if (thr.fly && !u.air) v -= 5; if (u.splash) v += 1; if (thr.mount && u.anti) v += 3; if (u.heal) v -= 2; v += u.cost * .2; } else { if (u.hp > 1500) v += 1.5; if (u.bld) v += 1.2; if (u.heal && own < 3) v -= 3; }
      if (v > bv) { bv = v; best = i; }
    }
    if (best < 0) return; if (!thr && sd.water < 6.5 + (1 - a) * 2.5) return;
    const k = hand[best], u = UNITS[k]; let x, y;
    if (thr) { x = this.fx(s, thr.x) + (this.rnd() - .5) * 1.4; y = Math.max(2, td - (u.rg > 3 ? 4 : 1.8)); }
    else { if (this.rnd() < .35 || !this.laneOk(s, sd.lane)) { const l = []; for (let i = 0; i < 3; i++) if (this.laneOk(s, i)) l.push(i); sd.lane = l[this.ri(l.length)] ?? 1; } x = BRIDGES[sd.lane] + (this.rnd() - .5) * 1.6; y = u.rg > 3 || u.heal ? 9 + this.rnd() : 12 + this.rnd() * 2; }
    x = Math.max(.6, Math.min(W - .6, x));
    for (const o of [[0, 0], [1.6, .6], [-1.6, .6], [0, 2.6], [2.6, 2]]) if (this.cmd({ c: 'dep', s, i: best, x: this.fx(s, x + o[0]), y: this.fy(s, Math.min(14.4, y + o[1])) })) return;
  }
  laneOk(s, i) { return i === 1 || this.fortAlive(1 - s, 2 - i); }
  sum() { let h = this.tick | 0; for (const e of this.E) h = (Math.imul(h, 31) + ((e.x * 1000) | 0) * 7 + ((e.y * 1000) | 0) + (e.hp | 0)) | 0; return h; }
}

// تنقية خطة قادمة من لاعب آخر أو من ملف محفوظ
export function cleanPlan(plan, cap, allowBuild) {
  const out = [], used = {}; let c = 0; if (!Array.isArray(plan)) return out;
  for (const p of plan.slice(0, 28)) {
    if (!p || typeof p !== 'object') continue; const u = Object.hasOwn(UNITS, p.id) ? UNITS[p.id] : allowBuild && Object.hasOwn(BUILDS, p.id) ? BUILDS[p.id] : null, cx = p.c | 0, r = p.r | 0, rank = BUILDS[p.id] ? 1 : Math.max(1, Math.min(3, p.rank | 0 || 1));
    if (!u || cx < 0 || cx >= COLS || r < 0 || r >= ROWS || used[cx + ',' + r]) continue; if (c + u.cost * rank > cap) continue; c += u.cost * rank; used[cx + ',' + r] = 1; out.push({ id: p.id, c: cx, r, rank });
  } return out;
}
export function cleanSide(o, lvAll) {
  o = o && typeof o === 'object' ? o : {}; const lvOf = v => Math.max(1, Math.min(MAXLV, v | 0 || 1)), deck = []; for (const k of Array.isArray(o.deck) ? o.deck : []) if (Object.hasOwn(UNITS, k) && !deck.includes(k) && deck.length < DECK) deck.push(k);
  for (const k of ['spear', 'sword', 'archer', 'shield', 'horse', 'saluqi']) if (deck.length < DECK && !deck.includes(k)) deck.push(k);
  const lv = {}; for (const k in UNITS) lv[k] = lvAll || lvOf((o.lv || {})[k]);
  const hid = o.hero && Object.hasOwn(HEROES, o.hero.id) ? o.hero.id : 'malik';
  return { name: String(o.name || 'لاعب').replace(/[<>&"'`]/g, '').slice(0, 16), deck, lv, hero: { id: hid, lv: lvAll || lvOf(o.hero && o.hero.lv) }, doctrine: Object.hasOwn(DOCTRINES, o.doctrine) ? o.doctrine : 'qalb', plan: cleanPlan(o.plan, o.guard ? CAP_DEF : CAP_ATT, !!o.guard), guard: !!o.guard, fort: lvAll || lvOf(o.fort) };
}

// محرّك القتال. حتمي تمامًا: نفس الإعداد ونفس الأوامر يعطيان نفس النتيجة على كل جهاز،
// وعليه تقوم المعركة المباشرة والإعادات. لذلك لا يُستخدم هنا Math.random ولا sin/cos/pow/hypot.
import { W, H, TPS, UNITS, BUILDS, HEROES, SHELLS, PERKS, AURA, BRIDGES, BHALF, cellX, cellY, POSTS, SITES, DOCTRINES, TUNE, ULT, GIANTS, MAXWAR, DECK, COLS, ROWS, MAXLV, MAXSHELL, MAXBUILD } from './data.js';

const DT = 1 / TPS, R0 = 15, R1 = 17, CROWD = 108;
const OFF = [[0, 0], [-.7, .2], [.7, .2], [0, -.8], [-.7, -.8], [.7, -.8], [0, .9]], LOFF = [[0, 0], [-.55, 0], [.55, 0], [-.55, -.6], [.55, -.6], [0, -.6]];
const pw = (b, n) => { let m = 1; for (let i = 0; i < n; i++) m *= b; return m; };
export const lvMul = lv => pw(1.16, lv - 1), lineMul = lvMul; // الأبطال والقلاع وخط المربعات حتى 10
export const warMul = lv => pw(1.082, lv - 1); // جيوش الحرب حتى 20
export const FORTS = { tower: { hp: 6200, dmg: 190, as: .8, rg: 6.3, r: 1.25, air: 1, shot: 'arrow' }, keep: { hp: 11500, dmg: 260, as: 1, rg: 6.2, r: 1.8, air: 1, shot: 'ball', splash: 1.1 } };
// قوة خط الجيش: تُستخدم للعرض ولمعادلة الجيشين في القتال المباشر
export const linePower = plan => { let p = 0; for (const c of plan || []) if (UNITS[c.id]) { const m = lineMul(c.lv || 1); p += UNITS[c.id].cost * m * m * 100 * (c.boss ? 6 : 1); } return Math.round(p); };
export const sidePower = c => { let p = linePower(c.plan); for (const h of c.heroes || []) { const m = lvMul(h.lv); p += 1100 * m * m; } let d = 0; for (const k of c.deck) { const m = warMul((c.lv || {})[k] || 1); d += UNITS[k].cost * 70 * m * m; } return Math.round(p + d + (c.shells || []).length * 250); };

export class Sim {
  constructor(setup) {
    this.cfg = setup; this.tick = 0; this.rs = (setup.seed >>> 0) || 1; this.nid = 1;
    this.E = []; this.M = new Map(); this.traps = []; this.P = []; this.Z = []; this.ev = []; this.over = null; this.wellOwn = -1; this.well = 0; this.goal = setup.goal || 'siege'; this.gn = setup.gn || 0; this.held = 0; this.score = 0;
    this.len = (setup.time || 180) * TPS; this.wx = setup.weather || 'clear';
    this.S = setup.sides.map((c, s) => {
      const deck = c.deck.slice(0, DECK);
      return { c, s, water: 5, q: deck.map((_, i) => i), deck, forts: 0, kills: 0, horn: 0, hornCd: 0, rally: 0, H: (c.heroes || []).slice(0, 2).map((h, i) => ({ h, eid: 0, t: 0, abl: .45 - i * .15 })), L: (c.shells || []).slice(0, MAXSHELL).map((q, i) => ({ k: q.k, site: q.site, eid: 0, cd: 8 + i * 4 })), auto: !!c.ai || !!c.auto, at: 1, mods: (c.heroes || []).slice(0, 2).map(h => AURA[h.id][0]), wm: 1, shm: 1, seq: c.seq ? 0 : 9, abm: 1, loss: 0, count: 0, think: 1 + s * .3, lane: 1, fz: 0, dealt: 0, sty: .3 };
    });
    // عدالة المباشر: يُعادَل خط الجيشين بحيث تتساوى القوة ويبقى الفرق في الخطة
    const pwr = this.S.map(sd => linePower(sd.c.plan)), goal = setup.fair ? (pwr[0] + pwr[1]) / 2 : 0;
    this.S.forEach(sd => {
      for (const m of sd.mods) { sd.wm *= m.water || 1; sd.shm *= m.shell || 1; sd.abm *= m.abl || 1; }
      sd.eq = 1; if (setup.fair) { sd.eq = Math.max(.3, Math.min(4, Math.sqrt(Math.max(4000, goal) / Math.max(1, pwr[sd.s])))); }
      if (!sd.c.seq) for (let i = sd.q.length - 1; i > 0; i--) { const j = this.ri(i + 1); [sd.q[i], sd.q[j]] = [sd.q[j], sd.q[i]]; }
      const s = sd.s; let fl = lvMul(sd.c.fort || 1); for (const m of sd.mods) fl *= m.fort || 1;
      if (setup.giant != null && s) { this.giantIn(GIANTS[setup.giant]); return; }
      this.fort(s, 'tower', 3.5, 6, fl, 0); this.fort(s, 'keep', 9, 2.8, fl, 1); this.fort(s, 'tower', 14.5, 6, fl, 2);
      const d = sd.c.doctrine, line = (sd.c.plan || []); { let c = 0; for (const p of line) if (UNITS[p.id]) c += UNITS[p.id].cost * 100; sd.sm = c ? Math.sqrt(linePower(line) / c) * sd.eq : 1; if (sd.sm > 4.4) sd.sm = 4.4; } let tot = 0; for (const p of line) if (UNITS[p.id]) tot += p.boss ? 1 : UNITS[p.id].n;
      for (const p of line) {
        const x = cellX(p.c), y = cellY(p.r); if (BUILDS[p.id]) { this.build(s, p.id, x, y, fl); continue; }
        // الازدحام: إذا زاد العدد تقلّ أفراد الفرقة وتزيد قوة كل فرد بنفس المقدار
        const n0 = p.boss ? 1 : UNITS[p.id].n, n = tot > CROWD ? Math.max(1, Math.round(n0 * CROWD / tot)) : n0;
        this.squad(s, p.id, x, y, { line: 1, lv: p.lv || 1, eq: sd.eq * Math.sqrt(n0 / n), n, col: p.c, row: p.r, doc: d, guard: !!sd.c.guard, boss: p.boss });
      }
      sd.H.forEach((q, i) => { const p = POSTS[q.h.post] || POSTS[i]; this.hero(s, q, p[0], p[1]); });
      sd.L.forEach(q => { const p = SITES[q.site] || SITES[0], e = this.add({ s, k: 'lnch', shl: q.k, st: 1, x: this.fx(s, p[0]), y: this.fy(s, p[1]), hp: 1500 * fl, max: 1500 * fl, dmg: 0, as: 9, rg: 0, r: .6, sp: 0 }); q.eid = e.id; });
    });
  }
  giantIn(G) { this.G = G; const e = this.add({ s: 1, k: G.k, giant: 1, boss: 1, x: 9, y: 27.5, hp: 1e9, max: 1e9, dmg: 620, as: 1.8, rg: 1.7, sp: .62, r: 2.8, air: 1, splash: 3, fly: 0, bld: 0, min: 0, rank: 6, hide: 0, charm: 0, charge: 0, run: 0, spawn: 0, life: 0, guard: null, arm: 1, multi: 0, line: 0, lv: 10, shot: G.k === 'g6' ? 'fire' : '', gp: 6 }); this.gid = e.id; }
  weakTo(by, w) { if (!by) return false; const f = UNITS[by.k]; switch (w) { case 'shot': return !!by.shot && !by.fly && !by.st; case 'fire': return !!by.burn || by.shot === 'fire' || by.z === 'fire'; case 'fly': return !!by.fly; case 'air': return !!by.air && !by.st; case 'splash': return by.splash > 0 && !by.st; case 'beast': return !!f && f.kind === 'وحش'; case 'mount': return !!by.mount; } return false; }
  giantPow(u) { // قدرة العملاق
    const G = this.G, near = r => this.foes(1, u.x, u.y, r).filter(e => !e.fort), rage = 1 + Math.floor(this.tick / 400) * .3; this.ev.push({ e: 'gpow', k: G.pow, x: u.x, y: u.y });
    const push = (e, p) => { if (e.st) return; const dx = e.x - u.x, dy = e.y - u.y, d = Math.sqrt(dx * dx + dy * dy) || 1; e.x = this.clampX(e.x + dx / d * p); e.y += dy / d * p; };
    switch (G.pow) {
      case 'quake': for (const e of near(4.6)) { this.hurt(e, 420 * rage, u); e.stun = Math.max(e.stun, 1.1); } this.ev.push({ e: 'boom', x: u.x, y: u.y, r: 4.6 }); break;
      case 'wave': for (const e of near(6)) { this.hurt(e, 260 * rage, u); push(e, 3.2); e.slow = 2.5; } this.ev.push({ e: 'boom', x: u.x, y: u.y, r: 6 }); break;
      case 'venom': for (let i = 0; i < 2; i++) { const t = this.dense(1, u.x, u.y, 11); const o = i ? 1.6 : 0; if (t) this.Z.push({ k: 'venom', s: 1, x: this.clampX(t.x + o), y: t.y + o, r: 2.4, t: 4.5, dmg: 110 * rage, iv: .5, c: .2, by: 0 }); } break;
      case 'rocks': { const l = this.foes(1, u.x, u.y, 13); for (let i = 0; i < 5 && l.length; i++) { const e = l[this.ri(l.length)]; this.Z.push({ k: 'shell', s: 1, x: e.x, y: e.y, r: 1.9, t: .5 + i * .35, dmg: 420 * rage, iv: 9, c: .4 + i * .35, by: 0 }); } break; }
      case 'horde': for (let i = 0; i < 7; i++) this.unit(1, 'nasnas', this.clampX(u.x + (i - 3) * .9), u.y - 1.9, { lv: 7, spawn: .5 }); break;
      case 'inferno': for (const o of [-2.6, 0, 2.6]) this.Z.push({ k: 'fire', s: 1, x: this.clampX(u.x + o), y: u.y - 3.4, r: 1.9, t: 3.5, dmg: 125 * rage, iv: .5, c: .3, by: 0 }); break;
      case 'charm': for (const e of near(6.5).filter(e => !e.st && !e.hero && e.rank < 4).sort((a, b) => b.max - a.max || a.id - b.id).slice(0, 2)) { this.S[0].count--; e.s = 1; this.S[1].count++; e.tgt = 0; e.guard = null; e.stun = .5; this.ev.push({ e: 'charm', x: e.x, y: e.y }); } break;
    }
  }
  rnd() { let t = this.rs = (this.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  ri(n) { return Math.floor(this.rnd() * n); }
  fx(s, x) { return s ? W - x : x; }
  fy(s, y) { return s ? H - y : y; }
  add(e) { e.id = this.nid++; e.px = e.x; e.py = e.y; e.cd = 0; e.tgt = 0; e.stun = 0; e.slow = 0; e.buff = 0; e.shield = 0; e.dead = 0; e.fx = 0; e.fy = e.s ? -1 : 1; e.anim = 0; e.mv = 0; e.poi = 0; e.poiD = 0; this.E.push(e); this.M.set(e.id, e); if (e.trap) this.traps.push(e); if (!e.st) this.S && this.S[e.s] && this.S[e.s].count++; return e; }
  fort(s, k, x, y, m, slot) { const f = FORTS[k]; return this.add({ s, k, slot, st: 1, fort: 1, x: this.fx(s, x), y: this.fy(s, y), hp: f.hp * m, max: f.hp * m, dmg: f.dmg * m, as: f.as, rg: f.rg, r: f.r, air: 1, shot: f.shot, splash: f.splash, sp: 0 }); }
  build(s, k, x, y, m) { const f = BUILDS[k]; return this.add({ s, k, st: 1, x: this.fx(s, x), y: this.fy(s, y), hp: f.hp * m, max: f.hp * m, dmg: f.dmg * m, as: f.as, rg: f.rg, r: f.r, air: f.air, shot: f.shot, splash: f.splash, trap: f.trap, sp: 0, m }); }
  // قدرات المستوى العاشر لجيوش المربعات
  ulti(u, t) {
    const s = u.s, x = u.x, y = u.y, near = r => this.foes(s, x, y, r); this.ev.push({ e: 'ult', k: u.ult, n: u.k, s, x: t && ['archer', 'dragon', 'rukh', 'seadrake', 'falcon'].includes(u.ult) ? t.x : x, y: t && ['archer', 'dragon', 'rukh', 'seadrake', 'falcon'].includes(u.ult) ? t.y : y });
    const push = (e, p) => { if (e.st || e.rank > 3) return; const dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; e.x = this.clampX(e.x + dx / d * p); e.y += dy / d * p; }, all = (l, f) => { for (const e of l) { f(e); if (this.over) return; } };
    switch (u.ult) {
      case 'saluqi': all(this.mates(s, x, y, 3), e => e.buff = Math.max(e.buff, 3)); break; case 'sword': all(near(1.7), e => this.hurt(e, u.dmg * 1.6, u)); break;
      case 'archer': this.Z.push({ k: 'rain', s, x: t.x, y: t.y, r: 1.8, t: 1.6, dmg: u.dmg * .7, iv: .4, c: 0, by: u.id }); break; case 'falcon': t.mark = 4; break;
      case 'shield': all(this.mates(s, x, y, 2.8), e => e.shield = Math.max(e.shield, u.max * .12)); break; case 'hakim': all(this.mates(s, x, y, 4.5), e => e.hp = Math.min(e.max, e.hp + e.max * .25)); break;
      case 'himara': all(near(2.2), e => { this.hurt(e, u.dmg, u); push(e, 2.2); if (!e.st) e.stun = Math.max(e.stun, .7); }); break;
      case 'duways': { const c = near(4).filter(e => !e.st && !e.hero && e.rank < 4 && !(e.spawn > 0)).sort((a, b) => b.max - a.max || a.id - b.id)[0]; if (c) { this.S[c.s].count--; c.s = s; this.S[s].count++; c.tgt = 0; c.guard = null; c.stun = .4; } break; }
      case 'daryah': all(near(3), e => { this.hurt(e, u.dmg * .6, u); push(e, 2); if (!e.st) e.slow = 3; }); break; case 'rukh': this.hurt(t, u.dmg * 4, u); break; case 'falcons': all(near(1.6), e => { if (!e.fort) e.stun = Math.max(e.stun, .9); }); break;
      case 'lion': all(this.mates(s, x, y, 4), e => e.buff = Math.max(e.buff, 4)); all(near(2.8), e => { if (!e.fort) e.stun = Math.max(e.stun, 1); }); break; case 'elephant': all(near(2.6), e => { this.hurt(e, u.dmg * 1.3, u); if (!e.fort) e.stun = Math.max(e.stun, .8); }); break;
      case 'dragon': this.Z.push({ k: 'fire', s, x: t.x, y: t.y, r: 2.5, t: 3, dmg: u.dmg * .28, iv: .5, c: 0, by: u.id }); break; case 'seadrake': all(this.foes(s, t.x, t.y, 2.2), e => { if (!e.fort) e.stun = Math.max(e.stun, 1.6); }); break;
    }
  }
  aura(s, k, f, u, hero) { // ميزات البطلين على وحدة
    for (const m of this.S[s].mods) { if (!m.t) continue; const ok = m.t === 'all' || (m.t === 'mount' && f.mount) || (m.t === 'shot' && f.shot && !f.fly) || (m.t === 'melee' && !f.shot && !f.fly && !f.mount) || (m.t === 'fly' && f.fly) || (m.t === 'leg' && f.kind === 'أسطورة') || (m.t === 'beast' && f.kind === 'وحش'); if (!ok || hero) continue; u.hp *= m.hp || 1; u.dmg *= m.dmg || 1; u.sp *= m.sp || 1; u.as /= m.as || 1; if (f.rg > 2) u.rg *= m.rg || 1; }
  }
  unit(s, k, x, y, o = {}) {
    const f = UNITS[k], lv = Math.max(1, o.lv || (this.cfg.sides[s].lv || {})[k] || 1), m = (o.line ? lineMul(lv) * (o.eq || 1) : warMul(lv)) * (o.boss ? 2.1 : 1), P5 = o.line ? 5 : 10, P10 = o.line ? 10 : MAXWAR;
    const tn = o.line ? TUNE[k] || 1 : 1, u = { hp: f.hp * m * tn * (o.line ? 1.7 : 1) * (o.boss ? 1.5 : 1), dmg: f.dmg * m * tn, as: f.as, sp: f.sp, rg: f.rg }; let splash = f.splash || 0, arm = f.arm || 1, multi = f.multi || 0, leech = f.leech || 0, stunHit = 0;
    if (o.doc === 'qalb' && o.col >= 2 && o.col <= 4) u.hp *= 1.2;
    if (o.doc === 'kamasha' && (o.col <= 1 || o.col >= 5)) u.dmg *= 1.22;
    if (o.doc === 'hilal') u.as /= 1.15;
    if (o.doc === 'karr') u.sp *= 1.18;
    if (o.doc === 'sadd') { u.hp *= 1.18; u.sp *= .9; }
    if (o.doc === 'nasr' && o.row < 2) u.dmg *= 1.25;
    if (o.doc === 'nar') u.dmg *= 1.12;
    if (lv >= P5) { const p = PERKS[k][0]; u.hp *= p.hp || 1; u.dmg *= p.dmg || 1; u.sp *= p.sp || 1; if (p.splash) splash = Math.max(splash, p.splash); arm = p.arm || arm; multi = p.multi || multi; leech = p.leech || leech; stunHit = p.stun || 0; }
    if (lv >= P10) { u.hp *= 1.2; u.dmg *= 1.2; } const ult = o.line && lv >= 10 ? ULT[k][3] || k : 0; if (ult === 'camel' || ult === 'manj') multi = 2; if (ult === 'naft') splash = Math.max(splash, 2.6);
    this.aura(s, k, f, u); const sh0 = o.doc === 'raml' ? u.hp * .18 : 0; if (this.wx === 'rain' && f.mount) u.sp *= .85; if (this.wx === 'storm' && f.shot && u.rg > 3) u.rg *= .8;
    const e = this.add({ s, k, x, y, hp: u.hp, max: u.hp, dmg: u.dmg, as: u.as, rg: u.rg, sp: u.sp, r: f.r * (o.boss ? 1.6 : 1), air: f.air, shot: f.shot, splash, fly: f.fly, bld: f.bld, heal: f.heal, min: f.min || 0, mount: f.mount, anti: f.anti, charge: f.charge ? 1 : 0, run: 0, hide: f.hide || 0, sneak: f.sneak, push: f.push, slowHit: f.slow, charm: f.charm ? 2.5 : 0, drum: f.drum ? 1.5 : 0, burn: f.burn, poison: f.poison, arm, multi, leech, stunHit, lv, ult, ucd: ult && ULT[k][2] ? 3 + (o.ix || 0) * ULT[k][2] : 0, un: o.of || 1, hits: 0, mark: 0, boss: o.boss ? 1 : 0, mini: o.mini, line: o.line ? 1 : 0, rank: o.boss ? 5 : 1, guard: o.guard ? { x, y } : null, spawn: o.spawn || 0, life: o.life || 0 }); e.shield = sh0; return e;
  }
  squad(s, k, bx, by, o = {}) {
    const n = o.n || UNITS[k].n, tb = o.line ? LOFF : OFF, sc = o.line ? .78 : .8;
    for (let i = 0; i < n; i++) { const f = n === 1 ? tb[0] : n === 2 ? tb[1 + i] : tb[i % tb.length]; this.unit(s, k, this.clampX(this.fx(s, bx + f[0] * sc)), this.fy(s, by + f[1] * sc), n > 1 ? { ...o, ix: i, of: n } : o); }
  }
  clampX(x) { return x < .4 ? .4 : x > W - .4 ? W - .4 : x; }
  hero(s, q, x, y) {
    const c = q.h, f = HEROES[c.id], m = lvMul(c.lv || 1), tn = TUNE[c.id] || 1, u = { hp: f.hp * m * 1.7 * tn, dmg: f.dmg * m * 1.25 * tn, as: f.as, sp: f.sp, rg: f.rg }, a = AURA[c.id][0]; if (this.wx === 'storm' && u.rg > 3) u.rg *= .8;
    if ((c.lv || 1) >= 10) { u.hp *= 1.2; u.dmg *= 1.2; }
    const e = this.add({ s, k: c.id, hero: 1, x: this.fx(s, x), y: this.fy(s, y), hp: u.hp, max: u.hp, dmg: u.dmg, as: u.as, rg: u.rg, sp: u.sp, r: f.r, air: f.air, shot: f.shot, splash: f.splash || ((c.lv || 1) >= 5 && !f.shot ? 1.1 : 0), fly: f.fly, mount: f.mount, min: 0, rank: 1, hide: 0, charm: 0, charge: 0, run: 0, arm: (c.lv || 1) >= 5 ? .88 : 1, leech: a.self ? a.leech : 0, multi: (c.lv || 1) >= 5 && f.shot ? 1 : 0, lv: c.lv || 1, guard: null, hold: c.mode === 'd' ? 1 : 0, reborn: c.id === 'anqa' ? 1 : 0, rage: 0, spawn: 0, life: 0, burn: c.id === 'anqa', slowHit: c.id === 'julnar' });
    const p = POSTS[c.post] || POSTS[2]; e.hx = this.fx(s, p[0]); e.hy = this.fy(s, p[1]); q.eid = e.id; return e;
  }
  get(id) { const e = id && this.M.get(id); return e && !e.dead ? e : null; }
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
      if (sd.c.nodep) return false;
      const qi = sd.q[c.i], k = sd.deck[qi]; if (!(c.i >= 0 && c.i < 4) || !k) return false; const u = UNITS[k];
      if (sd.water < u.cost || !this.canPlace(c.s, c.x, c.y, k)) return false;
      sd.water -= u.cost; sd.q.splice(c.i, 1); sd.q.push(qi); if (sd.q.length > 4) { const nx = sd.q.splice(3, 1)[0]; sd.q.splice(c.i, 0, nx); }
      this.squad(c.s, k, this.fx(c.s, c.x), this.fy(c.s, c.y), { spawn: .7 });
      this.ev.push({ e: 'dep', s: c.s, k, x: c.x, y: c.y }); return true;
    }
    if (c.c === 'abl') { const q = sd.H[c.i | 0], h = q && this.get(q.eid); if (!h || q.abl < 1 || h.stun > 0) return false; q.abl = 0; this.ability(h, sd, q.h.lv); return true; }
    if (c.c === 'mode') { const q = sd.H[c.i | 0]; if (!q) return false; q.h = { ...q.h, mode: c.n ? 'd' : 'a' }; const h = this.get(q.eid); if (h) { h.hold = c.n ? 1 : 0; h.tgt = 0; } this.ev.push({ e: 'mode', s: c.s, k: q.h.id, n: c.n ? 1 : 0 }); return true; }
    if (c.c === 'auto') { sd.auto = !!c.n; return true; }
    if (c.c === 'shl') { const q = sd.L[c.i | 0], e = q && this.get(q.eid); if (!e || q.cd > 0 || !(c.x >= 0 && c.x <= W && c.y >= 0 && c.y <= H)) return false; q.cd = SHELLS[q.k].cd / sd.shm; const dx = c.x - e.x, dy = c.y - e.y; e.anim = 1; this.P.push({ id: this.nid++, k: 'shell', shl: q.k, s: c.s, x0: e.x, y0: e.y, x: c.x, y: c.y, tgt: 0, t: 0, dur: .7 + Math.sqrt(dx * dx + dy * dy) * .035, dmg: 0, h: 1, m: lvMul(sd.c.fort || 1) }); this.ev.push({ e: 'fire', s: c.s, k: q.k, x: e.x, y: e.y, tx: c.x, ty: c.y }); return true; }
    if (c.c === 'horn') { if (sd.hornCd > 0) return false; sd.horn = 4; sd.hornCd = sd.c.doctrine === 'karr' ? 16 : 22; this.ev.push({ e: 'horn', s: c.s }); return true; }
    if (c.c === 'sty') { if (sd.sty < 1) return false; return this.style(sd); }
    if (c.c === 'emo') { this.ev.push({ e: 'emo', s: c.s, n: c.n | 0 }); return true; }
    return false;
  }
  foes(s, x, y, r, f) { const o = []; for (const e of this.E) if (e.s !== s && !e.dead && !e.trap && !(e.spawn > 0)) { const dx = e.x - x, dy = e.y - y, q = r + e.r; if (dx * dx + dy * dy <= q * q && (!f || f(e))) o.push(e); } return o; }
  mates(s, x, y, r) { const o = []; for (const e of this.E) if (e.s === s && !e.dead && !e.st) { const dx = e.x - x, dy = e.y - y; if (dx * dx + dy * dy <= r * r) o.push(e); } return o; }
  dense(s, x, y, r) { let b = null, bn = -1; for (const e of this.foes(s, x, y, r)) { const n = this.foes(s, e.x, e.y, 2.4).length + (e.st ? .5 : 0); if (n > bn) { bn = n; b = e; } } return b; }
  // ضربة الأسلوب: مرة كل 40 ثانية تقريبًا، وقوتها من مستوى خط الجيش
  style(sd) {
    const s = sd.s, k = sd.c.doctrine, m = sd.sm, by = { s, air: 1 }, up = s ? -1 : 1, t = this.dense(s, 9, this.fy(s, 17), 40); if (!t && k !== 'qalb' && k !== 'sadd') return false; const x = t ? t.x : 9, y = t ? t.y : 16, big = e => e.st || e.giant || e.rank > 3;
    sd.sty = 0; this.ev.push({ e: 'sty', s, k, x, y });
    switch (k) {
      case 'qalb': for (const e of this.mates(s, 9, 16, 40)) e.shield = Math.max(e.shield, e.max * .34); break;
      case 'kamasha': for (const e of this.foes(s, x, y, 5)) { if (!big(e)) { e.x = this.clampX(e.x + (x - e.x) * .6); e.y += (y - e.y) * .6; e.slow = Math.max(e.slow, 3); e.stun = Math.max(e.stun, .7); } this.hurt(e, 440 * m, by); if (this.over) return true; } break;
      case 'hilal': { const l = [[x, y]]; for (let i = 0; i < 2; i++) { let b = null, bn = -1; for (const e of this.foes(s, 9, 16, 40)) { let far = true; for (const q of l) { const dx = e.x - q[0], dy = e.y - q[1]; if (dx * dx + dy * dy < 12) far = false; } if (!far) continue; const n = this.foes(s, e.x, e.y, 2.4).length; if (n > bn) { bn = n; b = e; } } l.push(b ? [b.x, b.y] : [x, y]); } l.forEach((q, i) => this.Z.push({ k: 'rain', s, x: q[0], y: q[1], r: 2.6, t: 2.6 + i * .3, dmg: 80 * m, iv: .5, c: .5 + i * .3, by: 0 })); break; }
      case 'karr': sd.rally = Math.max(sd.rally, 5); for (const e of this.foes(s, 9, 16, 40)) { const dx = e.x - x; if (dx > 2.8 || dx < -2.8) continue; if (!big(e)) { e.y += up * 2.4; e.stun = Math.max(e.stun, .6); } this.hurt(e, 440 * m, by); if (this.over) return true; } break;
      case 'sadd': for (const e of this.foes(s, 9, this.fy(s, 6), 40)) if (!big(e) && this.fy(s, e.y) < 19) { e.y += up * 3.4; e.slow = Math.max(e.slow, 3.5); e.stun = Math.max(e.stun, .8); } for (const e of this.mates(s, 9, 16, 40)) e.hp = Math.min(e.max, e.hp + e.max * .2); break;
      case 'nasr': { let b = null, v = -1; for (const e of this.foes(s, 9, 16, 40)) if (!e.st) { const q = e.hp + e.dmg * 6; if (q > v) { v = q; b = e; } } b = b || t; const o = this.ev[this.ev.length - 1]; o.x = b.x; o.y = b.y; for (const e of this.foes(s, b.x, b.y, 2.8)) { if (!big(e)) e.stun = Math.max(e.stun, 1.6); this.hurt(e, (e === b ? 1650 : 640) * m, by); if (this.over) return true; } break; }
      case 'raml': for (const e of this.foes(s, x, y, 7)) if (!big(e)) { e.slow = Math.max(e.slow, 5); e.stun = Math.max(e.stun, 1.3); } this.Z.push({ k: 'dust', s, x, y, r: 5, t: 4, dmg: 34 * m, iv: .5, c: .3, by: 0 }); break;
      case 'nar': for (const [a, b] of [[0, 2.4], [2.1, 1.2], [2.1, -1.2], [0, -2.4], [-2.1, -1.2], [-2.1, 1.2]]) this.Z.push({ k: 'fire', s, x: this.clampX(x + a), y: y + b, r: 1.7, t: 3.6, dmg: 66 * m, iv: .5, c: .4, by: 0 }); break;
    } return true;
  }
  shellLand(p) {
    const f = SHELLS[p.shl], s = p.s, m = p.m, by = { s, air: 1 }; this.ev.push({ e: 'shell', k: p.shl, s, x: p.x, y: p.y, r: f.r });
    if (p.shl === 'luban') { for (const e of this.mates(s, p.x, p.y, f.r)) { e.hp = Math.min(e.max, e.hp + e.max * .35); e.shield = Math.max(e.shield, e.max * .3); } return; }
    if (p.shl === 'banner') { for (const e of this.mates(s, p.x, p.y, f.r)) e.buff = Math.max(e.buff, 7); return; }
    if (p.shl === 'call') { this.squad(s, 'spear', this.fx(s, p.x), this.fy(s, p.y), { lv: Math.min(MAXWAR, 2 + 2 * (this.S[s].c.fort || 1)), n: 4, spawn: .4 }); return; }
    if (p.shl === 'bees') { this.Z.push({ k: 'bees', s, x: p.x, y: p.y, r: f.r, t: 6, dmg: 62 * m, iv: .5, c: 0, by: 0 }); return; }
    if (p.shl === 'hail') { this.Z.push({ k: 'frost', s, x: p.x, y: p.y, r: f.r, t: 5, dmg: 58 * m, iv: .5, c: 0, by: 0 }); return; }
    if (p.shl === 'oil') { this.Z.push({ k: 'fire', s, x: p.x, y: p.y, r: f.r, t: 5, dmg: 85 * m, iv: .5, c: 0, by: 0 }); return; }
    for (const e of this.foes(s, p.x, p.y, f.r)) {
      if (p.shl === 'rock') { this.hurt(e, (e.st ? 1500 : 620) * m, by); if (!e.st) e.stun = Math.max(e.stun, .5); }
      else if (p.shl === 'scorp') { if (!e.st) { e.poi = 6; e.poiD = 95 * m; e.slow = 4; } }
      else if (p.shl === 'thunder') { this.hurt(e, 260 * m, by); if (!e.fort) e.stun = Math.max(e.stun, e.rank > 3 || e.hero ? 1.1 : 2.2); }
      else if (p.shl === 'sand') { this.hurt(e, 160 * m, by); if (!e.st) { e.slow = 4; if (e.rank < 4) e.y += (s ? -1 : 1) * 3; } }
      else if (p.shl === 'net') { this.hurt(e, 120 * m, by); if (!e.fort) e.stun = Math.max(e.stun, e.rank > 3 || e.hero ? 1.2 : 2.5); if (e.fly && !e.giant && !e.hero && e.rank < 4) e.fly = 0; }
      else if (p.shl === 'meteor') { this.hurt(e, (e.st ? 1100 : 980) * m, by); if (!e.fort) e.stun = Math.max(e.stun, .8); }
      if (this.over) return;
    }
    if (p.shl === 'meteor') this.Z.push({ k: 'fire', s, x: p.x, y: p.y, r: 2, t: 3, dmg: 60 * m, iv: .5, c: 0, by: 0 });
  }
  ability(h, sd, hl = 1) {
    const s = h.s, m = h.dmg / HEROES[h.k].dmg * 1.15; this.ev.push({ e: 'abl', s, k: h.k, x: h.x, y: h.y, id: h.id });
    const push = (e, p) => { if (e.st || e.rank > 3) return; const dx = e.x - h.x, dy = e.y - h.y, d = Math.sqrt(dx * dx + dy * dy) || 1; e.x = this.clampX(e.x + dx / d * p); e.y += dy / d * p; };
    switch (h.k) {
      case 'malik': for (const o of [-1.3, 1.3]) this.unit(s, 'horse', this.clampX(h.x + o), h.y, { lv: hl * 2 + 3, spawn: .5 }); break;
      case 'zarqa': for (const e of this.foes(s, h.x, h.y, 7)) if (!e.fort) e.stun = Math.max(e.stun, 2.6); break;
      case 'antar': { const t = this.dense(s, h.x, h.y, 7); if (t && !t.st) { h.x = t.x; h.y = t.y; h.jump = 1; } else if (t) { const dx = h.x - t.x, dy = h.y - t.y, d = Math.sqrt(dx * dx + dy * dy) || 1; h.x = t.x + dx / d * (t.r + .7); h.y = t.y + dy / d * (t.r + .7); h.jump = 1; } for (const e of this.foes(s, h.x, h.y, 2.6)) { this.hurt(e, 400 * m, h); if (!e.fort) e.stun = Math.max(e.stun, .7); } this.ev.push({ e: 'boom', x: h.x, y: h.y, r: 2.6 }); break; }
      case 'hatim': sd.water = Math.min(10, sd.water + 4); this.ev.push({ e: 'txt', x: h.x, y: h.y, t: '+4 ماء' }); break;
      case 'zeer': h.rage = 7; break;
      case 'zenobia': { const t = this.dense(s, h.x, h.y, 9); if (t) this.Z.push({ k: 'rain', s, x: t.x, y: t.y, r: 2.5, t: 2.6, dmg: 78 * m, iv: .4, c: 0, by: h.id }); break; }
      case 'yazan': for (const e of this.mates(s, h.x, h.y, 5.5)) e.shield = 520 * m; break;
      case 'yarubi': { let t = null, bd = 1e9; for (const e of this.E) if (e.s !== s && e.st && !e.dead && !e.trap) { const dx = e.x - h.x, dy = e.y - h.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; t = e; } } if (t) this.Z.push({ k: 'shell', s, x: t.x, y: t.y, r: 2.2, t: 1.9, dmg: 480 * m, iv: .6, c: .5, by: h.id }); break; }
      case 'saladin': for (const e of this.mates(s, h.x, h.y, 6)) { e.hp = Math.min(e.max, e.hp + e.max * .28); e.buff = 6; } break;
      case 'sindbad': this.unit(s, 'rukh', h.x, h.y, { lv: hl * 2 + 3, life: 16, spawn: .5 }); break;
      case 'marid': for (const e of this.foes(s, h.x, h.y, 3.4)) { this.hurt(e, 430 * m, h); push(e, 1.8); if (!e.fort) e.stun = Math.max(e.stun, .8); } this.ev.push({ e: 'boom', x: h.x, y: h.y, r: 3.4 }); break;
      case 'tariq': for (const e of this.E) if (e.s === s && !e.st && !e.dead) e.buff = 6; break;
      case 'baybars': { const l = this.foes(s, h.x, h.y, 8); for (let i = 0; i < 6 && l.length; i++) { const e = l[this.ri(l.length)]; this.ev.push({ e: 'bolt', x: e.x, y: e.y }); for (const q of this.foes(s, e.x, e.y, .9)) { this.hurt(q, 300 * m, h); if (!q.fort) q.stun = Math.max(q.stun, 1); if (this.over) return; } } break; }
      case 'majid': for (const e of this.foes(s, h.x, h.y, 6)) { this.hurt(e, 210 * m, h); push(e, 3); if (!e.st) e.slow = 3; if (this.over) return; } this.ev.push({ e: 'boom', x: h.x, y: h.y, r: 6, w: 1 }); break;
      case 'abuzayd': for (const o of [-1, 0, 1]) this.unit(s, 'ayyar', this.clampX(h.x + o), h.y, { lv: hl * 2 + 4, spawn: .3 }); break;
      case 'jazia': { const l = this.foes(s, h.x, h.y, 6.5, e => !e.st && !e.hero && e.rank < 4).sort((a, b) => b.max - a.max || a.id - b.id).slice(0, 3); for (const e of l) { this.S[e.s].count--; e.s = s; this.S[s].count++; e.tgt = 0; e.guard = null; e.stun = .4; this.ev.push({ e: 'charm', x: e.x, y: e.y }); } break; }
      case 'shehrazad': for (const e of this.foes(s, h.x, h.y, 6.5)) if (!e.fort) e.stun = Math.max(e.stun, 2.6); for (const e of this.mates(s, h.x, h.y, 7)) e.hp = Math.min(e.max, e.hp + e.max * .2); break;
      case 'shammar': for (const o of [-2.2, 0, 2.2]) { const y = h.y + (s ? -1.6 : 1.6); if (y < 14.6 || y > 17.4) { const b = this.add({ s, k: 'bwall', st: 1, x: this.clampX(h.x + o), y, hp: 1900 * m, max: 1900 * m, dmg: 0, as: 9, rg: 0, r: .95, sp: 0, life: 14 }); this.ev.push({ e: 'raise', id: b.id }); } } break;
      case 'julnar': this.Z.push({ k: 'frost', s, x: h.x, y: h.y + (s ? -1 : 1), r: 3.3, t: 5, dmg: 62 * m, iv: .5, c: 0, by: h.id }); break;
      case 'nasir': this.squad(s, 'spear', this.fx(s, h.x), this.fy(s, h.y), { lv: hl * 2 + 2, n: 3, spawn: .4 }); this.squad(s, 'sword', this.fx(s, h.x), this.fy(s, h.y) - .8, { lv: hl * 2 + 2, n: 2, spawn: .4 }); break;
      case 'juha': { const r = this.ri(3); if (r === 0) { for (const e of this.foes(s, h.x, h.y, 6)) if (!e.fort) e.stun = Math.max(e.stun, 2.4); } else if (r === 1) for (const e of this.mates(s, h.x, h.y, 6)) e.hp = Math.min(e.max, e.hp + e.max * .35); else sd.water = Math.min(10, sd.water + 4); this.ev.push({ e: 'txt', x: h.x, y: h.y, t: ['ههههه!', 'سلامتكم', '+4 ماء'][r] }); break; }
      case 'imru': this.squad(s, 'saluqi', this.fx(s, h.x), this.fy(s, h.y) + .6, { lv: hl * 2 + 4, n: 5, spawn: .3 }); break;
      case 'kulayb': for (const e of this.foes(s, h.x, h.y, 4)) { this.hurt(e, 170 * m, h); push(e, 2.4); if (this.over) return; } for (const e of this.mates(s, h.x, h.y, 5)) e.shield = Math.max(e.shield, 380 * m); this.ev.push({ e: 'boom', x: h.x, y: h.y, r: 4 }); break;
      case 'marjana': { const l = this.foes(s, h.x, h.y, 7.5), used = []; for (let i = 0; i < 3 && l.length; i++) { const e = l.splice(this.ri(l.length), 1)[0]; if (used.some(q => Math.abs(q.x - e.x) + Math.abs(q.y - e.y) < 1.6)) { i--; continue; } used.push(e); this.Z.push({ k: 'fire', s, x: e.x, y: e.y, r: 1.8, t: 4, dmg: 80 * m, iv: .5, c: 0, by: h.id }); } break; }
      case 'jazari': { let y = h.y + (s ? -1.4 : 1.4); if (y > 14.4 && y < 17.6) y = s ? 17.9 : 14.1; const b = this.add({ s, k: 'btower', st: 1, x: this.clampX(h.x), y, hp: 1500 * m, max: 1500 * m, dmg: 95 * m, as: .7, rg: 6.5, r: .7, air: 1, shot: 'arrow', splash: 0, sp: 0, life: 16 }); this.ev.push({ e: 'raise', id: b.id }); break; }
      case 'mawiya': for (const o of [-1.4, 1.4]) this.unit(s, 'camel', this.clampX(h.x + o), h.y, { lv: hl * 2 + 2, spawn: .5 }); break;
      case 'arwa': { let t = null, q = 1; for (const e of this.E) if (e.fort && e.s === s && !e.dead && e.hp / e.max < q) { q = e.hp / e.max; t = e; } if (t) { t.hp = Math.min(t.max, t.hp + t.max * .16); this.ev.push({ e: 'heal', x: t.x, y: t.y }); } for (const e of this.mates(s, h.x, h.y, 6)) e.hp = Math.min(e.max, e.hp + e.max * .25); break; }
      case 'firnas': { const l = this.foes(s, h.x, h.y, 7); for (let i = 0; i < 5 && l.length; i++) { const e = l[this.ri(l.length)]; this.Z.push({ k: 'shell', s, x: e.x, y: e.y, r: 1.6, t: .4 + i * .3, dmg: 250 * m, iv: 9, c: .3 + i * .3, by: h.id }); } break; }
      case 'qutuz': { let t = null; for (const e of this.foes(s, h.x, h.y, 6.5)) if (!e.fort && (!t || e.max > t.max)) t = e; if (t) { t.stun = Math.max(t.stun, 1.8); this.ev.push({ e: 'boom', x: t.x, y: t.y, r: 1.8 }); this.hurt(t, 1250 * m, h); } break; }
      case 'saqr': this.squad(s, 'falcons', this.fx(s, h.x), this.fy(s, h.y), { lv: hl * 2 + 3, n: 6, spawn: .3 }); break;
      case 'hayy': this.unit(s, 'lion', this.clampX(h.x - 1.2), h.y, { lv: hl * 2 + 2, spawn: .4 }); this.unit(s, 'leopard', this.clampX(h.x + 1.2), h.y, { lv: hl * 2 + 2, spawn: .4 }); break;
      case 'anqa': this.Z.push({ k: 'fire', s, x: h.x, y: h.y, r: 2.8, t: 4, dmg: 72 * m, iv: .5, c: 0, by: h.id }); break;
    }
  }
  hurt(e, d, by) {
    if (e.dead) return; d *= (e.arm || 1) * (e.hold ? .82 : 1) * (e.mark > 0 ? 1.5 : 1); if (e.ult === 'spear' && by && by.max && !by.shot && !by.st && by !== e) { by.hp -= Math.min(d * .4, by.hp - 1); }
    if (e.shield > 0) { const a = Math.min(e.shield, d); e.shield -= a; d -= a; }
    if (e.giant) { if (by && by.s === 1) return; const w = this.weakTo(by, this.G.weak); if (w) d *= this.G.wm; this.score += d; e.hit = 1; e.wk = w ? 1 : 0; if (by && by.leech && by.max) by.hp = Math.min(by.max, by.hp + d * by.leech); return; }
    e.hp -= d; e.hit = 1; if (e.guard) e.guard = null;
    if (by && by.rage > 0) by.hp = Math.min(by.max, by.hp + d * .35); if (by && by.leech && by.max) by.hp = Math.min(by.max, by.hp + d * by.leech);
    if (e.fort && by) this.S[1 - e.s].dealt += d;
    if (e.ult === 'ayyar' && e.hp < e.max * .4 && e.hp > 0 && !e.used) { e.used = 1; e.hide = 3; e.hp += e.max * .5; this.ev.push({ e: 'ult', k: 'ayyar', x: e.x, y: e.y }); }
    if (e.hp > 0) return;
    if (e.reborn) { e.reborn = 0; e.hp = e.max * .5; this.Z.push({ k: 'fire', s: e.s, x: e.x, y: e.y, r: 2.4, t: 2, dmg: 70, iv: .5, c: 0, by: e.id }); this.ev.push({ e: 'reborn', x: e.x, y: e.y }); return; }
    if (by && by.ult === 'oryx' && by.max) by.hp = Math.min(by.max, by.hp + by.max * .4);
    if (e.ult === 'nasnas') for (const o of [-.4, .4]) { const n = this.unit(e.s, 'nasnas', this.clampX(e.x + o), e.y, { lv: 5, spawn: .3 }); n.r = .22; }
    if (e.ult === 'scorpion') { this.Z.push({ k: 'venom', s: e.s, x: e.x, y: e.y, r: 2.2, t: 5, dmg: e.dmg * .3, iv: .5, c: 0, by: 0 }); this.ev.push({ e: 'ult', k: 'scorpion', n: e.k, x: e.x, y: e.y }); }
    if (e.ult === 'ghawwas') { const o = this.S[e.s]; o.water = Math.min(10, o.water + 1.5 / (e.un || 1)); this.ev.push({ e: 'ult', k: 'ghawwas', x: e.x, y: e.y }); }
    e.dead = 1; const foe = this.S[1 - e.s], own = this.S[e.s];
    this.ev.push({ e: 'die', id: e.id, k: e.k, s: e.s, x: e.x, y: e.y, st: e.st, fort: e.fort, hero: e.hero });
    if (e.hero) { const q = own.H.find(q => q.eid === e.id); if (q) q.t = 34; }
    if (!e.st) { foe.kills++; own.count--; }
    if (this.goal === 'kill' && e.s === 1 && e.boss) { this.end(0, 'goal'); return; }
    if (e.fort) {
      foe.forts++; if (e.s === 1 && ['nodep', 'few', 'air', 'fast'].includes(this.goal)) { if (e.k === 'keep') foe.forts = 3; this.end(0, 'goal'); return; }
      if (e.k === 'keep') { if (this.gid) { this.end(0, 'giant'); return; } foe.forts = 3; this.end(1 - e.s, 'keep'); return; }
      // الفزعة: من يخسر قلعة تأتيه النجدة
      own.fz++; const x = this.fx(e.s, e.x), lv = this.avg(e.s);
      this.squad(e.s, 'horse', x, 3.2, { lv: lv + 2, n: 4, spawn: .6 }); this.squad(e.s, 'sword', x, 4.6, { lv: lv + 2, n: 5, spawn: .6 }); if (own.fz > 1) this.squad(e.s, 'archer', 9, 6, { lv: lv + 2, n: 5, spawn: .6 });
      own.water = Math.min(10, own.water + 2);
      this.ev.push({ e: 'fazaa', s: e.s });
    }
  }
  avg(s) { const l = this.cfg.sides[s].lv || {}, d = this.S[s].deck; let t = 0; for (const k of d) t += l[k] || 1; return Math.max(1, Math.round(t / d.length)); }
  end(w, why) { if (!this.over) { this.over = { w, why }; this.ev.push({ e: 'over', w, why }); } }

  valid(u, t) { return t && !t.dead && !t.trap && t.s !== u.s && !(t.fly && !u.air) && !(t.hide > 0) && !(u.bld && !t.st && !t.giant) && !(t.spawn > 0); }
  pick(u) {
    const sight = u.guard ? Math.max(5.5, u.rg + .5) : Math.max(5.2, u.rg + .8); let b = null, bd = 1e9;
    for (const t of this.E) {
      if (!this.valid(u, t)) continue; const dx = t.x - u.x, dy = t.y - u.y; let d = Math.sqrt(dx * dx + dy * dy) - t.r;
      if (u.hold) { const hx = t.x - u.hx, hy = t.y - u.hy; if (hx * hx + hy * hy > 72) continue; } else if (d > sight) continue; if (d < u.min) continue;
      if (u.sneak && !t.st && t.rg > 3) d -= 3; if (t.st && !t.fort && t.dmg === 0) d += 1.5; if (t.fort) d += .6;
      // ما وراء الوادي أبعد من حقيقته على المشاة
      if (!u.fly && u.rg < 3 && !t.st && ((t.y < R0 && u.y > R1) || (t.y > R1 && u.y < R0))) d += 2.5;
      if (d < bd) { bd = d; b = t; }
    }
    if (b || u.st || u.guard || u.hold) return b;
    if (this.gid && u.s === 0) { const g = this.get(this.gid); return g && this.valid(u, g) ? g : null; }
    for (const t of this.E) { if (!t.fort || t.dead || t.s === u.s) continue; const dx = t.x - u.x, dy = t.y - u.y, d = Math.sqrt(dx * dx * 2.2 + dy * dy) + (t.k === 'keep' ? 1.5 : 0); if (d < bd) { bd = d; b = t; } }
    return b;
  }
  go(u, gx, gy, sp) {
    let tx = gx, ty = gy;
    if (!u.fly) {
      // من يقف عند حافة الماء خارج الجسر يُعدّ على ضفته، وإلا حاول العبور في الماء وعلق مكانه
      let on = false; for (let i = 0; i < 3; i++) { const a = u.x - BRIDGES[i]; if ((a < 0 ? -a : a) <= BHALF[i] - .2) on = true; }
      const below = u.y < R0 - .05 || (!on && u.y < 16), above = u.y > R1 + .05 || (!on && u.y >= 16), gb = gy < 16;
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
    if (u.anti && t.mount) d *= 2; if (u.ult === 'horse' && ++u.hits % 3 === 0) d *= 3; if (u.ult === 'leopard' && !t.st) { t.poi = 4; t.poiD = u.dmg * .35; }
    if (u.multi && !u._m) { u._m = 1; const L = this.foes(u.s, u.x, u.y, u.rg).filter(q => q !== t && this.valid(u, q)).map(q => { const dx = q.x - t.x, dy = q.y - t.y; return { q, z: dx * dx + dy * dy }; }).sort((a, b) => a.z - b.z || a.q.id - b.q.id).slice(0, u.multi); for (const { q } of L) { if (!q.dead) this.strike(u, q); if (this.over) break; } u._m = 0; if (this.over) return; }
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
      if (this.over) return; if (by && by.slowHit && !e.st) e.slow = 1.6; if (by && by.stunHit && !e.st && e.rank < 4) e.stun = Math.max(e.stun, by.stunHit); if (by && by.poison && !e.st) { e.poi = 4; e.poiD = by.dmg * .3; }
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
      sd.water = Math.min(10, sd.water + DT / 2.7 * fast * wm * wb * sd.wm * (sd.c.gain || 1));
      if (sd.horn > 0) { sd.horn -= DT; if (sd.horn <= 0) { sd.rally = 4.5; this.ev.push({ e: 'rally', s: sd.s }); } } if (sd.rally > 0) sd.rally -= DT; if (sd.hornCd > 0) sd.hornCd -= DT; if (!this.gid || !sd.s) sd.sty = Math.min(1, sd.sty + DT / 40 * (fast > 1 ? 1.4 : 1));
      for (const q of sd.H) { if (this.get(q.eid)) q.abl = Math.min(1, q.abl + DT / 24 * sd.abm * (fast > 1 ? 1.4 : 1)); else if ((q.t -= DT) <= 0) { const p = POSTS[q.h.post] || POSTS[2], h = this.hero(sd.s, q, p[0], p[1]); h.spawn = .6; this.ev.push({ e: 'back', s: sd.s, x: h.x, y: h.y }); } }
      for (const q of sd.L) if (q.cd > 0 && this.get(q.eid)) q.cd -= DT * (fast > 1 ? 1.3 : 1);
      if (sd.auto && (sd.at -= DT) <= 0) this.autoCast(sd);
      if (sd.c.ai) this.think(sd);
    }
    if (left === 60 * TPS) this.ev.push({ e: 'rush' });
    // البئر
    let w0 = 0, w1 = 0;
    for (const e of E) if (!e.st && !e.dead) { const dx = e.x - 9, dy = e.y - 16; if (dx * dx + dy * dy < 7.3) { const v = 1 + e.max / 1500; e.s ? w1 += v : w0 += v; } }
    if (w0 !== w1) { this.well += (w0 > w1 ? 1 : -1) * DT / 2; if (this.well > 1) this.well = 1; if (this.well < -1) this.well = -1; const o = this.well >= 1 ? 0 : this.well <= -1 ? 1 : this.wellOwn; if (o !== this.wellOwn) { this.wellOwn = o; this.ev.push({ e: 'well', s: o }); } }
    if (this.goal === 'well' && this.wellOwn === 0 && (this.held += DT) >= this.gn) return this.end(0, 'goal');
    // الوحدات
    for (let i = 0; i < E.length; i++) {
      const u = E[i]; u.px = u.x; u.py = u.y; if (u.dead) continue; u.mv = 0;
      if (u.spawn > 0) { u.spawn -= DT; continue; }
      if (u.life > 0) { u.life -= DT; if (u.life <= 0) { u.dead = 1; if (!u.st) this.S[u.s].count--; this.ev.push({ e: 'die', id: u.id, k: u.k, s: u.s, x: u.x, y: u.y, st: u.st }); continue; } }
      if (u.poi > 0) { u.poi -= DT; if ((T + u.id) % 10 === 0) { this.hurt(u, u.poiD * .5, null); if (u.dead) continue; } }
      if (u.buff > 0) u.buff -= DT; if (u.slow > 0) u.slow -= DT; if (u.hide > 0) u.hide -= DT; if (u.cd > 0) u.cd -= DT; if (u.rage > 0) u.rage -= DT;
      if (u.giant) { u.stun = 0; u.slow = 0; u.poi = Math.min(u.poi, 4); if (this.G.fly) u.fly = T % 360 >= 190 ? 1 : 0; u.gp -= DT; if (u.gp <= 0) { u.gp = Math.max(4.5, 8.5 - T / 500); this.giantPow(u); if (this.over) return; } u.dmg = 620 * (1 + Math.floor(T / 400) * .3); }
      if (u.stun > 0) { u.stun -= DT; continue; }
      if (u.trap || (u.st && !u.dmg)) continue;
      const sd = this.S[u.s], as = u.as * (u.rage > 0 || (u.ult === 'ghoul' && u.hp < u.max * .5) ? .5 : 1);
      if (u.charm) { u.charm -= DT; if (u.charm <= 0) { const f = this.foes(u.s, u.x, u.y, 2.6, e => !e.fort && !(e.rank > 3)); if (f.length) { for (const e of f) e.stun = Math.max(e.stun, 1.2); u.charm = 5; this.ev.push({ e: 'charm', x: u.x, y: u.y }); } else u.charm = .4; } }
      if (u.drum) { u.drum -= DT; if (u.drum <= 0) { u.drum = 3; if (this.foes(u.s, u.x, u.y, 7).length) { for (const m of this.mates(u.s, u.x, u.y, 3.4)) if (m !== u) m.buff = Math.max(m.buff, 3.1); this.ev.push({ e: 'drum', x: u.x, y: u.y }); } } }
      if (u.mark > 0) u.mark -= DT; if (u.ucd > 0) { u.ucd -= DT; if (u.ucd <= 0) { const t = this.get(u.tgt), near = u.heal ? this.foes(u.s, u.x, u.y, 9).length > 0 : t && Math.abs(t.x - u.x) + Math.abs(t.y - u.y) < u.rg + 4; if (near) { u.ucd = ULT[u.k][2] * (u.un > 1 ? 1 + u.un * .35 : 1); this.ulti(u, t); if (this.over) return; if (u.dead) continue; } else u.ucd = .5; } }
      let sp = u.sp * (u.slow > 0 ? .55 : 1);
      for (const z of this.traps) if (z.s !== u.s && !u.fly) { const dx = z.x - u.x, dy = z.y - u.y; if (dx * dx + dy * dy < 2.9) { if (z.k === 'bfire') { u.poi = Math.max(u.poi, .8); u.poiD = 150 * z.m; sp *= .8; } else sp *= .5; break; } }
      // الفرّ
      if (sd.horn > 0 && !u.st && !u.guard) { const ly = this.fy(u.s, u.y); if (ly > 9) { u.tgt = 0; this.go(u, u.x, this.fy(u.s, 8.5), sp * 1.35); continue; } }
      if (u.heal) {
        let b = null, bw = 1; for (const m of E) if (m.s === u.s && !m.st && !m.dead && m !== u && m.hp < m.max * .98) { const dx = m.x - u.x, dy = m.y - u.y, d = Math.sqrt(dx * dx + dy * dy), w = m.hp / m.max + d * .06; if (d < 8 && w < bw + .5 && (!b || w < bw)) { bw = w; b = m; } }
        if (b) { const dx = b.x - u.x, dy = b.y - u.y; if (dx * dx + dy * dy <= u.rg * u.rg) { u.fx = dx; u.fy = dy; if (u.cd <= 0) { u.cd = as; u.anim = 1; for (const m of this.mates(u.s, b.x, b.y, 1.6)) m.hp = Math.min(m.max, m.hp + u.dmg); this.ev.push({ e: 'heal', x: b.x, y: b.y }); } continue; } this.go(u, b.x, b.y, sp); continue; }
        let f = null, fd = 1e9; for (const m of E) if (m.s === u.s && !m.st && !m.dead && !m.heal) { const d = -this.fy(u.s, m.y) + (m.max < 600 ? 3 : 0); if (d < fd) { fd = d; f = m; } }
        if (f) { const gy = f.y - (u.s ? -2 : 2); const dx = f.x - u.x, dy = gy - u.y; if (dx * dx + dy * dy > 1) this.go(u, f.x, gy, sp); } continue;
      }
      let t = u.tgt ? this.get(u.tgt) : null; if (!this.valid(u, t)) t = null; if (t && u.hold) { const hx = t.x - u.hx, hy = t.y - u.hy; if (hx * hx + hy * hy > 80) t = null; }
      if (!t || (T + u.id) % 6 === 0) { const keep = t && u.st; if (keep) { const dx = t.x - u.x, dy = t.y - u.y, q = u.rg + t.r + u.r; if (dx * dx + dy * dy > q * q) t = this.pick(u); } else t = this.pick(u); u.tgt = t ? t.id : 0; }
      if (!t) { if (u.hold) { const dx = u.hx - u.x, dy = u.hy - u.y; if (dx * dx + dy * dy > .2) this.go(u, u.hx, u.hy, sp); continue; } if (u.guard) { const dx = u.guard.x - u.x, dy = u.guard.y - u.y; if (dx * dx + dy * dy > .2) this.go(u, u.guard.x, u.guard.y, sp); } else if (this.gid && !u.s) { const g = this.get(this.gid); if (g) { const dx = g.x - u.x, dy = g.y - u.y, q = g.r + u.r + .3; if (dx * dx + dy * dy > q * q) this.go(u, g.x, g.y, sp); } } continue; }
      const dx = t.x - u.x, dy = t.y - u.y, d = Math.sqrt(dx * dx + dy * dy), gap = d - t.r - (u.st ? 0 : u.r);
      if (gap <= u.rg) { if (d > .01) { u.fx = dx / d; u.fy = dy / d; } u.hide = u.cd <= 0 ? 0 : u.hide; if (u.cd <= 0) { u.cd = as; this.strike(u, t); if (this.over) return; } }
      else if (!u.st) this.go(u, t.x, t.y, sp);
    }
    this.sep();
    // المقذوفات
    for (const p of this.P) { p.t += DT; if (p.shl) { if (p.t >= p.dur) { p.done = 1; this.shellLand(p); if (this.over) return; } continue; } const t = this.get(p.tgt); if (t) { p.x = t.x; p.y = t.y; } if (p.t >= p.dur) { p.done = 1; const by = this.get(p.by) || { s: p.s, air: 1, shot: p.k, x: p.x0, y: p.y0 }; this.land(p.s, p.x, p.y, t, p.dmg, p.splash, by); if (p.burn && !this.over) this.Z.push({ k: 'fire', s: p.s, x: p.x, y: p.y, r: by.ult === 'naft' ? 2.2 : 1.2, t: by.ult === 'naft' ? 3.4 : 1.6, dmg: p.dmg * .14, iv: .4, c: .3, by: 0 }); if (this.over) return; } }
    this.P = this.P.filter(p => !p.done);
    for (const z of this.Z) { z.t -= DT; z.c -= DT; if (z.c <= 0) { z.c += z.iv; const by = this.get(z.by) || { s: z.s, z: z.k }; for (const e of this.foes(z.s, z.x, z.y, z.r)) { if (z.k === 'frost' && !e.st) e.slow = 1.2; this.hurt(e, z.dmg * (e.fort && z.k !== 'shell' ? .4 : 1), by); } this.ev.push({ e: 'zone', k: z.k, x: z.x, y: z.y, r: z.r }); if (this.over) return; } }
    this.Z = this.Z.filter(z => z.t > 0);
    if (T % 10 === 0) { this.E = E.filter(e => { if (e.dead) this.M.delete(e.id); return !e.dead; }); this.traps = this.traps.filter(e => !e.dead); }
    if (T >= this.len) this.judge();
  }
  judge() {
    if (this.gid) return this.end(0, 'giant');
    if (this.goal === 'survive') return this.end(this.fortAlive(0, 1) ? 0 : 1, 'time'); if (this.goal === 'kill' || this.goal === 'well') return this.end(1, 'time'); if (['nodep', 'few', 'air', 'fast'].includes(this.goal)) return this.end(this.S[0].forts > 0 ? 0 : 1, 'time');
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
        const m = (a.r + b.r) * (a.st || b.st ? 1 : 1.16), dx = b.x - a.x; if (dx > m || dx < -m) continue; const dy = b.y - a.y; if (dy > m || dy < -m) continue;
        const q = dx * dx + dy * dy; if (q >= m * m) continue; let d = Math.sqrt(q), ux, uy; if (d < .01) { ux = (a.id & 1) ? 1 : -1; uy = .3; d = .01; } else { ux = dx / d; uy = dy / d; }
        const o = m - d;
        if (a.st || b.st) { const u = a.st ? b : a, k = a.st ? 1 : -1; const sd = (u.x > (a.st ? a : b).x) === (u.y > (a.st ? a : b).y) ? 1 : -1; u.x += (ux * k) * o; u.y += (uy * k) * o; if (u.mv) { const side = (u.id & 1) || u.x > (a.st ? a : b).x ? 1 : -1; u.x += side * .03; } }
        else { const wa = a.giant ? 0 : b.giant ? 1 : b.max / (a.max + b.max), wb = 1 - wa, f = o * .82; a.x -= ux * f * wa; a.y -= uy * f * wa; b.x += ux * f * wb; b.y += uy * f * wb; }
      }
    }
    for (const u of E) if (!u.st && !u.dead) {
      u.x = this.clampX(u.x); if (u.y < .4) u.y = .4; if (u.y > H - .4) u.y = H - .4;
      if (!u.fly && u.y > R0 && u.y < R1) { let ok = false, bi = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const a = u.x - BRIDGES[i], d = (a < 0 ? -a : a) - BHALF[i]; if (d <= -.2) ok = true; if (d < bd) { bd = d; bi = i; } } if (!ok) { if (bd < .5) { const b = BRIDGES[bi], w = BHALF[bi] - .22; u.x = u.x < b ? b - w : b + w; } else u.y = u.y < 16 ? R0 : R1; } }
    }
  }
  // التفعيل التلقائي للقدرات والقذائف
  autoCast(sd) {
    const s = sd.s, a = sd.c.ai; sd.at = a ? 1.6 - a : .5;
    sd.H.forEach((q, i) => { const h = this.get(q.eid); if (!h || q.abl < 1) return; const n = this.foes(s, h.x, h.y, 5.5).length; if (h.k === 'hatim' ? sd.water < 6 : n > 2 || (n > 0 && sd.at > .4 && this.rnd() < .3)) this.cmd({ c: 'abl', s, i }); });
    if (sd.sty >= 1) { let n = 0; for (const e of this.E) if (e.s === s && !e.st && !e.dead && this.foes(s, e.x, e.y, 4).length > 1 && ++n > 3) break; if (n > 3 || (this.gid && n)) this.cmd({ c: 'sty', s }); if (this.over) return; }
    sd.L.forEach((q, i) => {
      if (q.cd > 0 || !this.get(q.eid) || this.over) return; const f = SHELLS[q.k]; let b = null, bv = 2.4;
      for (const e of this.E) { if (e.dead || e.trap || (f.friendly ? e.s !== s || e.st || (q.k === 'banner' ? !e.tgt : e.hp > e.max * .7) : e.s === s) || (this.tick + e.id) % 3) continue; let v = 0; if (f.friendly) v = this.mates(s, e.x, e.y, f.r).length * .8; else { for (const z of this.foes(s, e.x, e.y, f.r)) v += z.st ? (q.k === 'rock' ? (z.fort ? 5 : 2) : 0) : z.r > .5 ? 2 : 1; } if (v > bv) { bv = v; b = e; } }
      if (b) this.cmd({ c: 'shl', s, i, x: b.x, y: b.y });
    });
  }
  // عقل الكمبيوتر
  think(sd) {
    if ((sd.think -= DT) > 0) return; const s = sd.s, a = sd.c.ai; sd.think = 2.6 - a * 1.9 + this.rnd() * .8;
    const hand = this.hand(s); if (sd.c.nodep) return; let thr = null, td = 1e9, mass = 0, own = 0;
    for (const e of this.E) { if (e.st || e.dead) continue; const ly = this.fy(s, e.y); if (e.s !== s) { if (ly < 15) { mass += e.max * e.dmg; if (ly < td) { td = ly; thr = e; } } } else own++; }
    if (a > .55 && sd.hornCd <= 0 && thr && td < 7 && own > 3 && this.rnd() < .3) this.cmd({ c: 'horn', s });
    let best = -1, bv = -1e9;
    for (let i = 0; i < hand.length; i++) {
      const k = hand[i]; if (!k) continue; const u = UNITS[k]; if (u.cost > sd.water) continue; let v = this.rnd() * (3 - a * 2);
      if (thr) { if (u.bld) v -= 4; if (thr.fly && !u.air) v -= 5; if (u.splash) v += 1; if (thr.mount && u.anti) v += 3; if (u.heal) v -= 2; v += u.cost * .2; } else { if (u.hp > 1500) v += 1.5; if (u.bld) v += 1.2; if (u.heal && own < 3) v -= 3; }
      if (v > bv) { bv = v; best = i; }
    }
    if (sd.seq < 5) { const k = sd.deck[sd.seq], i = hand.indexOf(k); if (i >= 0 && UNITS[k].cost > sd.water) return; if (i >= 0) best = i; else sd.seq++; }
    if (best < 0) return; if (!thr && sd.water < 6.5 + (1 - a) * 2.5) return;
    const k = hand[best], u = UNITS[k]; let x, y;
    if (thr) { x = this.fx(s, thr.x) + (this.rnd() - .5) * 1.4; y = Math.max(2, td - (u.rg > 3 ? 4 : 1.8)); }
    else { if (this.rnd() < .35 || !this.laneOk(s, sd.lane)) { const l = []; for (let i = 0; i < 3; i++) if (this.laneOk(s, i)) l.push(i); sd.lane = l[this.ri(l.length)] ?? 1; } x = BRIDGES[sd.lane] + (this.rnd() - .5) * 1.6; y = u.rg > 3 || u.heal ? 9 + this.rnd() : 12 + this.rnd() * 2; }
    x = Math.max(.6, Math.min(W - .6, x));
    for (const o of [[0, 0], [1.6, .6], [-1.6, .6], [0, 2.6], [2.6, 2]]) if (this.cmd({ c: 'dep', s, i: best, x: this.fx(s, x + o[0]), y: this.fy(s, Math.min(14.4, y + o[1])) })) { if (sd.seq < 5) sd.seq++; return; }
  }
  laneOk(s, i) { return i === 1 || this.fortAlive(1 - s, 2 - i); }
  sum() { let h = this.tick | 0; for (const e of this.E) h = (Math.imul(h, 31) + ((e.x * 1000) | 0) * 7 + ((e.y * 1000) | 0) + (e.hp | 0)) | 0; return h; }
}

// تنقية خطة قادمة من لاعب آخر أو من ملف محفوظ
const int = (v, a, b) => Math.max(a, Math.min(b, v | 0 || a)), own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export function cleanLine(plan, builds) { const out = [], used = {}; let b = 0; for (const p of Array.isArray(plan) ? plan.slice(0, 35) : []) { if (!p || typeof p !== 'object') continue; const isB = own(BUILDS, p.id), c = p.c | 0, r = p.r | 0; if (!isB && !own(UNITS, p.id) || isB && (!builds || ++b > MAXBUILD) || c < 0 || c >= COLS || r < 0 || r >= ROWS || used[c + ',' + r]) continue; used[c + ',' + r] = 1; out.push({ id: p.id, c, r, lv: isB ? 1 : int(p.lv, 1, MAXLV) }); } return out; }
export function cleanSide(o, lvAll) {
  o = o && typeof o === 'object' ? o : {}; const deck = []; for (const k of Array.isArray(o.deck) ? o.deck : []) if (own(UNITS, k) && !deck.includes(k) && deck.length < DECK) deck.push(k);
  for (const k of ['spear', 'sword', 'archer', 'shield', 'horse', 'saluqi']) if (deck.length < DECK && !deck.includes(k)) deck.push(k);
  const lv = {}; for (const k in UNITS) lv[k] = lvAll ? lvAll * 2 : int((o.lv || {})[k], 1, MAXWAR);
  const heroes = [], ps = {}; for (const h of Array.isArray(o.heroes) ? o.heroes : []) { if (!h || !own(HEROES, h.id) || heroes.length > 1 || heroes.some(q => q.id === h.id)) continue; let p = int(h.post, 0, POSTS.length - 1); while (ps[p]) p = (p + 1) % POSTS.length; ps[p] = 1; heroes.push({ id: h.id, lv: lvAll || int(h.lv, 1, MAXLV), post: p, mode: h.mode === 'd' ? 'd' : 'a' }); }
  for (const k of ['malik', 'zarqa']) if (heroes.length < 2 && !heroes.some(q => q.id === k)) { let p = 1; while (ps[p]) p = (p + 1) % POSTS.length; ps[p] = 1; heroes.push({ id: k, lv: lvAll || 1, post: p, mode: 'a' }); }
  const shells = [], st = {}; for (const q of Array.isArray(o.shells) ? o.shells : []) { const t = q && (q.site | 0); if (!q || !own(SHELLS, q.k) || shells.length >= MAXSHELL || t < 0 || t >= SITES.length || st[t] || shells.some(z => z.k === q.k)) continue; st[t] = 1; shells.push({ k: q.k, site: t }); }
  return { name: String(o.name || 'لاعب').replace(/[<>&"'`]/g, '').slice(0, 16), deck, lv, heroes, shells, doctrine: own(DOCTRINES, o.doctrine) ? o.doctrine : 'qalb', tag: String(o.tag || '').replace(/[^A-Z0-9\u0621-\u064A]/g, '').slice(0, 3), av: own(UNITS, o.av) || own(HEROES, o.av) || /^g[1-7]$/.test(o.av) ? o.av : heroes[0].id, plan: cleanLine(o.plan, !!o.guard), guard: !!o.guard, seq: !!o.guard, auto: !!o.auto, fort: lvAll || int(o.fort, 1, MAXLV) };
}

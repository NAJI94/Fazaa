// حفظ التقدّم على الجهاز، والبطاقات والصناديق والمهام، ورمز التحدّي
import { DOCTRINES, UNITS, HEROES, BUILDS, SHELLS, PRESETDECK, TASKS, STREAK, UNLOCK, CHESTS, RARE, MAXLV, MAXWAR, cum, lvOfCards, needWar, cumWar, slotsAt, recruit } from './data.js'; import { bestLine, mergeSteps, sqVal, rng, rankOf } from './gen.js'; import { cleanSide, linePower } from './sim.js';
const KEY = 'fazaa1'; export let S;
export const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const slots = () => slotsAt(S.stage);
const START = { spear: 4, sword: 3, archer: 4, shield: 2, horse: 2, saluqi: 3 }, Z10 = () => Array(10).fill(0), Q0 = () => Object.fromEntries(Object.entries(START).map(([k, n]) => { const z = Z10(); z[0] = n; return [k, z]; }));
const mkPlan = (name, doctrine, cards, sl, ex) => ({ name, doctrine, deck: [...PRESETDECK], heroes: [{ id: 'malik', post: 2, mode: 'a' }, { id: 'zarqa', post: 1, mode: 'd' }], shells: [{ k: 'rock', site: 1 }], cells: bestLine(cards, sl, doctrine, ex) });
const fresh = () => ({ v: 2, name: '', g: 400, p: 40, T: Object.fromEntries(Object.keys(START).map(k => [k, 1])), Q: Q0(), W: { spear: 2, sword: 2, archer: 2, shield: 1, horse: 1, saluqi: 2 }, lv: {}, H: { malik: 1, zarqa: 1 }, hlv: {}, shells: ['rock'], fort: 1, plans: [mkPlan('القلب', 'qalb', Q0(), 13), mkPlan('الكمّاشة', 'kamasha', Q0(), 13), mkPlan('الكرّ', 'karr', Q0(), 13)], def: mkPlan('الدفاع', 'sadd', Q0(), 13, ['btower', 'bwall']), cur: 0, stage: 1, stars: {}, tr: 0, day: 0, tasks: [], all: 0, streak: 0, got: 0, raids: [], raidAt: 0, freeAt: 0, seed: (Math.random() * 1e9) | 0, beat: [], music: true, sfx: true, auto: false, lite: false, av: 'malik', live: 0, tk: { n: 24, at: 0 }, gi: { d: 0, n: 0, best: 0, t: 0 }, clan: '', clw: 0, clanAt: 0, clv: 1, ach: [], st: { wins: 0, forts: 0, kills: 0, arenaW: 0, giant: 0, days: [] }, liveW: 0, liveL: 0 });
function migrate(o) { // من النسخة الأولى: المستويات والبطاقات القديمة تتحول إلى بطاقات
  const n = fresh(); for (const k of ['name', 'g', 'p', 'fort', 'stage', 'stars', 'tr', 'day', 'streak', 'got', 'seed', 'music', 'sfx', 'liveW', 'liveL']) if (o[k] != null) n[k] = o[k];
  for (const k of o.own || []) if (UNITS[k]) { const L = (o.lv || {})[k] || 1; n.T[k] = 1; n.Q[k] = Z10(); n.Q[k][Math.min(10, L) - 1] = 2; n.lv[k] = Math.min(10, L); n.W[k] = cumWar(n.lv[k]) + 1; }
  for (const k in o.heroes || {}) if (HEROES[k]) { const L = o.heroes[k].lv || 1; n.H[k] = cum(Math.min(10, L)) + Math.floor((o.heroes[k].sh || 0) / 3); n.hlv[k] = Math.min(10, L); }
  S = n; for (let i = 1; i < n.stage; i++) for (const c of UNLOCK[i] || []) unlock(c); [...n.plans, n.def].forEach(p => { p.cells = bestLine(n.Q, slotsAt(n.stage), p.doctrine, p === n.def ? ['btower', 'bwall'] : []); }); n.tasks = []; n.day = 0; return n;
}
// يوم جديد: مهام وهدية جديدة. يُستدعى أيضًا واللعبة مفتوحة، لأن النسخة المثبّتة تبقى مفتوحة أيامًا
export function daily() { if (S.day === today() && S.tasks.length > 3) return false; const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() * 10000 + (y.getMonth() + 1) * 100 + y.getDate(); if (S.day !== yd && S.day) S.streak = 0; S.day = today(); S.got = 0; S.all = 0; S.beat = []; const r = rng(today() ^ S.seed), pool = [...TASKS], out = []; while (out.length < 4) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; if (!out.some(q => TASKS[q.i].k === t.k)) out.push({ i: TASKS.indexOf(t), c: 0, d: 0 }); } S.tasks = out;  return true; }
export function load() {
  S = fresh(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 2) { if (!o.W) { o.W = {}; for (const k in o.T) if (UNITS[k]) { const L = (o.lv || {})[k] || 1; o.W[k] = cumWar(L) + Math.max(0, o.T[k] - cum(L)); } } if (!o.Q) toQ(o); Object.assign(S, o); } else if (o && o.v === 1) S = migrate(o); } catch {}
  try { rev = +localStorage.getItem(RKEY) || 0; } catch {} daily(); for (let i = 1; i < S.stage; i++) for (const c of UNLOCK[i] || []) if (!has(c.slice(2))) unlock(c); fix(); save();
}
// من النسخة الرابعة: المربعات كانت أعداد بطاقات، والآن فرق لها مستوى ثابت
function toQ(o) { o.Q = {}; const main = (o.plans || [])[o.cur || 0] || { cells: [] }; for (const k in o.T) if (UNITS[k]) { const z = o.Q[k] = Z10(); let left = o.T[k]; for (const c of main.cells) if (c.id === k && c.n <= left) { z[lvOfCards(c.n) - 1]++; left -= c.n; } z[0] += left; o.T[k] = 1; } for (const p of [...(o.plans || []), o.def]) if (p) for (const c of p.cells) { c.lv = UNITS[c.id] ? lvOfCards(c.n || 1) : 1; delete c.n; } }
// ---- فرق المربعات: S.Q[جيش] = كم فرقة عندك في كل مستوى من 1 إلى 10. الدمج يغيّرها للأبد ----
export const own = k => S.Q[k] || Z10(), total = k => own(k).reduce((a, n) => a + n, 0), topLv = k => { for (let L = 10; L > 0; L--) if (own(k)[L - 1]) return L; return 1; };
export const used = (p, k, L) => p.cells.reduce((a, c) => a + (c.id === k && c.lv === L ? 1 : 0), 0), left = (p, k, L) => own(k)[L - 1] - used(p, k, L);
export const reserve = p => { const l = []; for (const k in S.Q) if (UNITS[k]) for (let L = 10; L > 0; L--) { const n = left(p, k, L); if (n > 0) l.push({ k, L, n }); } return l.sort((a, b) => sqVal(b.k, b.L) - sqVal(a.k, a.L)); };
// بعد أي دمج: كل خطة تأخذ الفرقة الجديدة مكان القديمة، ويُملأ الفراغ من المخزن
export function settle(p) { const gone = []; for (const k of new Set(p.cells.filter(c => UNITS[c.id]).map(c => c.id))) for (let L = 1; L <= 10; L++) while (left(p, k, L) < 0) { const c = p.cells.findLast(q => q.id === k && q.lv === L); let to = 0; for (let z = L + 1; z <= 10 && !to; z++) if (left(p, k, z) > 0) to = z; for (let z = L - 1; z > 0 && !to; z--) if (left(p, k, z) > 0) to = z; if (to) c.lv = to; else { p.cells.splice(p.cells.indexOf(c), 1); gone.push(c); } } for (const g of gone) { const r = reserve(p)[0]; if (!r) break; p.cells.push({ id: r.k, lv: r.L, c: g.c, r: g.r }); } return p; }
const eachPlan = f => { for (const p of [...S.plans, S.def]) { const was = !dirty(p); f(p); if (was) p.sv = snap(p); } };
const settleAll = () => eachPlan(settle);
// ---- التشكيلات: حتى 20. sv نسخة آخر حفظ، نصّ قصير حتى لا يكبر الملف ----
export const PLANMAX = 20, snap = p => [p.cells.map(c => [c.id, c.c, c.r, UNITS[c.id] ? c.lv : 1].join('.')).sort().join(' '), p.heroes.map(h => [h.id, h.post, h.mode].join('.')).join(' '), p.shells.map(q => q.k + '.' + q.site).sort().join(' '), p.deck.join(' '), p.doctrine].join('|'), dirty = p => p.sv != null && p.sv !== snap(p), savePlan = p => { p.sv = snap(p); save(); };
export function restore(p) { if (!p.sv) return; const l = p.sv.split('|').map(t => t.split(' ').filter(Boolean).map(x => x.split('.'))); p.cells = l[0].map(([id, c, r, lv]) => ({ id, c: +c, r: +r, lv: +lv })); p.heroes = l[1].map(([id, post, mode]) => ({ id, post: +post, mode })); p.shells = l[2].map(([k, site]) => ({ k, site: +site })); p.deck = l[3].map(x => x[0]); p.doctrine = l[4][0][0]; settle(p); p.sv = snap(p); fix(); save(); }
const cleanName = t => String(t || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14); export function rename(p, t) { const n = cleanName(t); if (!n) return false; p.name = n; save(); return true; }
export const slotCost = () => { const n = S.plans.length - 2; return { g: 500 + n * 500, p: 10 + n * 5 }; };
export function addPlan(name, from = 'best', i = 0) { if (S.plans.length >= PLANMAX) return -1; const src = S.plans[i] || S.plans[0], p = JSON.parse(JSON.stringify(src)); p.name = cleanName(name) || `تشكيلة ${S.plans.length + 1}`; if (from !== 'copy') p.cells = from === 'none' ? [] : bestLine(S.Q, slots(), p.doctrine); p.sv = snap(p); S.plans.push(p); save(); return S.plans.length - 1; }
export function buyPlan(by, name, from, i) { const c = slotCost(), k = by === 'p' ? 'p' : 'g'; if (S.plans.length >= PLANMAX || S[k] < c[k]) return -1; S[k] -= c[k]; return addPlan(name, from, i); }
export const styleOpen = k => !!DOCTRINES[k] && S.stage > DOCTRINES[k].at;
export function mergeTwo(k, L) { const q = S.Q[k]; if (!q || L > 9 || q[L - 1] < 2) return false; q[L - 1] -= 2; q[L]++; track('merge'); settleAll(); save(); return true; }
export const mergePlan = o => mergeSteps(S.Q, slots(), o);
export function mergeMany(o) { const r = mergePlan(o); if (!r.steps.length) return r; for (const k in r.Q) S.Q[k] = r.Q[k]; track('merge', r.steps.reduce((a, z) => a + z.t, 0)); settleAll(); save(); return r; }
// شكل الخطة لو تم الدمج، للمعاينة فقط
export function preview(p, Q) { const old = S.Q; S.Q = Q; try { return settle(JSON.parse(JSON.stringify(p))); } finally { S.Q = old; } }
// يضبط الخطط: لا فرقة في الميدان إلا وهي عندك
export function fix() { if (!S.plans[S.cur]) S.cur = 0; eachPlan(p => { if (!styleOpen(p.doctrine)) p.doctrine = 'qalb'; p.heroes.forEach((h, i) => { h.mode = h.mode || 'a'; if (!(h.post >= 0 && h.post < 5)) h.post = 1 + i; }); for (const c of p.cells) c.lv = UNITS[c.id] ? Math.max(1, Math.min(10, c.lv | 0)) : 1; settle(p); if (!p.deck.every(k => UNITS[k] && S.T[k])) p.deck = [...PRESETDECK]; if (p.sv == null) p.sv = snap(p); }); }
// رقم النسخة يمنع نافذة قديمة من الكتابة فوق تقدّم أحدث من نافذة ثانية
const RKEY = KEY + 'r'; let rev = 0; const put = t => { localStorage.setItem(KEY, t); localStorage.setItem(RKEY, rev + 1); };
export const stale = () => { try { return (+localStorage.getItem(RKEY) || 0) > rev; } catch { return false; } };
export function save() { if (stale()) return false; try { const t = JSON.stringify(S); if (t !== localStorage.getItem(KEY)) { put(t); rev++; } } catch {} return true; }
export function track(k, n = 1) { if (!n) return; for (const t of S.tasks) if (TASKS[t.i].k === k) t.c = Math.min(TASKS[t.i].n, t.c + n); save(); }
export const claimable = () => S.tasks.filter(t => !t.d && t.c >= TASKS[t.i].n).length + (S.got ? 0 : 1) + (!S.all && S.tasks.every(t => t.d) ? 1 : 0);
export const streakPrize = () => STREAK[S.streak % 7]; export const freeLeft = () => Math.max(0, S.freeAt + CHESTS.free.every - Date.now());
// T بطاقات المربعات، W بطاقات الحرب، H بطاقات الأبطال
export const isH = k => !!HEROES[k]; export const has = k => isH(k) ? S.H[k] > 0 : SHELLS[k] ? S.shells.includes(k) : S.T[k] > 0; export const cards = k => (isH(k) ? S.H[k] : S.W[k]) || (isH(k) ? 0 : 1); export const maxOf = k => isH(k) ? MAXLV : MAXWAR; export const need = k => isH(k) ? lvOf(k) : needWar(lvOf(k)); export const lvOf = k => (isH(k) ? S.hlv[k] : S.lv[k]) || 1;
// بطاقات زائدة عن مستواك الحالي، وكم يلزم للمستوى التالي
export const spare = k => cards(k) - (isH(k) ? cum : cumWar)(lvOf(k)); export const canUp = k => has(k) && lvOf(k) < maxOf(k) && spare(k) >= need(k); export const ups = () => [...Object.keys(S.T), ...Object.keys(S.H)].filter(canUp).length;
export function levelUp(k) { if (!canUp(k)) return false; (isH(k) ? S.hlv : S.lv)[k] = lvOf(k) + 1; track('up'); fix(); save(); return true; }
export function upAll() { const o = {}; for (const k of [...Object.keys(S.T), ...Object.keys(S.H)]) { const a = lvOf(k); while (levelUp(k)); if (lvOf(k) > a) o[k] = lvOf(k); } return o; }
export function give(k, n, war, L) { if (isH(k)) { S.H[k] = (S.H[k] || 0) + n; return; } S.T[k] = 1; if (!S.Q[k]) S.Q[k] = Z10(); if (war) S.W[k] = (S.W[k] || 1) + n; else S.Q[k][(L >= 1 && L <= 10 ? L | 0 : recruit(S.stage)) - 1] += n; }
export function unlock(c) { const [t, k] = c.split(':'); if (has(k)) { if (t !== 's') give(k, 2); return null; } if (t === 's') S.shells.push(k); else give(k, t === 'u' ? 2 : 1); return k; }
// فرصة كل فئة: عادي، نادر، ملحمي، أسطوري
export const ODDS = [[62, 26, 9, 3], [36, 36, 19, 9]];
const rollR = rare => { let r = Math.random() * 100, i = 0; for (const w of ODDS[rare ? 1 : 0]) { if (r < w) return i + 1; r -= w; i++; } return 1; }, oneOf = (l, rare) => { const R = rollR(rare), f = l.filter(k => RARE(k) === R), a = f.length ? f : l; return a[Math.floor(Math.random() * a.length)]; };
// الصندوق: n بطاقة. فيه وحدات تملكها، وفرصة لبطل تملكه، وفرصة أقل لشيء جديد من مراحل قريبة
export function chest(n, rare = 0) {
  const o = {}, near = []; for (let i = S.stage; i < S.stage + 7; i++) for (const c of UNLOCK[i] || []) if (c[0] !== 's' && !has(c.slice(2))) near.push(c.slice(2)); const us = Object.keys(S.T), hs = Object.keys(S.H).filter(k => cards(k) < 46), add = (k, q) => { o[k] = (o[k] || 0) + q; };
  for (let i = 0; i < n; i++) { const r = Math.random(); if (near.length && r < .03 + rare * .05) add(near.splice(Math.floor(Math.random() * Math.min(5, near.length)), 1)[0], 1); else if (hs.length && r < .18 + rare * .12) add(oneOf(hs, rare), 1); else add((Math.random() < .42 ? 'w:' : '') + oneOf(us, rare), 1); }
  const out = Object.entries(o).map(([x, q]) => { const w = x.startsWith('w:'), k = w ? x.slice(2) : x; return { k, q, w, L: recruit(S.stage), nw: !has(k) }; }); out.forEach(c => give(c.k, c.q, c.w)); save(); return out.sort((a, b) => b.nw - a.nw || RARE(b.k) - RARE(a.k) || isH(b.k) - isH(a.k));
}
export const lvC = c => BUILDS[c.id] ? 1 : c.lv;
export function side(plan, guard) { const lv = {}; for (const k in UNITS) lv[k] = lvOf(k); return cleanSide({ name: S.name || 'القائد', tag: S.clw ? '' : S.clan, av: S.av, deck: plan.deck, lv, heroes: plan.heroes.map(h => ({ ...h, lv: lvOf(h.id) })), shells: plan.shells, doctrine: plan.doctrine, plan: plan.cells.map(c => ({ id: c.id, c: c.c, r: c.r, lv: lvC(c) })), guard, auto: S.auto, fort: S.fort }); }
// قوة اللاعب مقاسة بأقرب مرحلة حملة، لاختيار خصوم متقاربين
export const myRank = () => rankOf(linePower(S.plans[S.cur].cells.map(c => ({ id: c.id, lv: lvC(c) }))));
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export function code() { const d = side(S.def, true); return b64(JSON.stringify([3, d.name, d.deck, d.deck.map(k => d.lv[k]), d.heroes.map(h => [h.id, h.lv, h.post, h.mode]), d.shells.map(q => [q.k, q.site]), d.doctrine, d.plan.map(c => [c.id, c.c, c.r, c.lv]), d.fort])); }
export function decode(t) { try { t = String(t).trim(); const m = t.match(/#d=([\w-]+)/); if (m) t = m[1]; if (t.length > 6000) return null; const a = JSON.parse(un(t)); if (!Array.isArray(a) || a[0] !== 3) return null; const lv = {}; a[2].forEach((k, i) => lv[k] = a[3][i]); const s = cleanSide({ name: a[1], deck: a[2], lv, heroes: a[4].map(h => ({ id: h[0], lv: h[1], post: h[2], mode: h[3] })), shells: a[5].map(q => ({ k: q[0], site: q[1] })), doctrine: a[6], plan: a[7].map(c => ({ id: c[0], c: c[1], r: c[2], lv: c[3] })), guard: true, fort: a[8] }); s.ai = .7; s.gain = 1; return s; } catch { return null; } }
export const exportAll = () => b64(JSON.stringify(S)); export function importAll(t) { try { const o = JSON.parse(un(String(t).trim())); if (![1, 2].includes(o.v) || !Array.isArray(o.plans) || o.plans.length < 3 || o.plans.length > PLANMAX || typeof o.g !== 'number') return false; put(JSON.stringify(o)); return true; } catch { return false; } }

// ---- الهدايا والتعديل من الإدارة. كل جزء له رقم ويُطبّق مرة واحدة فقط ----
const int = v => Math.round(+v || 0);
export function gifts(list) { // u فرقة أو بطل، w بطاقة حرب، s قذيفة، c بطاقات من المندوس، f خانة تشكيلة
  const out = []; for (const q of list || []) { const [t, k] = String(q.c).split(':'), n = Math.max(1, Math.min(50, int(q.n))), L = int(q.L); if (t === 'c') out.push(...chest(n, +k ? 1 : 0)); else if (t === 'f') { let a = 0; for (let i = 0; i < n; i++) if (addPlan('', 'best') > 0) a++; if (a) out.push({ slot: a }); if (n > a) { S.p += (n - a) * 50; out.push({ pearl: (n - a) * 50 }); } } else if (t === 's' && SHELLS[k]) { if (has(k)) { S.g += 200; out.push({ gold: 200 }); } else { S.shells.push(k); out.push({ k, q: 1, nw: 1 }); } } else if (UNITS[k] || HEROES[k]) { const nw = !has(k); give(k, n, t === 'w' && !!UNITS[k], L); out.push({ k, q: n, w: t === 'w', L: L >= 1 && L <= 10 ? L : recruit(S.stage), nw }); } }
  fix(); save(); return out;
}
export const seen = id => id === S.ack || (S.acks || []).includes(id), mark = id => { S.acks = [...(S.acks || [S.ack, S.gft].filter(Boolean)), id].slice(-60); S.ack = id; };
export function applyEdit(doc, tk) {
  const L = !doc ? [] : (doc.q || [doc]).filter(e => e && e.id && !seen(e.id)); if (!L.length) return null; const r = { g: 0, p: 0, tk: 0, msg: [], loot: [], stage: 0 };
  for (const e of L) {
    if (e.load) { mark(e.id); try { const o = JSON.parse(e.load); if (o.v === 2 && o.T && o.plans) { put(JSON.stringify({ ...o, ack: S.ack, acks: S.acks, adm: S.adm })); return { reload: 1 }; } } catch {} continue; }
    if (e.name) S.name = String(e.name).replace(/[<>&"'`]/g, '').slice(0, 14); const g = int(e.g), p = int(e.p), t = int(e.tk); S.g = Math.max(0, S.g + g); S.p = Math.max(0, S.p + p); if (t) tk(t); r.g += g; r.p += p; r.tk += t; if (e.tr != null) S.tr = Math.max(0, int(e.tr)); if (e.live != null) S.live = Math.max(0, int(e.live));
    r.loot.push(...gifts(e.give)); if (e.stage) { S.stage = Math.max(1, Math.min(31, int(e.stage))); for (let i = 1; i < S.stage; i++) for (const c of UNLOCK[i] || []) if (!has(c.slice(2))) unlock(c); r.stage = S.stage; } if (e.msg) r.msg.push(String(e.msg)); mark(e.id);
  } fix(); save(); return r;
}
export function takeGift(f, tk) { if (!f || !f.id || seen(f.id) || S.gft === f.id || !(Date.now() < f.to)) return null; mark(f.id); const g = Math.max(0, int(f.g)), p = Math.max(0, int(f.p)), t = Math.max(0, int(f.tk)); S.g += g; S.p += p; if (t) tk(t); return { g, p, tk: t, msg: f.t ? [String(f.t)] : [], loot: gifts(f.give) }; }

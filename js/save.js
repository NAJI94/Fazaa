// حفظ التقدّم على الجهاز، والبطاقات والصناديق والمهام، ورمز التحدّي
import { UNITS, HEROES, BUILDS, SHELLS, PRESETDECK, TASKS, STREAK, UNLOCK, CHESTS, RARE, MAXLV, cum, lvOfCards, slotsAt } from './data.js'; import { bestLine, rng } from './gen.js'; import { cleanSide, linePower } from './sim.js';
const KEY = 'fazaa1'; export let S;
export const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const slots = () => slotsAt(S.stage);
const START = { spear: 4, sword: 3, archer: 4, shield: 2, horse: 2, saluqi: 3 };
const mkPlan = (name, doctrine, cards, sl, ex) => ({ name, doctrine, deck: [...PRESETDECK], heroes: [{ id: 'malik', post: 1 }, { id: 'zarqa', post: 3 }], shells: [{ k: 'rock', site: 1 }], cells: bestLine(cards, sl, doctrine, ex) });
const fresh = () => ({ v: 2, name: '', g: 400, p: 40, T: { ...START }, lv: {}, H: { malik: 1, zarqa: 1 }, hlv: {}, shells: ['rock'], fort: 1, plans: [mkPlan('القلب', 'qalb', START, 13), mkPlan('الكمّاشة', 'kamasha', START, 13), mkPlan('الكرّ', 'karr', START, 13)], def: mkPlan('الدفاع', 'sadd', START, 13, ['btower', 'bwall']), cur: 0, stage: 1, stars: {}, tr: 0, day: 0, tasks: [], all: 0, streak: 0, got: 0, raids: [], raidAt: 0, freeAt: 0, seed: (Math.random() * 1e9) | 0, beat: [], music: true, sfx: true, auto: false, liveW: 0, liveL: 0 });
function migrate(o) { // من النسخة الأولى: المستويات والبطاقات القديمة تتحول إلى بطاقات
  const n = fresh(); for (const k of ['name', 'g', 'p', 'fort', 'stage', 'stars', 'tr', 'day', 'streak', 'got', 'seed', 'music', 'sfx', 'liveW', 'liveL']) if (o[k] != null) n[k] = o[k];
  for (const k of o.own || []) if (UNITS[k]) { const L = (o.lv || {})[k] || 1; n.T[k] = Math.max(n.T[k] || 0, cum(Math.min(10, L)) + Math.floor(((o.sh || {})[k] || 0) / 3) + 1); n.lv[k] = Math.min(10, L); }
  for (const k in o.heroes || {}) if (HEROES[k]) { const L = o.heroes[k].lv || 1; n.H[k] = cum(Math.min(10, L)) + Math.floor((o.heroes[k].sh || 0) / 3); n.hlv[k] = Math.min(10, L); }
  S = n; for (let i = 1; i < n.stage; i++) for (const c of UNLOCK[i] || []) unlock(c); [...n.plans, n.def].forEach(p => { p.cells = bestLine(n.T, slotsAt(n.stage), p.doctrine, p === n.def ? ['btower', 'bwall'] : []); }); n.tasks = []; n.day = 0; return n;
}
export function load() {
  S = fresh(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 2) Object.assign(S, o); else if (o && o.v === 1) S = migrate(o); } catch {}
  if (S.day !== today() || S.tasks.length < 4) { const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() * 10000 + (y.getMonth() + 1) * 100 + y.getDate(); if (S.day !== yd && S.day) S.streak = 0; S.day = today(); S.got = 0; S.all = 0; S.beat = []; const r = rng(today() ^ S.seed), pool = [...TASKS], out = []; while (out.length < 4) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; if (!out.some(q => TASKS[q.i].k === t.k)) out.push({ i: TASKS.indexOf(t), c: 0, d: 0 }); } S.tasks = out; } save();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
export function track(k, n = 1) { if (!n) return; for (const t of S.tasks) if (TASKS[t.i].k === k) t.c = Math.min(TASKS[t.i].n, t.c + n); save(); }
export const claimable = () => S.tasks.filter(t => !t.d && t.c >= TASKS[t.i].n).length + (S.got ? 0 : 1) + (!S.all && S.tasks.every(t => t.d) ? 1 : 0);
export const streakPrize = () => STREAK[S.streak % 7]; export const freeLeft = () => Math.max(0, S.freeAt + CHESTS.free.every - Date.now());
export const isH = k => !!HEROES[k]; export const has = k => isH(k) ? S.H[k] > 0 : SHELLS[k] ? S.shells.includes(k) : S.T[k] > 0; export const cards = k => (isH(k) ? S.H[k] : S.T[k]) || 0; export const lvOf = k => (isH(k) ? S.hlv[k] : S.lv[k]) || 1;
// بطاقات زائدة عن مستواك الحالي، وكم يلزم للمستوى التالي
export const spare = k => cards(k) - cum(lvOf(k)); export const canUp = k => has(k) && lvOf(k) < MAXLV && spare(k) >= lvOf(k); export const ups = () => [...Object.keys(S.T), ...Object.keys(S.H)].filter(canUp).length;
export function levelUp(k) { if (!canUp(k)) return false; (isH(k) ? S.hlv : S.lv)[k] = lvOf(k) + 1; track('up'); save(); return true; }
export function give(k, n) { const o = isH(k) ? S.H : S.T; o[k] = (o[k] || 0) + n; }
export function unlock(c) { const [t, k] = c.split(':'); if (has(k)) { if (t !== 's') give(k, 2); return null; } if (t === 's') S.shells.push(k); else give(k, t === 'u' ? 2 : 1); return k; }
// الصندوق: n بطاقة. فيه وحدات تملكها، وفرصة لبطل تملكه، وفرصة أقل لشيء جديد من مراحل قريبة
export function chest(n, rare = 0) {
  const o = {}, near = []; for (let i = S.stage; i < S.stage + 7; i++) for (const c of UNLOCK[i] || []) if (c[0] !== 's' && !has(c.slice(2))) near.push(c.slice(2)); const us = Object.keys(S.T), hs = Object.keys(S.H).filter(k => cards(k) < 46), add = (k, q) => { o[k] = (o[k] || 0) + q; };
  for (let i = 0; i < n; i++) { const r = Math.random(); if (near.length && r < .012 + rare * .03) add(near.splice(Math.floor(Math.random() * Math.min(3, near.length)), 1)[0], 1); else if (hs.length && r < .16 + rare * .12) add(hs[Math.floor(Math.random() * hs.length)], 1); else { let k, z = 0; do k = us[Math.floor(Math.random() * us.length)]; while (z++ < 9 && Math.random() < [0, 0, .3, .55][RARE(k)] * (rare ? .3 : 1)); add(k, 1); } }
  const out = Object.entries(o).map(([k, q]) => ({ k, q, nw: !has(k) })); out.forEach(c => give(c.k, c.q)); save(); return out.sort((a, b) => b.nw - a.nw || isH(b.k) - isH(a.k));
}
export const unitsUsed = (p, k) => p.cells.reduce((a, c) => a + (c.id === k ? c.n : 0), 0); export const left = (p, k) => (S.T[k] || 0) - unitsUsed(p, k);
export function side(plan, guard) { const lv = {}; for (const k in UNITS) lv[k] = lvOf(k); return cleanSide({ name: S.name || 'القائد', deck: plan.deck, lv, heroes: plan.heroes.map(h => ({ ...h, lv: lvOf(h.id) })), shells: plan.shells, doctrine: plan.doctrine, plan: plan.cells.map(c => ({ id: c.id, c: c.c, r: c.r, lv: lvOfCards(c.n) })), guard, auto: S.auto, fort: S.fort }); }
// قوة اللاعب مقاسة بأقرب مرحلة حملة، لاختيار خصوم متقاربين
export const myRank = () => { const p = linePower(S.plans[S.cur].cells.map(c => ({ id: c.id, lv: lvOfCards(c.n) }))); return Math.max(1, Math.min(32, (S.stage * 2 + Math.max(0, p - 3000) / 1300) / 3)); };
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export function code() { const d = side(S.def, true); return b64(JSON.stringify([2, d.name, d.deck, d.deck.map(k => d.lv[k]), d.heroes.map(h => [h.id, h.lv, h.post]), d.shells.map(q => [q.k, q.site]), d.doctrine, d.plan.map(c => [c.id, c.c, c.r, c.lv]), d.fort])); }
export function decode(t) { try { t = String(t).trim(); const m = t.match(/#d=([\w-]+)/); if (m) t = m[1]; if (t.length > 6000) return null; const a = JSON.parse(un(t)); if (!Array.isArray(a) || a[0] !== 2) return null; const lv = {}; a[2].forEach((k, i) => lv[k] = a[3][i]); const s = cleanSide({ name: a[1], deck: a[2], lv, heroes: a[4].map(h => ({ id: h[0], lv: h[1], post: h[2] })), shells: a[5].map(q => ({ k: q[0], site: q[1] })), doctrine: a[6], plan: a[7].map(c => ({ id: c[0], c: c[1], r: c[2], lv: c[3] })), guard: true, fort: a[8] }); s.ai = .7; s.gain = 1; return s; } catch { return null; } }
export const exportAll = () => b64(JSON.stringify(S)); export function importAll(t) { try { const o = JSON.parse(un(String(t).trim())); if (![1, 2].includes(o.v) || !Array.isArray(o.plans) || o.plans.length !== 3 || typeof o.g !== 'number') return false; localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } }

// توليد خصوم الكمبيوتر وجيوش الحملة من رقم ثابت، وترتيب خط الجيش تلقائيًا
import { UNITS, HEROES, DOCTRINES, REGIONS, SHELLS, BOTS, DECK, COLS, ROWS, POSTS, cum, lvOfCards, SQCAP, GOALS, RARE, slotsAt } from './data.js';
export function rng(seed) { let a = seed | 0; return () => { let t = a = (a + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const pickN = (a, n, r) => { a = [...a]; const o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o; };
const SHAPE = { qalb: (c, r) => Math.abs(c - 3) * .9 + r * .8 + (r === 0 && c % 2 ? .3 : 0), kamasha: (c, r) => -Math.abs(c - 3) * 1.1 + r * .8, hilal: (c, r) => Math.abs(r - (2.4 - Math.abs(c - 3) * .8)) * 1.4 + r * .15, karr: (c, r) => (c + r) % 2 * 3 + r * .7, sadd: (c, r) => r * 2.2 + Math.abs(c - 3) * .15 };
export function cellsFor(doc, n) { const l = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) l.push({ c, r, v: SHAPE[doc](c, r) }); return l.sort((a, b) => a.v - b.v || a.r - b.r || a.c - b.c).slice(0, n).sort((a, b) => a.r - b.r || Math.abs(a.c - 3) - Math.abs(b.c - 3)); }
const depth = k => { const u = UNITS[k]; return !u ? 1.5 : u.heal || u.min ? 4 : u.rg > 3 ? 3 : u.hp > 1500 ? 0 : u.sneak || u.sp > 2 ? 1 : 1.2; };
export function layout(list, doc) { const cs = cellsFor(doc, Math.min(35, list.length)); return [...list].sort((a, b) => depth(a.id) - depth(b.id) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0, cs.length).map((u, i) => ({ ...u, c: cs[i].c, r: cs[i].r })); }
// أقوى خط من بطاقاتك: كل بطاقة فرقة، ثم تُدمج المتشابهات حتى يكفيها عدد الفرق المسموح
export function bestLine(cards, slots, doc, extra = []) {
  slots -= extra.length; let G = []; for (const k in cards) if (UNITS[k] && cards[k] > 0) G.push({ id: k, n: cards[k], q: 1 }); const tot = () => G.reduce((a, g) => a + g.q, 0);
  // q عدد الفرق من كل نوع. نبدأ بفرقة لكل نوع ثم نقسم الأكثر بطاقات
  G.sort((a, b) => UNITS[b.id].cost * b.n - UNITS[a.id].cost * a.n || (a.id < b.id ? -1 : 1)); G = G.slice(0, slots);
  for (;;) { if (tot() >= slots) break; let b = null, bv = 0; for (const g of G) if (g.n / g.q >= 2) { const v = UNITS[g.id].cost * g.n / g.q; if (v > bv) { bv = v; b = g; } } if (!b) break; b.q++; }
  const L = []; for (const g of G) { let left = g.n; for (let i = 0; i < g.q; i++) { const n = Math.min(SQCAP, Math.ceil(left / (g.q - i))); left -= n; if (n > 0) L.push({ id: g.id, n }); } }
  return layout([...extra.map(id => ({ id, n: 1 })), ...L], doc);
}
function foeLine(pool, slots, lv, doc, r, builds = []) { const L = builds.map(id => ({ id, lv: 1 })); while (L.length < slots) { const k = pool[Math.floor(r() * pool.length)]; if (UNITS[k].cost >= 5 && r() < .62) continue; L.push({ id: k, lv: Math.max(1, Math.min(10, Math.floor(lv + r() * 1.2 - .3))) }); } return layout(L, doc); }
const shellsN = (n, r) => pickN(Object.keys(SHELLS), n, r).map((k, i) => ({ k, site: [1, 2, 0][i] }));
const twoHeroes = (ids, lv, r) => { const p = pickN([0, 1, 2, 3, 4], 2, r); return ids.map((id, i) => ({ id, lv, post: p[i], mode: i ? 'd' : 'a' })); };

// مستوى خط الخصم حسب المرحلة: يصعد أسرع في البداية ثم يهدأ
const llvAt = n => 1 + Math.min(n, 18) * .175 + Math.max(0, n - 18) * .06;
const PLAN = [['siege', 'siege', 'well', 'few', 'air', 'kill'], ['siege', 'survive', 'nodep', 'fast', 'well', 'kill'], ['few', 'air', 'survive', 'siege', 'nodep', 'kill'], ['fast', 'well', 'siege', 'survive', 'few', 'kill'], ['air', 'nodep', 'well', 'fast', 'survive', 'kill']];
export const rankOf = p => { let b = 1; for (let s = 1; s <= 32; s++) { const m = Math.pow(1.16, llvAt(s) - 1); if (Math.min(35, 8 + s * .95) * 350 * m * m <= p) b = s; } return b; };
export function stage(n) { // n يبدأ من 1
  const R = REGIONS[Math.floor((n - 1) / 6)], i = (n - 1) % 6, r = rng(n * 7919 + 13), boss = i === 5, llv = llvAt(n), lv = Math.min(9, 1 + Math.floor(n * .22)); const deck = pickN(R.pool, DECK, r); while (deck.length < DECK) deck.push(['spear', 'sword', 'archer', 'shield', 'saluqi', 'horse'].find(k => !deck.includes(k)));
  const doc = Object.keys(DOCTRINES)[Math.floor(r() * 5)], slots = Math.min(35, 8 + Math.round(n * 1.15)), lvs = {}; for (const k in UNITS) lvs[k] = lv * 2 - 1;
  const goal = PLAN[Math.floor((n - 1) / 6)][i], GS = { siege: 1.05, kill: .85, survive: 1.12, well: 1.1, nodep: n > 18 ? .72 : .95, few: n > 20 ? .3 : .6, air: .95, fast: n > 18 ? .7 : .95 }[goal], pool = goal === 'air' ? (n > 12 ? ['falcons', 'rukh', 'seadrake', 'falcons', 'archer'] : ['falcons', 'falcons', 'archer', 'falcons', 'spear']) : R.pool;
  let plan = foeLine(pool, Math.max(6, Math.round(slots * GS)), llv, doc, r, n > 4 && !boss && goal !== 'survive' ? pickN(['btower', 'bwall', 'bcannon', 'bsand'], n > 14 ? 3 : 1, r) : []);
  if (boss) { plan = plan.filter(p => !(p.c === 3 && p.r === 1)); plan.push({ id: R.boss, c: 3, r: 1, lv: Math.max(1, Math.round(llv - (n === 12 || n === 30 ? 1 : 0))), boss: 1 }); }
  const names = [['قافلة ضائعة', 'مضارب الرمال', 'عطش الصحراء', 'بئر الذئاب', 'قلعة الكثبان'], ['مرسى الصيادين', 'سوق صحار', 'حصن الموج', 'خور الجن', 'أسوار مسقط'], ['وادي بني عوف', 'مدرّجات الورد', 'برج الغيم', 'عقبة الحجر', 'قلعة بهلا'], ['باب تدمر', 'شارع الأعمدة', 'قوافل الحرير', 'معسكر الرماة', 'عرش الملكة'], ['مدخل الوادي', 'سوق الجن', 'بحيرة السواد', 'مدينة النحاس', 'بوابة القمقم']];
  return { n, region: R, boss, goal, g: GOALS[goal], name: boss ? R.bossName : names[REGIONS.indexOf(R)][i], weather: n < 3 ? 'clear' : ['clear', 'clear', 'storm', 'rain', 'noon'][Math.floor(r() * 5)], theme: R.theme, reward: { g: 120 + n * 25 + (boss ? 300 : 0), p: boss ? 15 : 2, c: 5 + Math.floor(n / 5) + (boss ? 5 : 0) }, side: { name: boss ? R.bossName : R.name, deck, lv: lvs, heroes: n > 2 ? twoHeroes(n > 6 ? R.hero : R.hero.slice(0, 1), lv, r) : [], shells: shellsN(n > 18 ? 3 : n > 9 ? 2 : n > 4 ? 1 : 0, r), doctrine: doc, plan, guard: goal !== 'survive', fort: lv, ai: Math.min(.95, .05 + n * .03), gain: Math.min(1, .5 + n * .016) } };
}
// خصم بقوة قريبة من قوتك. st: مرحلة الحملة المكافئة
export function bot(seed, st) {
  const r = rng(seed); st = Math.max(1, Math.min(32, st)); const all = Object.keys(UNITS).filter(k => RARE(k) < 2 || st > (RARE(k) > 2 ? 12 : 5)), pool = pickN(all, 9, r), deck = pool.slice(0, DECK), doc = Object.keys(DOCTRINES)[Math.floor(r() * 5)], lv = Math.max(1, Math.min(10, Math.round(1 + st * .24))), lvs = {}; for (const k in UNITS) lvs[k] = lv * 2 - 1;
  return { name: BOTS[Math.floor(r() * BOTS.length)], deck, lv: lvs, heroes: twoHeroes(pickN(Object.keys(HEROES).slice(0, 6 + Math.floor(st / 2.2)), 2, r), lv, r), shells: shellsN(st > 15 ? 3 : st > 5 ? 2 : 1, r), doctrine: doc, guard: true, fort: lv, ai: Math.min(1, .2 + st * .026), gain: .75 + st * .009, plan: foeLine(pool, Math.min(35, Math.round(8 + st * .95)), llvAt(st), doc, r, pickN(['btower', 'bcannon', 'bwall', 'bwall', 'bsand'], 2, r)) };
}
// إعداد معركة المرحلة حسب هدفها
export function stageCfg(st, side, seed) { const g = st.g, me = { ...side }; if (st.goal === 'nodep') me.nodep = 1; if (st.goal === 'few') me.plan = [...me.plan].sort((a, b) => UNITS[b.id].cost * Math.pow(1.35, b.lv) - UNITS[a.id].cost * Math.pow(1.35, a.lv)).slice(0, g.n); return { seed, sides: [me, st.side], siege: 1, weather: st.weather, goal: st.goal, gn: g.n || 0, time: g.time || 180 }; }
export function raider(seed, st) { const b = bot(seed, st); b.guard = false; b.plan = b.plan.filter(p => UNITS[p.id]); return b; }
export { cum, lvOfCards, slotsAt };

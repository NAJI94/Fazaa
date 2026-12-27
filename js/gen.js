// توليد خصوم الكمبيوتر وجيوش الحملة من رقم ثابت، فيظهر نفس الخصم لنفس الرقم دائمًا.
import { UNITS, BUILDS, HEROES, DOCTRINES, REGIONS, BOTS, CAP_ATT, CAP_DEF, DECK } from './data.js';

export function rng(seed) { let a = seed | 0; return () => { let t = a = (a + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pickN = (a, n, r) => { a = [...a]; const o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o; };

// يرتب الوحدات على خلايا التشكيلة: الدروع أمام والرماة خلف
export function arrange(units, doctrine, cap, r = Math.random, builds = []) {
  const d = DOCTRINES[doctrine], cells = d.cells.map(c => ({ c: c[0], r: c[1] })), out = []; let used = 0;
  const front = u => UNITS[u].rg > 3 || UNITS[u].heal ? 1 : 0;
  const list = []; let guard = 0;
  for (const b of builds) if (used + BUILDS[b].cost <= cap) { used += BUILDS[b].cost; list.push({ id: b, b: 1 }); }
  while (guard++ < 40 && list.length < cells.length) { const ok = units.filter(u => UNITS[u].cost + used <= cap); if (!ok.length) break; const u = ok[Math.floor(r() * ok.length)]; used += UNITS[u].cost; list.push({ id: u }); }
  const free = cells.slice(0, Math.max(list.length, 6));
  list.sort((a, b) => (a.b ? .5 : front(a.id)) - (b.b ? .5 : front(b.id))); free.sort((a, b) => a.r - b.r);
  list.forEach((u, i) => { if (free[i]) out.push({ id: u.id, c: free[i].c, r: free[i].r, rank: 1 }); });
  return out;
}

export function stage(n) { // n يبدأ من 1
  const R = REGIONS[Math.floor((n - 1) / 6)], i = (n - 1) % 6, r = rng(n * 7919 + 13), lv = Math.min(10, 1 + Math.floor(n * .27)), boss = i === 5;
  const deck = pickN(R.pool, DECK, r); while (deck.length < DECK) deck.push(['spear', 'sword', 'archer', 'shield', 'saluqi', 'horse'].find(k => !deck.includes(k)));
  const doc = Object.keys(DOCTRINES)[Math.floor(r() * 5)], cap = Math.min(22, 7 + n * .6);
  const lvs = {}; for (const k in UNITS) lvs[k] = lv;
  let plan = arrange(deck.filter(k => UNITS[k].cost < 6), doc, boss ? cap * .55 : cap, r, n > 4 && !boss ? pickN(['btower', 'bwall', 'bcannon', 'bsand'], n > 14 ? 2 : 1, r) : []);
  if (boss) { plan = plan.filter(p => !(p.c === 3 && p.r === 1)); plan.push({ id: R.boss, c: 3, r: 1, rank: n > 20 ? 5 : 4, lvAdd: n === 12 ? -2 : 0 }); }
  const names = [['قافلة ضائعة', 'مضارب الرمال', 'عطش الصحراء', 'بئر الذئاب', 'قلعة الكثبان'], ['مرسى الصيادين', 'سوق صحار', 'حصن الموج', 'خور الجن', 'أسوار مسقط'], ['وادي بني عوف', 'مدرّجات الورد', 'برج الغيم', 'عقبة الحجر', 'قلعة بهلا'], ['باب تدمر', 'شارع الأعمدة', 'قوافل الحرير', 'معسكر الرماة', 'عرش الملكة'], ['مدخل الوادي', 'سوق الجن', 'بحيرة السواد', 'مدينة النحاس', 'بوابة القمقم']];
  return { n, region: R, boss, name: boss ? R.bossName : names[REGIONS.indexOf(R)][i], weather: n < 3 ? 'clear' : ['clear', 'clear', 'storm', 'rain', 'noon'][Math.floor(r() * 5)], theme: R.theme, reward: { g: 120 + n * 30 + (boss ? 300 : 0), p: boss ? 15 : 2 }, side: { name: boss ? R.bossName : R.name, deck, lv: lvs, hero: n > 2 ? { id: R.hero, lv } : null, doctrine: doc, plan, guard: true, fort: lv, ai: Math.min(.95, .05 + n * .03), gain: Math.min(1, .5 + n * .016) } };
}

export function bot(seed, power) { // power: 0..1
  const r = rng(seed), all = Object.keys(UNITS), deck = pickN(all.slice(0, 7 + Math.floor(power * 11)), DECK, r), doc = Object.keys(DOCTRINES)[Math.floor(r() * 5)], lv = Math.max(1, Math.round(1 + power * 8 + r() * 1.4 - .7)), lvs = {};
  for (const k in UNITS) lvs[k] = lv; const hs = Object.keys(HEROES);
  return { name: BOTS[Math.floor(r() * BOTS.length)], deck, lv: lvs, hero: { id: hs[Math.floor(r() * Math.min(12, 3 + power * 12))], lv }, doctrine: doc, guard: true, fort: lv, ai: Math.min(1, .15 + power * .85), gain: .75 + power * .3, plan: arrange(deck, doc, CAP_DEF, r, pickN(['btower', 'bcannon', 'bwall', 'bwall', 'bsand'], 2, r)) };
}
export function raider(seed, power) { const b = bot(seed, power), r = rng(seed + 5); b.guard = false; b.plan = arrange(b.deck, b.doctrine, CAP_ATT, r); return b; }

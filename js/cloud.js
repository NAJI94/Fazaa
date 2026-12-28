// طبقة اللاعبين الحقيقيين: ملف اللاعب، التصنيفات، الخصوم، سجل الهجوم، والعشائر.
// نفس الدوال تعمل على Firestore في الموقع، وعلى قاعدة بيانات Claude في نسخة التجربة.
import { FIREBASE } from './config.js'; import { dayId, weekId, weekDay } from './data.js';
export const net = { on: false, state: 'off', uid: '', cfg: {}, edit: null }; let D = null; const subs = []; export const onNet = f => subs.push(f); const tell = () => subs.forEach(f => f());
const T = (p, ms = 12000) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('timeout')), ms))]);

async function drvClaude() { const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return null; const uid = String(await user.id()); if (!uid) return null; return { uid, get: async p => { const s = await db.doc(p).get(); return s.exists ? { ...s.data() } : null; }, set: (p, d) => db.doc(p).set(d), del: p => db.doc(p).delete(), list: async (c, o = {}) => { let q = db.collection(c); if (o.ge) q = q.where(o.ge[0], '>=', o.ge[1]); if (o.by) q = q.orderBy(o.by, o.asc ? 'asc' : 'desc'); if (o.n) q = q.limit(o.n); const s = await q.get(); return s.docs.map(d => ({ id: d.id, ...d.data() })); } }; }
const fapi = (F, db, uid) => ({ uid, get: async p => { const s = await F.getDoc(F.doc(db, p)); return s.exists() ? s.data() : null; }, set: (p, d) => F.setDoc(F.doc(db, p), d), del: p => F.deleteDoc(F.doc(db, p)), list: async (c, o = {}) => { const q = []; if (o.ge) q.push(F.where(o.ge[0], '>=', o.ge[1])); if (o.by) q.push(F.orderBy(o.by, o.asc ? 'asc' : 'desc')); if (o.n) q.push(F.limit(o.n)); const s = await F.getDocs(F.query(F.collection(db, c), ...q)); return s.docs.map(d => ({ id: d.id, ...d.data() })); } });
const fauth = (F, app) => F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] });
async function drvFire() { const F = await import('../vendor/firebase.js'), app = F.initializeApp(FIREBASE), au = fauth(F, app); await au.authStateReady(); if (!au.currentUser) await F.signInAnonymously(au); return fapi(F, F.getFirestore(app), au.currentUser.uid); }
export async function connect() {
  const has = window.claude && typeof window.claude.use === 'function'; if (!has && !FIREBASE.apiKey && !window.FAZAA_DB) { net.state = 'off'; return tell(); }
  net.state = 'wait'; tell(); try { D = window.FAZAA_DB ? window.FAZAA_DB : has ? await T(drvClaude(), 65000) : await T(drvFire(), 20000); if (!D) throw new Error('none'); net.uid = D.uid; await pull(true); } catch (e) { net.on = false; net.state = 'err'; net.err = String(e.code || e.message); } tell();
}
// ما ترسله الإدارة: الإعدادات العامة، وإيقاف الحساب، وتعديل خاص باللاعب
export async function pull(first) { if (!D) return; const q = p => T(D.get(p)).catch(() => undefined), [c, b, e] = await Promise.all([q('cfg/main'), q('bans/' + D.uid), q('edits/' + D.uid)]); if (c !== undefined) net.cfg = c || {}; if (e !== undefined) net.edit = e; const was = net.state; net.state = b ? 'ban' : net.cfg.lock ? 'lock' : b === undefined && !first ? was : 'on'; net.on = net.state === 'on'; if (!first && was !== net.state) tell(); }
export const gold = () => (net.cfg.goldTo || 0) >= dayId() ? 2 : 1, gday = () => net.cfg.gday === dayId() && net.cfg.giant >= 0 && net.cfg.giant < 7 ? net.cfg.giant : weekDay(dayId());
// حساب المدير منفصل عن حساب اللاعب، فالدخول إليه لا يغيّر تقدّمك
let AD = null, AU = null, AF = null; export const admFree = () => !!(window.FAZAA_DB || (window.claude && typeof window.claude.use === 'function'));
export async function admIn(mail, pass) { if (admFree()) { if (!D) throw new Error('timeout'); AD = D; return D.uid; } if (!AU) { AF = await import('../vendor/firebase.js'); const app = AF.initializeApp(FIREBASE, 'adm'); AU = fauth(AF, app); await AU.authStateReady(); } if (mail) await T(AF.signInWithEmailAndPassword(AU, mail, pass), 20000); if (!AU.currentUser) throw new Error('none'); AD = fapi(AF, AF.getFirestore(AU.app), AU.currentUser.uid); return AD.uid; }
export const admOut = () => { AD = null; if (AU) AF.signOut(AU).catch(() => {}); };
export const adm = { get: p => T(AD.get(p)), set: (p, d) => T(AD.set(p, d)), del: p => T(AD.del(p)), list: (c, o) => T(AD.list(c, o)) };
export const pushSave = t => net.on && t.length < 6e4 ? s('saves/' + net.uid, { s: t, at: Date.now() }) : Promise.resolve();
const memo = {}, keep = async (k, f) => { const m = memo[k]; if (m && Date.now() - m.t < 6e4) return m.v; const v = await f(); memo[k] = { t: Date.now(), v }; return v; };
const g = p => T(D.get(p)), s = (p, d) => T(D.set(p, d)), l = (c, o) => T(D.list(c, o));
const str = (v, n) => String(v ?? '').replace(/[<>&"'`]/g, '').slice(0, n), int = (v, m = 1e9) => Math.max(0, Math.min(m, Math.floor(+v || 0)));

// ---- اللاعب ----
export const pushMe = m => net.on ? s('players/' + net.uid, { name: str(m.name, 14), av: str(m.av, 12), tag: str(m.tag, 3), live: int(m.live), arena: int(m.arena), camp: int(m.camp, 99), rank: int(m.rank, 99), pw: int(m.pw), def: str(m.def, 5000), at: Date.now() }) : Promise.resolve();
export const board = async k => (await keep(k, () => l('players', { by: k, n: 50 }))).filter(p => p[k] > 0);
// خصوم من مستوى قريب، وعند كل تحديث تتغير القائمة
export async function rivals(rank, n = 6, not = []) { const at = Math.max(0, Math.floor(rank) - 3 - Math.floor(Math.random() * 3)); let a = await l('players', { ge: ['rank', at], by: 'rank', asc: true, n: 40 }); a = a.filter(p => p.id !== net.uid && p.def); const f = a.filter(p => !not.includes(p.id)); if (f.length >= n) a = f; return a.map(p => ({ p, r: Math.abs(p.rank - rank) + Math.random() * 6 })).sort((x, y) => x.r - y.r).slice(0, n).map(x => x.p); }
export const logRaid = (to, d) => net.on ? s(`raids/${to}/in/${net.uid}-${Date.now().toString(36)}`, { from: net.uid, name: str(d.name, 14), tag: str(d.tag, 3), av: str(d.av, 12), win: !!d.win, forts: int(d.forts, 3), at: Date.now() }) : 0;
export const myRaids = () => net.on ? l(`raids/${net.uid}/in`, { by: 'at', n: 20 }) : Promise.resolve([]);

// ---- عملاق اليوم ----
export async function pushGiant(day, m, score) { if (!net.on) return; const p = `giant/${day}/s/${net.uid}`, o = await g(p); delete memo['g' + day]; if (!o || score > o.score) await s(p, { name: str(m.name, 14), av: str(m.av, 12), tag: str(m.tag, 3), score: int(score, 2e7), at: Date.now() }); }
export const giantBoard = day => keep('g' + day, () => l(`giant/${day}/s`, { by: 'score', n: 50 }));

// ---- العشيرة ----
export const TAGRE = /^[A-Z\u0621-\u064A]{3}$/, CLANMAX = lv => 20 + lv * 2, clanLv = don => { let L = 1; while (L < 10 && don >= 1500 * L * L) L++; return L; }, nextDon = L => 1500 * L * L;
export const clan = t => g('clans/' + t); export const members = t => l(`clans/${t}/m`, { n: 60 });
const me0 = (m, role) => ({ name: str(m.name, 14), av: str(m.av, 12), role, pts: 0, wk: weekId(), don: 0, req: null, joined: Date.now(), at: Date.now() });
export async function createClan(m, c) { if (await clan(c.tag)) throw new Error('taken'); await s('clans/' + c.tag, { name: str(c.name, 18), tag: c.tag, em: c.em, desc: str(c.desc, 90), open: !!c.open, min: int(c.min), leader: net.uid, n: 1, don: 0, at: Date.now() }); await s(`clans/${c.tag}/m/${net.uid}`, me0(m, 'leader')); }
export const saveClan = (t, c) => s('clans/' + t, c);
export async function joinClan(m, t) { const c = await clan(t); if (!c) throw new Error('gone'); const L = await members(t), n = L.filter(x => x.role !== 'wait').length; if (n >= CLANMAX(clanLv(c.don))) throw new Error('full'); if ((m.arena || 0) < c.min) throw new Error('min'); const role = c.open ? 'member' : 'wait'; await s(`clans/${t}/m/${net.uid}`, me0(m, role)); if (role === 'member') await s('clans/' + t, { ...c, n: n + 1 }).catch(() => {}); return role; }
export async function leaveClan(t) { const c = await clan(t), L = c ? await members(t) : [], r = L.filter(x => x.id !== net.uid && x.role !== 'wait'); if (c && c.leader === net.uid) { if (r.length) { const h = r.sort((a, b) => (b.role === 'vice') - (a.role === 'vice') || a.joined - b.joined)[0]; await setRole(t, h, 'leader'); await s('clans/' + t, { ...c, leader: h.id, n: r.length }); } else { await T(D.del(`clans/${t}/m/${net.uid}`)); await T(D.del('clans/' + t)); return; } } if (c && c.leader !== net.uid) await s('clans/' + t, { ...c, n: Math.max(1, r.length) }).catch(() => {}); await T(D.del(`clans/${t}/m/${net.uid}`)); }
export const setRole = (t, x, role) => { const { id, ...d } = x; return s(`clans/${t}/m/${id}`, { ...d, role }); };
export async function kick(t, id) { await T(D.del(`clans/${t}/m/${id}`)); const c = await clan(t); if (c) await s('clans/' + t, { ...c, n: Math.max(1, c.n - 1) }); }
export async function accept(t, x) { await setRole(t, x, 'member'); const c = await clan(t); if (c) await s('clans/' + t, { ...c, n: c.n + 1 }); }
// نقاط الأسبوع: تتجمع من كل فوز في أي نوع قتال، وتبدأ من الصفر كل أحد
export async function addPts(t, m, pts) { if (!net.on || !t) return; const w = weekId(), p = `clans/${t}/m/${net.uid}`, x = await g(p); if (!x || x.role === 'wait') return x ? 'wait' : 'out'; await s(p, { ...x, name: str(m.name, 14), av: str(m.av, 12), pts: (x.wk === w ? x.pts : 0) + pts, wk: w, at: Date.now() }); const c = await clan(t), k = `clanweek/${w}/s/${t}`, o = await g(k); if (c) await s(k, { name: c.name, em: c.em, tag: t, n: c.n, pts: ((o && o.pts) || 0) + pts }); }
export const clanBoard = () => l(`clanweek/${weekId()}/s`, { by: 'pts', n: 50 }); export const clanList = () => l('clans', { by: 'n', n: 40 });
export async function donate(t, v) { const c = await clan(t); await s('clans/' + t, { ...c, don: (c.don || 0) + v }); const p = `clans/${t}/m/${net.uid}`, x = await g(p); await s(p, { ...x, don: (x.don || 0) + v }); }
// نداء الفزعة: عضو يطلب بطاقات جيش، وكل عضو يعطيه بطاقة
export async function askCards(t, k, war) { const p = `clans/${t}/m/${net.uid}`, x = await g(p); await s(p, { ...x, req: { k, war: !!war, got: 0, from: [], at: Date.now() } }); }
export async function giveCard(t, id) { const p = `clans/${t}/m/${id}`, x = await g(p); if (!x || !x.req || x.req.got >= 5 || x.req.from.includes(net.uid)) throw new Error('done'); await s(p, { ...x, req: { ...x.req, got: x.req.got + 1, from: [...x.req.from, net.uid] } }); return x.req; }
export async function takeCards(t) { const p = `clans/${t}/m/${net.uid}`, x = await g(p); if (!x || !x.req) return null; await s(p, { ...x, req: null }); return x.req; }
export const mine = t => g(`clans/${t}/m/${net.uid}`); export { dayId, weekId };

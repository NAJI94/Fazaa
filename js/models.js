// مجسمات اللعبة كلها مبنية هنا بالكود، بدون ملفات خارجية.
import * as T from '../vendor/three.module.min.js';

export const TEAM = [{ a: 0x12a39b, b: 0x0a5f63, c: 0xf6e3b4 }, { a: 0xc62f2b, b: 0x74141d, c: 0xf3c46a }];
const col = new T.Color(), v = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), Vs = new T.Vector3(), N3 = new T.Matrix3();

// دمج مجسمات صغيرة في مجسم واحد ملوّن
export class Mix {
  constructor(team = 0) { this.t = TEAM[team]; this.p = []; this.n = []; this.c = []; }
  add(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    if (c === 'A') c = this.t.a; else if (c === 'B') c = this.t.b; else if (c === 'C') c = this.t.c;
    Q.setFromEuler(Eu.set(rx, ry, rz)); Array.isArray(s) ? Vs.set(...s) : Vs.set(s, s, s); M.compose(v.set(x, y, z), Q, Vs); N3.getNormalMatrix(M); col.set(c);
    const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, N = q.attributes.normal, w = new T.Vector3();
    for (let i = 0; i < P.count; i++) { w.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(w.x, w.y, w.z); w.fromBufferAttribute(N, i).applyMatrix3(N3).normalize(); this.n.push(w.x, w.y, w.z); this.c.push(col.r, col.g, col.b); }
    return this;
  }
  geo(ao = 0, h = 1) {
    const g = new T.BufferGeometry(); if (ao) for (let i = 0; i < this.p.length; i += 3) { const k = 1 - ao * Math.max(0, 1 - this.p[i + 1] / h); this.c[i] *= k; this.c[i + 1] *= k; this.c[i + 2] *= k; }
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g;
  }
}
let LQ = 0; const cache = {}; const mem = (k, f) => cache[k + LQ] || (cache[k + LQ] = f()), q0 = (n, m) => LQ ? Math.max(m, Math.round(n * .5)) : n;
export const sph = (r = 1, a = 14, b = 10) => mem(`s${r},${a},${b}`, () => new T.SphereGeometry(r, q0(a, 5), q0(b, 4)));
export const dome = (r = 1) => mem('d' + r, () => new T.SphereGeometry(r, q0(16, 7), q0(7, 3), 0, 6.2832, 0, 1.5708));
export const box = (x, y, z) => mem(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
export const cyl = (a, b, h, n = 12, open = false) => mem(`c${a},${b},${h},${n},${open}`, () => new T.CylinderGeometry(a, b, h, q0(n, Math.min(n, 5)), 1, open));
export const cap = (r, h) => mem(`p${r},${h}`, () => new T.CapsuleGeometry(r, h, LQ ? 2 : 4, LQ ? 6 : 10));
export const tor = (r, t, arc = 6.2832) => mem(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, LQ ? 4 : 6, LQ ? 9 : 18, arc));
export const lathe = pts => mem('l' + pts.join(), () => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 16));

export const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .05, side: T.DoubleSide });
mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rim=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),3.0);outgoingLight+=diffuseColor.rgb*rim*0.75;\n#include <opaque_fragment>'); };

const SK = [0xc98a5a, 0xa96b40, 0x7a4a2c, 0xe0ab7d], STEEL = 0xaeb9c2, DARK = 0x3a3f49, GOLD = 0xe8ad35, WOOD = 0x7a4a26, LEATH = 0x5a3320, WHITE = 0xf3ead8, BLACK = 0x201a1e;

// ---- أسلحة: المقبض عند الأصل، والنصل باتجاه +Y ----
const WPN = {
  sword(m, x, y, z, a, big = 1, blade = STEEL) { const s = big; const o = (g, c, dy, sx) => put(m, g, c, x, y, z, a, dy * s, sx); o(cyl(.022, .022, .16, 6), LEATH, 0, s); o(box(.2, .035, .05), GOLD, .09, s); o(box(.075, .34, .022), blade, .27, s); o(box(.07, .26, .022), blade, .55, s, .1); o(cyl(0, .036, .14, 4), blade, .74, s); },
  spear(m, x, y, z, a) { put(m, cyl(.022, .026, 1.7, 6), WOOD, x, y, z, a, .3, 1); put(m, cyl(0, .06, .26, 4), STEEL, x, y, z, a, 1.26, 1); put(m, cyl(.05, .05, .05, 6), 'A', x, y, z, a, 1.1, 1); },
  staff(m, x, y, z, a, orb = 0x7fe0c8) { put(m, cyl(.026, .03, 1.3, 6), WOOD, x, y, z, a, .15, 1); put(m, sph(.09, 10, 8), orb, x, y, z, a, .86, 1); put(m, tor(.12, .02), GOLD, x, y, z, a, .86, 1); },
  mace(m, x, y, z, a) { put(m, cyl(.05, .035, .9, 7), WOOD, x, y, z, a, .3, 1); put(m, sph(.17, 8, 6), 0x6b5a4c, x, y, z, a, .8, 1); for (let i = 0; i < 6; i++) { const t = i * 1.047; put(m, cyl(0, .04, .12, 4), 0xe9dfc8, x + Math.cos(t) * .17, y, z + Math.sin(t) * .17, a, .8, 1); } },
  bow(m, x, y, z) { m.add(tor(.36, .022, 3.0), WOOD, x, y, z - .02, 0, -1.57, 1.64); m.add(cyl(.006, .006, .72, 3), WHITE, x, y, z - .0, 0, 0, 0); },
  dagger(m, x, y, z, a) { put(m, cyl(.024, .024, .12, 6), 0xe9dfc8, x, y, z, a, 0, 1); put(m, box(.05, .22, .018), STEEL, x, y, z, a, .17, 1); put(m, box(.045, .12, .018), STEEL, x, y, z, a, .32, 1, .5); },
  flask(m, x, y, z) { m.add(sph(.11, 10, 8), 0x8d4a22, x, y, z); m.add(cyl(.035, .045, .1, 7), 0x8d4a22, x, y + .13, z); m.add(cyl(0, .06, .16, 6), 0xffa62b, x, y + .24, z); },
  trident(m, x, y, z, a) { put(m, cyl(.03, .035, 1.7, 6), 0x3f7a74, x, y, z, a, .3, 1); for (const o of [-.13, 0, .13]) put(m, cyl(0, .035, .36, 5), GOLD, x + o, y, z, a, 1.3, 1); put(m, box(.32, .05, .05), GOLD, x, y, z, a, 1.12, 1); },
  sickle(m, x, y, z, a) { put(m, cyl(.022, .022, .3, 6), WOOD, x, y, z, a, .05, 1); m.add(tor(.2, .028, 3.4), STEEL, x, y + .28, z + .2, 0, 1.57, -.6); },
};
function put(m, g, c, x, y, z, a, d, s, tilt = 0) { m.add(g, c, x, y + Math.cos(a) * d, z + Math.sin(a) * d, a + tilt, 0, 0, s); }

function head(m, h, y, z = 0, k = 1) { // الرأس والوجه وغطاء الرأس
  const s = SK[h.skin ?? 0] ?? h.skin, sk = h.skinc || s, a = (g, c, x, yy, zz, rx, ry, rz, sc) => m.add(g, c, x * k, y + yy * k, z + zz * k, rx, ry, rz, Array.isArray(sc) ? sc.map(q => q * k) : (sc || 1) * k);
  a(sph(.235, 16, 12), sk, 0, .2, 0, 0, 0, 0, [1, 1.06, .98]); a(sph(.034, 8, 6), sk, 0, .175, .235, 0, 0, 0, [.9, 1.15, .9]);
  for (const e of [-1, 1]) { a(sph(.04, 8, 6), 0xffffff, e * .085, .225, .195, 0, 0, 0, [1, 1.1, .6]); a(sph(.027, 8, 6), h.eye || BLACK, e * .085, .222, .222, 0, 0, 0, [1, 1.1, .6]); a(sph(.048, 8, 6), sk, e * .085, .25, .196, 0, 0, 0, [1.08, .72, .72]); a(box(.105, h.soft ? .018 : .03, .035), h.brow || BLACK, e * .09, .288, .216, 0, 0, e * (h.soft ? -.06 : .2)); if (h.soft && h.head === 'veil' || h.head === 'crown' && h.long) a(box(.09, .012, .03), BLACK, e * .092, .252, .232, 0, 0, e * .15); }
  if (h.beard) { const b = h.beard === true ? BLACK : h.beard; a(sph(.2, 12, 8), b, 0, .1, .06, 0, 0, 0, [1.02, .85, .92]); a(cyl(.1, .01, h.longb || .16, 8), b, 0, -.06, .13, -.2); a(box(.14, .03, .04), b, 0, .125, .225); a(box(.1, .018, .02), 0x8c4b3c, 0, .095, .243); } else a(box(.075, .016, .02), h.lip || 0x8c4b3c, 0, .1, .218);
  const c1 = h.hc || 'A', c2 = h.hc2 || 'B';
  switch (h.head) {
    case 'shemagh': a(sph(.265, 16, 12), c1, 0, .245, -.035, 0, 0, 0, [1, .95, 1]); m.p.length; a(cyl(.2, .3, .34, 12, true), c1, 0, .04, -.09, .12); a(tor(.245, .026), BLACK, 0, .33, -.03, 1.45); a(tor(.24, .024), BLACK, 0, .375, -.035, 1.45); break;
    case 'turban': a(sph(.25, 14, 10), c1, 0, .29, -.03, 0, 0, 0, [1.05, .8, 1.05]); a(tor(.215, .07), c1, 0, .31, -.01, 1.35, 0, .12); a(tor(.2, .065), c2, 0, .37, -.015, 1.7, 0, -.14); if (h.jewel) { a(sph(.045, 8, 6), h.jewel, 0, .37, .24); a(cyl(0, .035, .26, 5), WHITE, 0, .52, .19, -.25); } if (h.tail) a(box(.12, .4, .03), c1, .08, .05, -.25, .2); break;
    case 'helm': a(dome(.262), h.metal || STEEL, 0, .25, -.01); a(tor(.255, .026), GOLD, 0, .26, -.01, 1.5708); a(cyl(0, .045, .26, 8), h.metal || STEEL, 0, .6, -.01); a(box(.035, .17, .03), h.metal || STEEL, 0, .23, .262); a(cyl(.25, .29, .26, 12, true), DARK, 0, .1, -.05, .1); if (h.plume) a(cap(.05, .22), h.plume, 0, .72, -.08, -.6); break;
    case 'crown': a(sph(.25, 14, 10), h.hair || BLACK, 0, .24, -.06); a(cyl(.245, .22, .12, 14, true), GOLD, 0, .36, -.01); for (let i = 0; i < 7; i++) { const t = i / 7 * 6.283 + .45; a(cyl(0, .04, .14, 4), GOLD, Math.sin(t) * .235, .47, Math.cos(t) * .235); } a(sph(.035, 8, 6), 0xc02a3c, 0, .37, .245); if (h.long) { a(cap(.13, .38), h.hair || BLACK, 0, -.04, -.2); for (const e of [-1, 1]) a(cap(.05, .3), h.hair || BLACK, e * .22, .02, -.02); } break;
    case 'veil': a(sph(.268, 16, 12), c1, 0, .235, -.045, 0, 0, 0, [1, 1, 1]); a(cyl(.2, .34, .5, 12, true), c1, 0, -.05, -.1, .12); a(cyl(.25, .25, .03, 14, true), GOLD, 0, .35, -.03, -.1); if (h.gem) a(sph(.035, 8, 6), h.gem, 0, .33, .235); if (h.mask) a(sph(.2, 12, 8), c2, 0, .1, .09, 0, 0, 0, [1.05, .75, .85]); break;
    case 'hood': a(sph(.275, 14, 10), c1, 0, .22, -.055); a(cyl(0, .16, .3, 8), c1, 0, .4, -.2, -1.0); a(sph(.2, 12, 8), c2, 0, .1, .075, 0, 0, 0, [1.06, .7, .9]); break;
    case 'hair': a(sph(.255, 14, 10), h.hair || BLACK, 0, .26, -.055); for (const e of [-1, 0, 1]) a(cap(.07, .2), h.hair || BLACK, e * .14, .06, -.2); break;
    case 'horns': for (const e of [-1, 1]) { a(cyl(.045, .075, .2, 8), h.horn || 0xe9dfc8, e * .2, .42, 0, 0, 0, -e * .7); a(cyl(0, .046, .24, 8), h.horn || 0xe9dfc8, e * .31, .57, 0, 0, 0, e * .1); a(cyl(0, .06, .2, 6), sk, e * .27, .22, -.02, 0, 0, -e * 1.4); } if (h.top) { a(cyl(.05, .07, .16, 8), GOLD, 0, .47, -.05); a(cap(.06, .3), h.hair || BLACK, 0, .62, -.18, -.9); } for (const e of [-1, 1]) if (h.fang) a(cyl(0, .025, .1, 5), 0xfff6df, e * .06, .12, .225); break;
    case 'shell': a(dome(.27), 0x2e7f78, 0, .25, -.03); for (let i = 0; i < 5; i++) { const t = -1.1 + i * .55; a(cyl(0, .045, .34, 5), 0xf08c5a, Math.sin(t) * .24, .42 + Math.cos(t) * .1, -.03, 0, 0, -t); } a(cap(.05, .3), 0x3f9e90, -.1, -.08, .18); a(cap(.05, .34), 0x3f9e90, .02, -.1, .2); a(cap(.05, .28), 0x3f9e90, .12, -.07, .18); break;
  }
}

function human(h, team, k) { // أجزاء: الجسم، الرجلان، الذراعان
  const R = {}, bulk = h.bulk || 1, sk = h.skinc || SK[h.skin ?? 0], rc = h.robe || 'A', rc2 = h.robe2 || 'B', ride = h.ride ? 1 : 0;
  const hipY = .46, m = new Mix(team);
  if (h.body === 'bare') { m.add(cap(.215, .2), sk, 0, .74, 0, 0, 0, 0, [1.15 * bulk, 1.05, .9 * bulk]); m.add(tor(.24, .032), LEATH, 0, .8, 0, 1.2, .75, 0, [1.08 * bulk, .95, 1]); m.add(tor(.19, .03), GOLD, 0, .97, .05, 1.25, 0, 0, [bulk, 1, 1]); m.add(sph(.05, 8, 6), 'A', 0, .9, .2 * bulk); for (const e of [-1, 1]) m.add(sph(.13, 10, 8), sk, e * .24 * bulk, .93, 0); m.add(cyl(.24 * bulk, .27 * bulk, .16, 12), rc, 0, .52, 0); m.add(tor(.235 * bulk, .035), GOLD, 0, .6, 0, 1.5708); m.add(box(.18, .26, .04), rc2, 0, .42, .24 * bulk); }
  else {
    m.add(cap(.205, .22), rc, 0, .74, 0, 0, 0, 0, [1.1 * bulk, 1, .88 * bulk]);
    if (h.long || h.dress) m.add(cyl(.2 * bulk, (h.dress ? .36 : .3) * bulk, h.dress ? .56 : .4, 14), rc, 0, h.dress ? .32 : .42, 0); else m.add(cyl(.22 * bulk, .27 * bulk, .2, 14), rc, 0, .52, 0);
    m.add(tor(.222 * bulk, .032), h.belt || LEATH, 0, .62, 0, 1.5708, 0, 0, [1.05, .9, 1]); m.add(box(.08, .08, .03), GOLD, 0, .62, .205 * bulk);
    m.add(box(.13, .44, .02), rc2, 0, .5, .24 * bulk, -.12);
    if (h.body === 'armor') { m.add(sph(.232, 14, 10), h.metal || STEEL, 0, .82, .01, 0, 0, 0, [1.14 * bulk, .95, .93 * bulk]); m.add(tor(.13, .018), GOLD, 0, .84, .205 * bulk, -.1); m.add(sph(.05, 8, 6), GOLD, 0, .84, .215 * bulk); for (const e of [-1, 1]) m.add(sph(.13, 10, 8), h.metal || STEEL, e * .265 * bulk, .975, 0, 0, 0, 0, [1.05, .85, 1.1]); }
    if (h.sash) m.add(tor(.24, .035), rc2, 0, .8, 0, 1.2, .75, 0, [1.05 * bulk, .92, 1]);
    if (h.khanjar) { m.add(cap(.03, .1), STEEL, .05, .6, .24 * bulk, 0, 0, -.9); m.add(cyl(.028, .022, .1, 7), 0xe9dfc8, -.02, .67, .245 * bulk, 0, 0, .3); }
  }
  if (h.cape) { const L = ride ? .5 : .8; m.add(cyl(.2 * bulk, .36 * bulk, L, 12, true), h.cape, 0, 1.0 - L / 2, -.075, .1, 0, 0, [1.12, 1, .72]); }
  if (h.quiver) { m.add(cyl(.065, .055, .4, 8), LEATH, .12, .86, -.22, .1, 0, -.35); for (let i = 0; i < 3; i++) m.add(cyl(.012, .012, .2, 4), WHITE, .17 + i * .035, 1.09, -.22, .1, 0, -.35); }
  m.add(cyl(.085, .1, .1, 8), sk, 0, 1.03, 0); if (h.body !== 'bare') m.add(tor(.125, .03), h.body === 'armor' ? GOLD : rc2, 0, .985, .01, 1.5708, 0, 0, [bulk, 1, 1]); head(m, h, 1.06, .01, h.hk || 1);
  if (ride) for (const e of [-1, 1]) { m.add(cap(.085, .22), h.pants || WHITE, e * .24, .46, .1, -.9, 0, e * .25); m.add(cap(.07, .2), h.pants || WHITE, e * .3, .24, .17, .1); m.add(sph(.08, 8, 6), LEATH, e * .3, .1, .22, 0, 0, 0, [.9, .7, 1.4]); }
  R.body = { g: m.geo(.3, .7), p: [0, 0, 0] };
  if (!ride && !h.half) for (const e of [-1, 1]) { const l = new Mix(team), bare = h.body === 'bare'; l.add(cap(.09 * (bulk * .5 + .5), .16), bare ? sk : h.pants || WHITE, 0, -.14, 0); l.add(cap(.075 * (bulk * .5 + .5), .12), bare ? sk : h.boot || LEATH, 0, -.32, 0); l.add(sph(.09, 8, 6), bare ? sk : h.boot || LEATH, 0, -.42, .05, 0, 0, 0, [.95, .55, 1.45]); R[e < 0 ? 'legL' : 'legR'] = { g: l.geo(), p: [e * .125 * bulk, hipY, 0] }; }
  if (h.half) { const l = new Mix(team); l.add(cap(.1, .2), sk, 0, -.16, 0); l.add(sph(.1, 8, 6), sk, 0, -.42, .05, 0, 0, 0, [1, .5, 1.6]); R.legL = { g: l.geo(), p: [0, hipY, 0] }; }
  for (const e of [-1, 1]) {
    if (h.half && e < 0) continue; const a = new Mix(team), slv = h.body === 'bare' ? sk : h.slv || rc;
    a.add(cap(.078 * (bulk * .6 + .4), .15), slv, 0, -.11, 0); a.add(cap(.066 * (bulk * .6 + .4), .15), h.body === 'bare' ? sk : h.body === 'armor' ? (h.metal || STEEL) : slv, 0, -.27, .08, -.75); a.add(sph(.078, 8, 6), sk, 0, -.35, .19);
    if (e > 0 && h.w) { const w = WPN[h.w]; w(a, 0, -.35, .2, h.wa ?? (h.w === 'spear' || h.w === 'trident' ? .28 : .55), h.wb, h.blade); }
    if (e < 0) { if (h.w2) WPN[h.w2](a, 0, -.35, .2, .55, 1, h.blade); if (h.shield) { const c = h.shield, z = .3, y = -.24; if (h.tower) { a.add(box(.62, .95, .07), 'A', .04, y + .02, z); a.add(box(.68, .07, .09), GOLD, .04, y + .47, z); a.add(box(.68, .07, .09), GOLD, .04, y - .43, z); a.add(box(.07, .95, .09), 'C', .04, y, z + .01); a.add(sph(.12, 10, 8), GOLD, .04, y, z + .04); } else { a.add(cyl(.27, .27, .05, 16), c, 0, y, z, 1.5708); a.add(tor(.265, .025), GOLD, 0, y, z); a.add(sph(.085, 10, 8), GOLD, 0, y, z + .03); a.add(tor(.16, .014), 'C', 0, y, z + .03); } } if (h.falcon) falconBody(a, 0, -.2, .24, .8); }
    R[e < 0 ? 'armL' : 'armR'] = { g: a.geo(), p: [e * .272 * bulk, .95, 0] };
  }
  if (k) for (const n in R) { R[n].g.scale(k, k, k); R[n].p = R[n].p.map(q => q * k); }
  return R;
}
function falconBody(m, x, y, z, s) { m.add(sph(.12, 10, 8), 0x8b6a48, x, y + .1, z, .5, 0, 0, [.8 * s, 1.3 * s, .8 * s]); m.add(sph(.075, 10, 8), 0xe9dcc4, x, y + .28 * s, z + .05, 0, 0, 0, s); m.add(cyl(0, .025, .07, 5), GOLD, x, y + .27 * s, z + .13 * s, 1.7, 0, 0, s); m.add(box(.1, .22, .03), 0x5a4230, x, y - .06, z - .08, .6, 0, 0, s); }

function quad(q, team) { // حصان، هجين، سلوقي، حمارة
  const R = {}, m = new Mix(team), c = q.c, c2 = q.c2 || c, L = q.len, H = q.leg, r = q.r;
  m.add(cap(r, L), c, 0, H + r * .75, 0, 1.5708, 0, 0, [1, 1, q.tall || 1.05]); m.add(sph(r * 1.06, 12, 10), c, 0, H + r * .85, L * .5); m.add(sph(r * 1.04, 12, 10), c, 0, H + r * .85, -L * .5);
  const ny = H + r * 1.2, nz = L * .5 + r * .5;
  if (q.t === 'camel') { m.add(sph(r * .72, 12, 10), c, 0, H + r * 1.85, -.08, 0, 0, 0, [.8, 1, 1.05]); m.add(cap(.1, .4), c, 0, ny + .08, nz + .18, 1.15); m.add(cap(.09, .42), c, 0, ny + .36, nz + .42, .15); m.add(cap(.1, .2), c, 0, ny + .67, nz + .53, 1.45); m.add(sph(.085, 8, 6), c2, 0, ny + .64, nz + .7); }
  else { const nl = q.neck; m.add(cap(r * .52, nl), c, 0, ny + nl * .42, nz + nl * .28, .6); const hy = ny + nl * .95, hz = nz + nl * .62; m.add(cap(r * .4, q.snout), c, 0, hy, hz + q.snout * .4, 1.95); m.add(sph(r * .34, 8, 6), c2, 0, hy - q.snout * .32, hz + q.snout * 1.02); if (q.mane) for (let i = 0; i < 5; i++) m.add(sph(r * .27, 7, 5), q.mane, 0, ny + nl * (.05 + i * .24), nz - r * .28 + nl * i * .15, 0, 0, 0, [.5, 1.1, 1]); q.hy = hy; q.hz = hz; for (const e of [-1, 1]) { m.add(cyl(0, r * .17, q.ear, 5), c, e * r * .27, hy + r * .42 + q.ear * .3, hz - .02, -.2, 0, -e * .22); m.add(sph(r * .1, 6, 5), q.eye || BLACK, e * r * .34, hy + .05, hz + q.snout * .32); } }
  if (q.t === 'camel') for (const e of [-1, 1]) { m.add(sph(.022, 6, 5), BLACK, e * .09, ny + .73, nz + .58); m.add(sph(.035, 6, 5), c, e * .08, ny + .78, nz + .42); }
  if (q.saddle) { m.add(box(r * 2.25, .05, L * .75), 'A', 0, H + r * 1.72 + (q.t === 'camel' ? .22 : 0), -.04); for (const e of [-1, 1]) { m.add(box(.045, r * 1.5, L * .72), 'A', e * r * 1.08, H + r * 1.02, -.04); m.add(box(.055, .06, L * .72), 'C', e * r * 1.08, H + r * .5, -.04); m.add(box(.055, .05, L * .72), 'B', e * r * 1.08, H + r * .85, -.04); for (let i = 0; i < 4; i++) m.add(cyl(.02, .03, .12, 5), 'C', e * r * 1.08, H + r * .2, -.04 + (i - 1.5) * L * .2); } m.add(tor(r * 1.05, .025), LEATH, 0, H + r * .85, L * .42); }
  if (q.fx) for (const p of q.fx) m.add(...p);
  const tl = new Mix(team); tl.add(cap(q.tailr || .05, q.tail || .35), q.mane || c, 0, -(q.tail || .35) * .5, -.06, .3); R.tail = { g: tl.geo(), p: [0, H + r * 1.2, -L * .5 - r * .85] };
  let i = 0; for (const z of [1, -1]) for (const x of [-1, 1]) { const l = new Mix(team), lr = q.lr || r * .27; l.add(cap(lr, H * .42), c, 0, -H * .15, 0); l.add(cap(lr * .72, H * .4), c, 0, -H * .58, z < 0 ? -.03 : 0); l.add(cyl(lr * .85, lr * 1.05, H * .12, 7), q.hoof || BLACK, 0, -H * .9, .01); R['q' + i++] = { g: l.geo(), p: [x * r * .58, H, z * L * .5] }; }
  if (q.rider) { const y = q.seat, k = .92, u = human({ ...q.rider, ride: 1 }, team); u.body.g.scale(k, k, k); const g = u.body.g.translate(0, y - .42 * k, -.02); join(m, g); for (const n of ['armL', 'armR']) { u[n].g.scale(k, k, k); R[n] = { g: u[n].g, p: [u[n].p[0] * k, u[n].p[1] * k + y - .42 * k, -.02] }; } }
  R.body = { g: m.geo(.25, H + .1), p: [0, 0, 0] }; if (q.k) for (const n in R) { R[n].g.scale(q.k, q.k, q.k); R[n].p = R[n].p.map(a => a * q.k); } return R;
}
function join(m, g) { for (const [a, b] of [['p', 'position'], ['n', 'normal'], ['c', 'color']]) for (const x of g.attributes[b].array) m[a].push(x); }

function bird(b, team) {
  const R = {}, m = new Mix(team), c = b.c, c2 = b.c2, k = b.k || 1, Y = 0;
  m.add(sph(.32, 14, 10), c, 0, Y, 0, .25, 0, 0, [.85, .82, 1.5]); m.add(sph(.26, 12, 9), c2, 0, Y - .06, .16, 0, 0, 0, [.85, .8, 1.2]); m.add(cap(.13, .2), c2, 0, Y + .16, .46, .7); m.add(sph(.18, 12, 9), b.hc || c2, 0, Y + .32, .6);
  m.add(cyl(.02, .09, .26, 7), GOLD, 0, Y + .29, .83, 1.75); for (const e of [-1, 1]) { m.add(sph(.045, 8, 6), 0xfff3cf, e * .1, Y + .38, .7); m.add(sph(.028, 6, 5), BLACK, e * .115, Y + .38, .735); m.add(box(.1, .025, .06), c, e * .1, Y + .44, .7, .2, 0, -e * .35); m.add(cyl(.035, .03, .2, 6), GOLD, e * .13, Y - .28, -.05, .5); for (const t of [-1, 0, 1]) m.add(cyl(0, .025, .14, 5), DARK, e * .13 + t * .05, Y - .38, .03, 1.9, 0, t * .4); }
  if (b.crest) for (let i = 0; i < 4; i++) m.add(cyl(0, .035, .34, 5), b.crest, (i - 1.5) * .045, Y + .58, .48 - i * .02, -.5, 0, (1.5 - i) * .16);
  for (let i = -2; i <= 2; i++) m.add(cyl(.03, .1, b.tail || .7, 5), i % 2 ? c2 : b.crest || c, i * .11, Y + (b.tup || 0), -.78, -1.5 + (b.tup ? .25 : 0), 0, i * .16, [1, 1, .35]);
  if (b.chest) m.add(tor(.2, .03), 'A', 0, Y + .13, .42, .8);
  R.body = { g: m.geo(), p: [0, 0, 0] };
  for (const e of [-1, 1]) { const w = new Mix(team); w.add(sph(.2, 10, 8), c, e * .28, 0, .02, 0, 0, 0, [1.7, .35, 1.05]); w.add(sph(.18, 10, 8), c, e * .72, .02, 0, 0, 0, 0, [1.7, .25, 1]); for (let i = 0; i < 9; i++) { const t = i / 8; w.add(sph(.1, 6, 5), i % 2 ? c2 : b.tip || c, e * (.3 + t * .92), 0, -.26 + t * .1, 0, e * (t * .95), 0, [.75, .16, 2.9 - t * .5]); } R[e < 0 ? 'wingL' : 'wingR'] = { g: w.geo(), p: [e * .16, .12, .05] }; }
  for (const n in R) { R[n].g.scale(k, k, k); R[n].p = R[n].p.map(a => a * k); } return R;
}
function catapult(team) {
  const R = {}, m = new Mix(team), W1 = 0x8a5a30, W2 = 0x633c1e; for (const e of [-1, 1]) { m.add(box(.12, .14, 1.5), W1, e * .38, .34, 0); m.add(box(.1, 1.05, .12), W2, e * .36, .82, .12); m.add(box(.08, .9, .1), W1, e * .36, .72, -.2, .55); for (const z of [-.5, .5]) { m.add(cyl(.25, .25, .1, 14), W2, e * .52, .25, z, 0, 0, 1.5708); m.add(cyl(.09, .09, .13, 8), GOLD, e * .53, .25, z, 0, 0, 1.5708); } m.add(box(.03, .3, .7), 'A', e * .455, .62, .0); m.add(box(.035, .05, .7), 'C', e * .455, .46, 0); }
  m.add(box(.8, .1, .12), W1, 0, .34, .62); m.add(box(.8, .1, .12), W1, 0, .34, -.62); m.add(cyl(.06, .06, .9, 8), DARK, 0, 1.3, .12, 0, 0, 1.5708); R.body = { g: m.geo(.25, .6), p: [0, 0, 0] };
  const a = new Mix(team); a.add(box(.1, .12, 1.5), W1, 0, 0, -.42); a.add(cyl(.2, .14, .12, 10), LEATH, 0, .06, -1.12); a.add(sph(.15, 8, 6), 0x8f8577, 0, .17, -1.12); a.add(box(.34, .36, .3), 0x6f675c, 0, -.12, .42); R.arm = { g: a.geo(), p: [0, 1.3, .12] }; return R;
}

function dragon(b, team) { // تنين بجناحين جلديين وذيل طويل
  const R = {}, m = new Mix(team), c = b.c, c2 = b.c2, k = b.k || 1, H = b.horn || 0xe9dfc8;
  m.add(sph(.36, 14, 10), c, 0, 0, 0, .15, 0, 0, [.85, .85, 1.55]); m.add(sph(.3, 12, 9), c2, 0, -.09, .08, .1, 0, 0, [.8, .8, 1.55]);
  for (let i = 0; i < 5; i++) { const t = i / 4; m.add(sph(.2 - t * .05, 10, 8), c, 0, .12 + t * .42, .5 + t * .3 - t * t * .06, 0, 0, 0, [1, 1.1, 1]); m.add(sph(.13, 8, 6), c2, 0, .06 + t * .4, .58 + t * .32 - t * t * .06, 0, 0, 0, [1, 1.1, .9]); m.add(cyl(0, .05, .2, 4), H, 0, .32 + t * .46, .4 + t * .26, -.6); }
  const hy = .68, hz = .92; m.add(sph(.2, 12, 9), c, 0, hy, hz, 0, 0, 0, [.95, .82, 1.1]); m.add(cap(.105, .2), c, 0, hy - .02, hz + .26, 1.5708, 0, 0, [1.1, 1, .8]); m.add(cap(.08, .18), c2, 0, hy - .14, hz + .2, 1.75, 0, 0, [1.1, 1, .6]);
  for (const e of [-1, 1]) { m.add(cyl(.02, .055, .22, 6), H, e * .11, hy + .2, hz - .12, -.75, 0, -e * .25); m.add(cyl(0, .024, .2, 6), H, e * .15, hy + .34, hz - .27, -1.1, 0, -e * .15); m.add(sph(.05, 8, 6), b.eye || 0xffd23d, e * .125, hy + .07, hz + .12); m.add(sph(.022, 6, 5), BLACK, e * .15, hy + .07, hz + .15); m.add(box(.12, .03, .13), c, e * .12, hy + .125, hz + .1, .2, 0, -e * .3); m.add(sph(.022, 6, 5), BLACK, e * .05, hy + .06, hz + .42); for (let i = 0; i < 2; i++) m.add(cyl(0, .018, .08, 4), 0xfff6df, e * .06, hy - .09, hz + .3 + i * .08, 3.1); m.add(cap(.075, .16), c, e * .22, -.3, -.18, .5); m.add(sph(.08, 7, 5), c2, e * .22, -.46, -.1, 0, 0, 0, [1, .6, 1.3]); for (const t of [-1, 0, 1]) m.add(cyl(0, .022, .1, 4), H, e * .22 + t * .05, -.48, .02, 1.7); }
  for (let i = 0; i < 7; i++) { const t = i / 6; m.add(sph(.22 - t * .16, 9, 7), c, Math.sin(t * 2.4) * .1, -.04 - t * .1 + t * t * .3, -.5 - t * 1.05, 0, 0, 0, [1, .9, 1.35]); if (i < 6) m.add(cyl(0, .05 - t * .02, .17, 4), H, Math.sin(t * 2.4) * .1, .17 - t * .16 + t * t * .3, -.5 - t * 1.05, -.5); } m.add(cyl(0, .16, .3, 4), b.fin || c2, Math.sin(2.4) * .1, .17, -1.72, -1.6, 0, 0, [1, 1, .3]);
  m.add(tor(.2, .035), 'A', 0, .16, .52, .7); if (b.rider) { const u = human({ ...b.rider, ride: 1 }, team), y = .3; const g = u.body.g; g.scale(.72, .72, .72); g.translate(0, y - .3, -.12); join(m, g); for (const n of ['armL', 'armR']) { u[n].g.scale(.72, .72, .72); R[n] = { g: u[n].g, p: [u[n].p[0] * .72, u[n].p[1] * .72 + y - .3, -.12] }; } }
  R.body = { g: m.geo(), p: [0, 0, 0] };
  for (const e of [-1, 1]) { const w = new Mix(team); w.add(cap(.05, .5), c, e * .32, .1, 0, 0, 0, -e * 1.3); w.add(cap(.038, .75), c, e * .92, .14, -.06, 0, e * .1, e * 1.62); w.add(cyl(0, .035, .16, 5), H, e * .58, .22, .06, .4);
    const pts = [[.12, 0, .1], [.6, .17, .06], [1.36, .1, -.06], [1.18, -.02, -.62], [.86, .02, -.42], [.62, -.04, -.78], [.38, 0, -.46], [.1, -.02, -.55]], g = new T.BufferGeometry(), v = []; for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) v.push(q[0] * e, q[1], q[2]); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); w.add(g, b.wing || c2); for (const q of [pts[3], pts[5]]) { const dx = q[0] - .6, dz = q[2] - .06, L = Math.hypot(dx, dz); w.add(cyl(.016, .026, L, 4), c, e * (.6 + dx / 2), .08, .06 + dz / 2, 1.5708, 0, -e * Math.atan2(dx, dz) + 0, 1); }
    R[e < 0 ? 'wingL' : 'wingR'] = { g: w.geo(), p: [e * .14, .16, .06] }; }
  for (const n in R) { R[n].g.scale(k, k, k); R[n].p = R[n].p.map(a => a * k); } return R;
}
function scorpion(team, c = 0x8a5a24, c2 = 0x5c3513) {
  const R = {}, m = new Mix(team), y = .3; m.add(sph(.36, 12, 9), c, 0, y, .12, 0, 0, 0, [1, .55, 1.15]); for (let i = 0; i < 4; i++) m.add(sph(.32 - i * .045, 10, 7), i % 2 ? c2 : c, 0, y + .02, -.18 - i * .17, 0, 0, 0, [1, .55, .6]); m.add(box(.44, .03, .2), 'A', 0, y + .2, .1); m.add(sph(.06, 8, 6), 'C', 0, y + .23, .1); for (const e of [-1, 1]) { m.add(sph(.05, 7, 5), BLACK, e * .1, y + .13, .47); m.add(cap(.06, .26), c2, e * .38, y, .5, 1.2, 0, -e * .7); m.add(cap(.06, .2), c2, e * .5, y + .02, .74, 1.3, 0, e * .3); m.add(sph(.16, 9, 7), c, e * .46, y + .04, .98, 0, 0, 0, [.8, .6, 1.2]); m.add(cyl(0, .07, .3, 5), c2, e * .39, y + .04, 1.2, 1.5, 0, e * .15); m.add(cyl(0, .06, .26, 5), c2, e * .54, y + .04, 1.17, 1.5, 0, -e * .15); }
  R.body = { g: m.geo(.2, .4), p: [0, 0, 0] }; const t = new Mix(team), P = [[0, 0], [.2, -.2], [.46, -.28], [.72, -.2], [.9, -.02]]; P.forEach((q, i) => t.add(sph(.15 - i * .012, 9, 7), i % 2 ? c2 : c, 0, q[0], q[1], 0, 0, 0, [.9, 1.1, 1])); t.add(sph(.13, 9, 7), c2, 0, .98, .16); t.add(cyl(0, .06, .3, 6), BLACK, 0, .92, .34, 1.9); R.arm = { g: t.geo(), p: [0, y + .05, -.74] };
  let i = 0; for (const z of [.22, -.16]) for (const e of [-1, 1]) { const l = new Mix(team); for (const d of [-.1, .1]) { l.add(cap(.035, .26), c2, e * .16, .04, d, 0, 0, -e * 1.1); l.add(cap(.028, .26), c2, e * .36, -.09, d * 1.4, 0, 0, e * .5); } R['q' + i++] = { g: l.geo(), p: [e * .26, y, z] }; } for (const n in R) { R[n].g.scale(1.15, 1.15, 1.15); R[n].p = R[n].p.map(a => a * 1.15); } return R;
}
const spots = (c, n, L, H, r) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, z = (i / (n - 1) - .5) * L * 1.5, x = Math.sin(a) * r * .98, y = H + r * .85 + Math.abs(Math.cos(a)) * r * .75; return [sph(.035 + (i % 3) * .008, 6, 4), c, x, y, z]; });
const cat = o => ({ t: 'cat', len: .62, leg: .44, r: .2, neck: .16, snout: .12, ear: .09, tail: .55, tailr: .035, lr: .068, hoof: o.c, ...o });
const horse = (c, mane, rider, o = {}) => ({ t: 'horse', c, mane, c2: o.c2 || c, len: .72, leg: .62, r: .25, neck: .42, snout: .26, ear: .14, tail: .42, tailr: .06, saddle: 1, seat: 1.05, rider, ...o });
// ---- تعريف كل شخصية ----
const D = {
  spear: t => human({ skin: 1, head: 'shemagh', hc: WHITE, long: 1, robe: 'A', w: 'spear', shield: 'B', beard: true }, t),
  sword: t => human({ skin: 0, head: 'helm', body: 'armor', metal: 0x8e9aa6, robe: 'A', w: 'sword', shield: 'A', beard: true, bulk: 1.05 }, t),
  archer: t => human({ skin: 1, head: 'turban', hc: 'A', hc2: 'C', robe: 0xd9c08c, robe2: 'A', w2: 'bow', quiver: 1, sash: 1 }, t),
  falcon: t => human({ skin: 0, head: 'shemagh', hc: 'A', long: 1, robe: WHITE, robe2: 'A', falcon: 1, beard: true, khanjar: 1, cape: 'B' }, t),
  ayyar: t => human({ skin: 1, head: 'hood', hc: 'B', hc2: BLACK, robe: 0x35303c, robe2: 'A', w: 'dagger', w2: 'dagger', pants: 0x2a2530, sash: 1 }, t),
  shield: t => human({ skin: 2, head: 'helm', body: 'armor', metal: 0x6d7885, robe: 'B', w: 'mace', shield: 1, tower: 1, bulk: 1.3, beard: true }, t, 1.18),
  naft: t => human({ skin: 1, head: 'turban', hc: 0xe07a1f, hc2: 'A', robe: LEATH, robe2: 'A', w: 'flask', w2: 'flask', beard: true, pants: 0x4a3a30 }, t),
  hakim: t => human({ skin: 3, head: 'turban', hc: WHITE, hc2: 'A', long: 1, dress: 1, robe: WHITE, robe2: 'A', w: 'staff', beard: 0xd9d3c8, longb: .26, brow: 0xcfc8bb, soft: 1 }, t),
  horse: t => quad(horse(0x8a4f2a, 0x2a1a14, { skin: 1, head: 'helm', body: 'armor', robe: 'A', w: 'spear', wa: 1.15, shield: 'A', beard: true, plume: 'A' }), t),
  camel: t => quad({ t: 'camel', c: 0xd2a061, c2: 0xbf8b4e, len: .72, leg: .82, r: .27, neck: 0, snout: .1, ear: .1, tail: .3, tailr: .035, saddle: 1, seat: 1.55, rider: { skin: 1, head: 'shemagh', hc: 'A', robe: WHITE, w2: 'bow', quiver: 1, beard: true } }, t),
  saluqi: t => quad({ t: 'dog', c: 0xe6c48f, c2: 0x3b2a20, len: .44, leg: .4, r: .115, tall: 1.15, neck: .2, snout: .2, ear: .16, tail: .36, tailr: .025, lr: .035, hoof: 0xe6c48f, fx: [[tor(.1, .03), 'A', 0, .62, .32, 1.1]] }, t),
  nasnas: t => human({ skinc: 0x7d9a4e, head: 'horns', horn: 0xe2d3a0, eye: 0xc22b2b, brow: 0x46582a, body: 'bare', robe: 'A', w: 'mace', half: 1, hk: 1.25, fang: 1 }, t, .82),
  himara: t => quad({ t: 'donkey', c: 0x8c8892, c2: 0xe6dfd2, mane: 0x3a3540, len: .72, leg: .58, r: .29, neck: .36, snout: .3, ear: .42, tail: .4, tailr: .045, eye: 0xff5a1f, saddle: 1, fx: [[cyl(0, .06, .22, 6), 0xffa62b, -.12, 1.62, .55], [cyl(0, .07, .3, 6), 0xff7a1f, 0, 1.68, .55], [cyl(0, .06, .22, 6), 0xffa62b, .12, 1.62, .55]] }, t),
  ghoul: t => human({ skinc: 0x8d7a69, head: 'horns', horn: 0x3b2f2b, hair: 0x2a2022, top: 1, eye: 0xffb01f, brow: 0x4d3f36, body: 'bare', robe: 'A', w: 'mace', wb: 1.4, bulk: 1.55, fang: 1, beard: 0x4d3f36, hk: .95 }, t, 1.5),
  duways: t => human({ skin: 3, head: 'veil', hc: 0x7d1238, hc2: 'A', gem: 0x39d6b4, dress: 1, robe: 0x9a1746, robe2: GOLD, w: 'sickle', w2: 'sickle', lip: 0xc01f3c, soft: 1, belt: GOLD }, t, 1.08),
  daryah: t => human({ skinc: 0x4fae9e, head: 'shell', eye: 0xffd25a, brow: 0x24665f, body: 'bare', robe: 'A', w: 'trident', bulk: 1.45 }, t, 1.45),
  manj: t => catapult(t),
  leopard: t => quad(cat({ c: 0xe3a951, c2: 0xf4e2bd, eye: 0x2f7a2a, k: .95, fx: [...spots(0x4a2c16, 22, .62, .44, .2), [sph(.17, 10, 8), 0xe3a951, 0, .87, .72], [sph(.09, 8, 6), 0xf4e2bd, 0, .81, .87], [sph(.03, 6, 5), BLACK, 0, .84, .95], [sph(.026, 6, 5), 0x3f8a2a, -.075, .92, .855], [sph(.026, 6, 5), 0x3f8a2a, .075, .92, .855], [tor(.17, .032), 'A', 0, .72, .55, 1.0]] }), t),
  lion: t => quad(cat({ c: 0xd9a04a, c2: 0xf0d6a0, r: .25, len: .68, leg: .5, eye: 0x6b3a10, k: 1.12, fx: [...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283; return [sph(.13, 8, 6), i % 2 ? 0x8a4a1c : 0x733c16, Math.sin(a) * .23, 1.0 + Math.cos(a) * .24, .7, 0, 0, 0, [1, 1, 1.2]]; }), [sph(.2, 10, 8), 0xd9a04a, 0, 1.0, .82], [sph(.11, 8, 6), 0xf0d6a0, 0, .93, 1.0], [sph(.036, 6, 5), BLACK, 0, .97, 1.1], [sph(.03, 6, 5), BLACK, -.085, 1.06, .98], [sph(.03, 6, 5), BLACK, .085, 1.06, .98], [box(.09, .02, .03), 0x733c16, -.085, 1.11, .985, 0, 0, -.3], [box(.09, .02, .03), 0x733c16, .085, 1.11, .985, 0, 0, .3], [sph(.07, 7, 5), 0x733c16, 0, .34, -.98], [tor(.25, .04), 'A', 0, .82, .5, 1.0]] }), t),
  oryx: t => quad({ t: 'oryx', c: 0xf6f0e4, c2: 0x4a372c, mane: 0x4a372c, len: .66, leg: .6, r: .215, neck: .34, snout: .24, ear: .13, tail: .36, tailr: .035, lr: .055, hoof: 0x3a2a20, fx: [[cyl(0, .032, .95, 6), 0x2c211c, -.07, 1.72, .62, -.42, 0, .06], [cyl(0, .032, .95, 6), 0x2c211c, .07, 1.72, .62, -.42, 0, -.06], [box(.1, .2, .03), 0x4a372c, 0, 1.2, .93, -.5], [tor(.19, .035), 'A', 0, .92, .5, .9], [box(.5, .05, .4), 'A', 0, 1.0, -.03]] }, t),
  elephant: t => quad({ t: 'ele', c: 0x8b8a92, c2: 0x76757e, len: .72, leg: .62, r: .46, tall: 1.12, lr: .17, neck: .1, snout: .1, ear: .02, tail: .42, tailr: .035, hoof: 0xd9d0c2, k: 1.05, seat: 1.62, rider: { skin: 2, head: 'turban', hc: 'A', hc2: 'C', robe: WHITE, w: 'spear', wa: 1.1, beard: true }, fx: [[sph(.36, 12, 9), 0x8b8a92, 0, 1.28, .82, 0, 0, 0, [.95, 1, .95]], [cap(.13, .34), 0x8b8a92, 0, 1.0, 1.2, .35], [cap(.1, .32), 0x7f7e87, 0, .62, 1.3, .08], [cap(.075, .2), 0x76757e, 0, .34, 1.38, -.6], ...[-1, 1].flatMap(e => [[sph(.34, 10, 8), 0x76757e, e * .46, 1.28, .68, 0, e * .5, 0, [.9, 1.1, .16]], [cyl(.02, .06, .55, 7), 0xf5ecd6, e * .22, .92, 1.3, 1.95], [sph(.045, 7, 5), BLACK, e * .27, 1.36, 1.05]]), [box(.5, .34, .05), 'A', 0, 1.5, 1.08, -.35], [sph(.07, 8, 6), 'C', 0, 1.46, 1.14], [box(1.06, .08, .78), 'A', 0, 1.6, -.05], ...[-1, 1].flatMap(e => [[box(.05, .62, .78), 'A', e * .53, 1.28, -.05], [box(.06, .08, .8), 'C', e * .54, 1.0, -.05], [box(.06, .06, .8), 'B', e * .54, 1.2, -.05]])] }, t),
  scorpion: t => scorpion(t),
  falcons: t => bird({ c: 0x7d5c3e, c2: 0xefe2c6, tip: 0x43301f, hc: 0x6a4a30, k: .52, tail: .5, chest: 1 }, t),
  dragon: t => dragon({ c: 0xa8281c, c2: 0xe89a3a, wing: 0xd9601f, k: 1.12 }, t),
  seadrake: t => dragon({ c: 0x1c6f8f, c2: 0x9fe3dc, wing: 0x3fb7bd, eye: 0xfff07a, horn: 0xf08c5a, fin: 0xf08c5a, k: 1.02 }, t),
  tariq: t => human({ skin: 1, head: 'helm', metal: 0x9aa4ad, plume: 0x2f8a4f, body: 'armor', robe: 0x2f6b43, robe2: WHITE, w: 'sword', wb: 1.25, shield: 0x2f6b43, beard: true, cape: WHITE, bulk: 1.14 }, t, 1.16),
  baybars: t => quad(horse(0xd8d2c6, 0xf3ead8, { skin: 3, head: 'turban', hc: 0xe9b23a, hc2: 0x8c1f28, jewel: 0x2f7fd0, body: 'armor', metal: 0x8d6a2c, robe: 0x8c1f28, w: 'mace', wa: .4, shield: 0xe9b23a, beard: 0x7a4a22, cape: 0xe9b23a }, { k: 1.12 }), t),
  majid: t => human({ skin: 1, head: 'turban', hc: 0x2f7f95, hc2: WHITE, tail: 1, long: 1, dress: 1, robe: 0xe8dcc0, robe2: 0x2f7f95, sash: 1, w: 'trident', beard: 0xb9b0a4, longb: .24, brow: 0x8d8478, soft: 1, khanjar: 1, cape: 0x1c5468 }, t, 1.13),
  abuzayd: t => human({ skin: 2, head: 'shemagh', hc: 0x2b2a33, body: 'armor', metal: 0x54525c, robe: 0x2b2a33, robe2: 0xd9a441, w: 'sword', w2: 'dagger', wb: 1.2, beard: true, cape: 0xd9a441, bulk: 1.12 }, t, 1.15),
  jazia: t => human({ skin: 1, head: 'veil', hc: 0xc9572c, hc2: GOLD, gem: 0xffe08a, dress: 1, robe: 0xb8431f, robe2: GOLD, w2: 'bow', quiver: 1, soft: 1, lip: 0xa8342a, belt: GOLD, cape: 0x7a2412 }, t, 1.12),
  shehrazad: t => human({ skin: 0, head: 'crown', long: 1, hair: 0x17101c, dress: 1, robe: 0x3a3f9a, robe2: 0xf0c85a, w: 'staff', soft: 1, lip: 0xb3324a, belt: GOLD, cape: 0x23266a, sash: 1 }, t, 1.12),
  shammar: t => human({ skin: 2, head: 'crown', body: 'armor', metal: 0xb5723a, robe: 0x5a3a7a, robe2: GOLD, w: 'mace', wb: 1.1, shield: 0xb5723a, tower: 1, beard: true, longb: .3, cape: 0x3c2356, bulk: 1.28 }, t, 1.18),
  julnar: t => dragon({ c: 0x2f8f86, c2: 0xc8f2e2, wing: 0x7ad9c6, horn: 0xf4b6a0, fin: 0xf4b6a0, eye: 0xffe07a, k: 1.12, rider: { skin: 3, head: 'crown', long: 1, hair: 0x7a2f1c, robe: 0xf08c7a, robe2: WHITE, w: 'trident', wa: .5, soft: 1, lip: 0xc04a5a, cape: 0xf4b6a0, belt: GOLD } }, t),
  rukh: t => bird({ c: 0x6b4a35, c2: 0xe8d7b5, tip: 0x3c2a22, crest: 0xb0452b, chest: 1, k: 1.15, tail: .7 }, t),
  // عمالقة الأسبوع
  g1: t => human({ skinc: 0xb07a45, head: 'horns', horn: 0x2b1a14, hair: 0x5a1f12, top: 1, eye: 0xffd23d, brow: 0x3b2015, body: 'bare', robe: 0x6b1f1a, robe2: GOLD, w: 'mace', wb: 1.5, bulk: 1.75, fang: 1, beard: 0x5a1f12, longb: .34, hk: .95 }, t, 1.5),
  g2: t => human({ skinc: 0x2b6f9c, head: 'shell', eye: 0xff8a3d, brow: 0x123a57, body: 'bare', robe: 0x123a57, robe2: 0xf08c5a, w: 'trident', bulk: 1.6, cape: 0x1a4f70 }, t, 1.48),
  g3: t => scorpion(t, 0x8c1f1a, 0x2a1214),
  g4: t => bird({ c: 0x2f3550, c2: 0xb8c4e0, tip: 0xe9b23a, crest: 0xe9b23a, hc: 0x4a5478, chest: 1, k: 1.15, tail: .95 }, t),
  g5: t => human({ skinc: 0x5f8f3a, head: 'horns', horn: GOLD, eye: 0xff3b2b, brow: 0x2f4a1c, body: 'bare', robe: 0x5a2a7a, robe2: GOLD, w: 'mace', wb: 1.5, half: 1, hk: 1.35, fang: 1, bulk: 1.5, beard: 0x2f4a1c }, t, 1.35),
  g6: t => dragon({ c: 0x4a2a6b, c2: 0xc98be0, wing: 0x7a3f9c, horn: GOLD, fin: GOLD, eye: 0x7dff9a, k: 1.14 }, t),
  g7: t => human({ skinc: 0x2f7fe0, head: 'horns', horn: 0xf3ead8, top: 1, hair: 0x9fe8ff, eye: 0xffffff, brow: 0x123a7a, beard: 0x9fe8ff, longb: .4, body: 'bare', robe: 0x123a7a, robe2: GOLD, bulk: 1.7, fang: 1, cape: 0x1c56a8 }, t, 1.52),
  // الأبطال
  malik: t => human({ skin: 1, head: 'turban', hc: 0xb4562d, hc2: GOLD, jewel: 0x1fb59b, body: 'armor', metal: 0xb98a3e, robe: 'A', w: 'sword', wb: 1.2, shield: 'B', beard: true, cape: 'A', khanjar: 1, bulk: 1.15 }, t, 1.16),
  zarqa: t => human({ skin: 3, head: 'veil', hc: 0x1b6fa8, hc2: 'A', gem: 0x8fe9ff, eye: 0x1c9ae0, dress: 1, robe: 0x2389b8, robe2: WHITE, w: 'staff', soft: 1, belt: GOLD, cape: 0x155a86 }, t, 1.12),
  antar: t => quad(horse(0x26222a, 0x0f0d12, { skin: 2, head: 'helm', plume: 0xf3ead8, body: 'armor', metal: 0x7d838c, robe: 0x9c1f2b, w: 'sword', wb: 1.35, wa: .4, shield: 'A', beard: true, cape: 0x9c1f2b }, { k: 1.12 }), t),
  hatim: t => human({ skin: 1, head: 'shemagh', hc: 0xd9a441, long: 1, robe: 0x7a5230, robe2: GOLD, w: 'sword', cape: 0x4a2d1a, beard: 0x8d8478, longb: .24, brow: 0x6b645a, soft: 1, khanjar: 1, bulk: 1.18 }, t, 1.14),
  zeer: t => human({ skin: 0, head: 'hair', hair: 0x2b1712, body: 'armor', metal: 0x4b4f59, robe: 0x5c1620, robe2: BLACK, w: 'sword', w2: 'sword', beard: 0x2b1712, cape: 0x2a1014, bulk: 1.14, belt: GOLD }, t, 1.15),
  zenobia: t => human({ skin: 0, head: 'crown', long: 1, hair: 0x2a1710, body: 'armor', metal: 0xd9a63c, dress: 1, robe: 0x6a2a86, robe2: WHITE, w2: 'bow', quiver: 1, cape: 0x4c1b66, soft: 1, lip: 0xa83244, belt: GOLD }, t, 1.12),
  yazan: t => human({ skin: 1, head: 'crown', body: 'armor', metal: 0x3f8f72, robe: 0x1f5b45, robe2: GOLD, w: 'spear', shield: 0x2f7a5c, beard: true, cape: 0x18473a, bulk: 1.15 }, t, 1.16),
  yarubi: t => human({ skin: 1, head: 'turban', hc: WHITE, hc2: 0xb23a2e, tail: 1, long: 1, robe: WHITE, robe2: 0x7a1c24, w: 'sword', wb: 1.1, cape: 0x3a2018, khanjar: 1, belt: GOLD, beard: 0x3b322d, longb: .22 }, t, 1.15),
  saladin: t => human({ skin: 0, head: 'helm', metal: 0xd5b25a, plume: 0xe9c24a, body: 'armor', robe: 0xd8a32c, robe2: 0x8c1f28, w: 'sword', wb: 1.2, shield: 0xd8a32c, beard: 0x4a3222, cape: 0x8c1f28, bulk: 1.12 }, t, 1.16),
  sindbad: t => human({ skin: 0, head: 'turban', hc: 0xe9e2d0, hc2: 0xc0392b, jewel: 0xc0392b, robe: 0x23597d, robe2: 0xe9b23a, sash: 1, w: 'sword', wb: 1.15, pants: 0xe9e2d0, beard: true, belt: 0xc0392b }, t, 1.12),
  marid: t => human({ skinc: 0x3f73c9, head: 'horns', horn: GOLD, top: 1, hair: 0x101a3a, eye: 0xffe07a, brow: 0x14235a, beard: 0x101a3a, longb: .3, body: 'bare', robe: 0x5a2a8a, robe2: GOLD, bulk: 1.55, fang: 1 }, t, 1.5),
  anqa: t => bird({ c: 0xe2571d, c2: 0xffc23d, tip: 0xc4271b, crest: 0xffdf6b, hc: 0xff8a2a, k: 1.1, tail: 1.1, tup: .1 }, t),
};
const ALIAS = { g1: 'ghoul', g2: 'daryah', g3: 'scorpion', g4: 'rukh', g5: 'nasnas', g6: 'dragon', g7: 'marid' }; const FL = new Set(['g4', 'g6', 'rukh', 'anqa', 'falcons', 'dragon', 'seadrake', 'julnar']); export const isBird = k => FL.has(k);
export const FLYH = 2.3;
export const HEIGHT = { g1: 2.9, g2: 2.8, g3: 1.9, g4: 3.4, g5: 2.4, g6: 3.7, g7: 2.9, horse: 2.3, camel: 2.8, antar: 2.6, ghoul: 2.6, marid: 2.7, daryah: 2.7, rukh: 3.4, anqa: 3.4, shield: 1.95, saluqi: .95, himara: 1.8, manj: 1.8, nasnas: 1.4, dragon: 3.7, seadrake: 3.6, julnar: 3.9, elephant: 3.1, lion: 1.7, leopard: 1.3, oryx: 2.1, scorpion: 1.7, falcons: 2.8, baybars: 2.6 };
const store = {};
export function parts(k, team, lq = 0) { const id = k + team + lq; if (store[id]) return store[id]; LQ = lq; try { return store[id] = D[k](team); } finally { LQ = 0; } }

// مصفوفة كل جزء حسب الحركة. st: {walk طور المشي، mv سرعة 0..1، atk 0..1، t الوقت}
const e1 = new T.Euler(), q1 = new T.Quaternion(), m1 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), p1 = new T.Vector3();
export function pose(k, name, p, st, out) {
  k = ALIAS[k] || k;
  let rx = 0, ry = 0, rz = 0, y = 0, z = 0; const s = Math.sin(st.walk), mv = st.mv, a = st.atk, sw = a > 0 ? (a < .35 ? -a / .35 * 2.3 : -2.3 + (a - .35) / .65 * 2.9) * (a < .35 ? 1 : 1) : 0, br = Math.sin(st.t * 2.2 + (st.ph || 0));
  switch (name) {
    case 'body': y = Math.abs(s) * .05 * mv + br * .008; rx = mv * .1 + (a > .3 && a < .8 ? .16 : 0); if (isBird(k)) { y = Math.sin(st.t * 5 + (st.ph || 0)) * .12; rx = a > 0 ? -.35 * Math.sin(a * 3.14) : 0; } break;
    case 'legL': rx = s * .85 * mv; break; case 'legR': rx = -s * .85 * mv; break;
    case 'armR': rx = sw || (-s * .6 * mv - .1 + br * .04); if ((k === 'horse' || k === 'elephant') && a > 0) { rx = -.4 * Math.sin(a * 3.14); z = .4 * Math.sin(a * 3.14); } if (k === 'spear' || k === 'yazan' || k === 'majid') { rx = a > 0 ? -.9 * Math.sin(a * 3.14) : rx * .5; z = a > 0 ? .3 * Math.sin(a * 3.14) : 0; } y = Math.abs(s) * .05 * mv; break;
    case 'armL': rx = s * .5 * mv - .1 - br * .04; if (['archer', 'camel', 'zenobia', 'jazia'].includes(k)) rx = -1.15 + (a > 0 ? -.25 * Math.sin(a * 3.14) : 0); if (['ayyar', 'zeer', 'duways', 'naft', 'marid', 'ghoul'].includes(k)) rx = a > 0 ? sw * .8 : rx; if (k === 'falcon') rx = -.95 + (a > 0 ? -.9 * Math.sin(a * 3.14) : 0); if (['shield', 'sword', 'malik', 'saladin'].includes(k)) rx = -.35; y = Math.abs(s) * .05 * mv; break;
    case 'q0': case 'q3': rx = s * .75 * mv; break; case 'q1': case 'q2': rx = -s * .75 * mv; break;
    case 'tail': rx = .25 + mv * .5 + br * .12; rz = br * .15; break;
    case 'wingL': rz = Math.sin(st.t * 7 + (st.ph || 0)) * .55 - .1; break; case 'wingR': rz = -Math.sin(st.t * 7 + (st.ph || 0)) * .55 + .1; break;
    case 'arm': if (k === 'scorpion') { rx = a > 0 ? Math.sin(a * 3.14) * .95 : br * .08; break; } rx = a > 0 ? (a < .3 ? a / .3 * 1.35 : 1.35 * (1 - (a - .3) / .7)) + .25 : .25; break;
  }
  if ((k === 'lion' || k === 'leopard' || k === 'elephant') && a > 0 && (name === 'q0' || name === 'q1')) rx = -1.1 * Math.sin(a * 3.14); if ((k === 'oryx' || k === 'lion' || k === 'leopard') && name === 'body' && a > 0) rx = -.28 * Math.sin(a * 3.14); if (k === 'himara' && a > 0 && (name === 'q2' || name === 'q3')) rx = 1.3 * Math.sin(a * 3.14);
  q1.setFromEuler(e1.set(rx, ry, rz)); out.compose(p1.set(p[0], p[1] + y, p[2] + z), q1, one); return out;
}
// مجسم منفرد للعرض (الشاشة الرئيسية والصور)
export function figure(k, team = 0) { const g = new T.Group(), P = parts(k, team); g.userData = { k, P, ms: {} }; for (const n in P) { const me = new T.Mesh(P[n].g, mat); me.matrixAutoUpdate = false; me.castShadow = true; me.receiveShadow = true; g.add(me); g.userData.ms[n] = me; } animate(g, { walk: 0, mv: 0, atk: 0, t: 0 }); return g; }
export function animate(g, st) { const u = g.userData; for (const n in u.P) { pose(u.k, n, u.P[n].p, st, u.ms[n].matrix); u.ms[n].matrixWorldNeedsUpdate = true; } }
export { m1 };

// ---- القلاع بطراز عُماني: جص رملي وشرفات وأبواب منقوشة ----
const MUD = 0xd8b27c, MUD2 = 0xb98f5c, MUDL = 0xeccb98;
function merlons(m, r, y, n, s = 1) { for (let i = 0; i < n; i++) { const t = i / n * 6.2832, x = Math.sin(t) * r, z = Math.cos(t) * r; m.add(box(.26, .22, .16), MUDL, x, y + .1, z, 0, t, 0, s); m.add(box(.14, .16, .15), MUDL, x, y + .28 * s, z, 0, t, 0, s); } }
function windowA(m, x, y, z, ry, s = 1) { m.add(box(.26, .4, .1), 0x3b2417, x, y, z, 0, ry, 0, s); m.add(cyl(.13, .13, .1, 12), 0x3b2417, x, y + .2 * s, z, 1.5708, 0, -ry, s); m.add(box(.34, .05, .14), MUDL, x, y - .22 * s, z, 0, ry, 0, s); }
export function tower(team) {
  const m = new Mix(team); m.add(lathe([[1.22, 0], [1.2, .12], [1.06, .4], [.96, 1.4], [.93, 2.5], [1.08, 2.72], [1.08, 2.95], [.9, 2.95], [.9, 2.8], [0, 2.8]]), MUD); m.add(tor(1.0, .05), MUD2, 0, 1.62, 0, 1.5708); m.add(tor(1.1, .05), 'A', 0, 2.76, 0, 1.5708); merlons(m, .99, 2.95, 11);
  for (let i = 0; i < 6; i++) { const t = i * 1.047 + .52; windowA(m, Math.sin(t) * .94, 2.12, Math.cos(t) * .94, t, .8); }
  for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; m.add(cyl(.09, .09, .1, 3), MUD2, Math.sin(t) * .99, 1.42, Math.cos(t) * .99, 1.5708, 0, -t); }
  m.add(box(.62, .95, .14), 0x4a2b18, 0, .47, 1.06, -.12); m.add(cyl(.31, .31, .14, 14), 0x4a2b18, 0, .95, 1.0, 1.45); for (let i = -1; i < 2; i++) for (let j = 0; j < 3; j++) m.add(sph(.035, 6, 5), GOLD, i * .17, .25 + j * .27, 1.15 - j * .035); m.add(cyl(.035, .035, 1.5, 6), WOOD, 0, 3.5, 0); m.add(sph(.07, 8, 6), GOLD, 0, 4.27, 0);
  for (let i = 0; i < 5; i++) { const t = i * 1.3 + .8; m.add(sph(.2, 7, 5), 0xa98555, Math.sin(t) * 1.25, .05, Math.cos(t) * 1.25, 0, t, 0, [1.2, .7, 1]); }
  return m.geo(.38, 1.6);
}
export function keep(team) {
  const m = new Mix(team); m.add(lathe([[1.95, 0], [1.9, .1], [1.75, .35], [1.72, .35], [0, .36]]), MUD2);
  m.add(lathe([[1.38, .3], [1.24, 1.2], [1.2, 2.5], [1.38, 2.75], [1.38, 3.02], [1.18, 3.02], [1.18, 2.85], [0, 2.85]]), MUD, 0, 0, -.25); merlons(m, 1.28, 3.02, 14); m.add(tor(1.41, .055), 'A', 0, 2.8, -.25, 1.5708);
  for (const e of [-1, 1]) { m.add(lathe([[.66, 0], [.6, .3], [.52, 1.6], [.6, 1.75], [.6, 1.95], [.48, 1.95], [.48, 1.85], [0, 1.85]]), MUDL, e * 1.22, 0, .95); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; m.add(box(.17, .2, .12), MUDL, e * 1.22 + Math.sin(t) * .54, 2.03, .95 + Math.cos(t) * .54, 0, t); } windowA(m, e * 1.22, 1.2, 1.49, 0, .75); m.add(tor(.6, .035), 'A', e * 1.22, 1.78, .95, 1.5708); }
  m.add(box(1.7, 1.45, .5), MUD, 0, .72, 1.02); for (let i = 0; i < 5; i++) m.add(box(.2, .22, .2), MUDL, (i - 2) * .34, 1.54, 1.16); m.add(box(.86, .85, .12), MUD2, 0, .45, 1.28); m.add(cyl(.43, .43, .12, 16), MUD2, 0, .88, 1.28, 1.5708); m.add(box(.68, .82, .14), 0x4a2b18, 0, .43, 1.31); m.add(cyl(.34, .34, .14, 16), 0x4a2b18, 0, .85, 1.31, 1.5708); m.add(box(.03, 1.1, .16), GOLD, 0, .56, 1.32); for (const e of [-1, 1]) for (let j = 0; j < 4; j++) m.add(sph(.038, 6, 5), GOLD, e * .17, .2 + j * .25, 1.39);
  m.add(lathe([[.72, 2.85], [.7, 3.35], [.76, 3.38], [.74, 3.5], [.68, 3.75], [.5, 4.02], [.24, 4.2], [.06, 4.32], [0, 4.4]]), 'A', 0, 0, -.25); m.add(tor(.73, .05), GOLD, 0, 3.4, -.25, 1.5708); for (let i = 0; i < 6; i++) { const t = i * 1.047; windowA(m, Math.sin(t) * .71, 3.12, -.25 + Math.cos(t) * .71, t, .6); }
  m.add(cyl(.035, .035, 1.0, 6), WOOD, 0, 4.7, -.25); m.add(sph(.07, 8, 6), GOLD, 0, 5.22, -.25); for (let i = 0; i < 6; i++) { const t = i * 1.047; windowA(m, Math.sin(t) * 1.21, 2.05, -.25 + Math.cos(t) * 1.21, t, .8); }
  return m.geo(.36, 1.7);
}
export function buildMesh(k, team) {
  const m = new Mix(team);
  if (k === 'btower') { for (const x of [-1, 1]) for (const z of [-1, 1]) m.add(cyl(.06, .08, 1.7, 6), WOOD, x * .42, .85, z * .42, z * -.08, 0, x * .08); m.add(box(1.1, .1, 1.1), 0x8a5a30, 0, 1.7, 0); for (const [x, z, a, b] of [[0, .52, 1.1, .06], [0, -.52, 1.1, .06], [.52, 0, .06, 1.1], [-.52, 0, .06, 1.1]]) { m.add(box(a, .3, b), 'A', x, 1.9, z); m.add(box(a * 1.02, .06, b * 1.1), 'C', x, 2.03, z); } m.add(cyl(.02, .85, .5, 4), 0xc9a25a, 0, 2.95, 0, 0, .785); for (const x of [-1, 1]) for (const z of [-1, 1]) m.add(cyl(.04, .04, 1, 5), WOOD, x * .45, 2.25, z * .45); head(m, { skin: 1, head: 'turban', hc: 'A', hc2: 'C', beard: true }, 2.0, 0); }
  if (k === 'bcannon') { m.add(cyl(.78, .86, .3, 14), MUD2, 0, .15, 0); m.add(tor(.8, .06), 'A', 0, .28, 0, 1.5708); m.add(cyl(.17, .25, 1.2, 14), 0xb8772e, 0, .78, .18, 1.35); m.add(tor(.18, .045), 0xe0a64a, 0, .92, .74, -.2); m.add(tor(.24, .04), 0xe0a64a, 0, .72, -.1, -.2); m.add(sph(.24, 10, 8), 0xb8772e, 0, .64, -.42); for (const e of [-1, 1]) { m.add(box(.1, .4, .8), WOOD, e * .3, .45, 0); m.add(cyl(.24, .24, .08, 12), LEATH, e * .4, .4, .1, 0, 0, 1.5708); } for (const p of [[.55, -.5], [.68, -.36], [.6, -.42]]) m.add(sph(.12, 8, 6), DARK, p[0], .4, p[1]); }
  if (k === 'bwall') { m.add(box(2.1, 1.0, .5), MUD, 0, .5, 0); m.add(box(2.2, .12, .6), MUD2, 0, .1, 0); m.add(box(2.16, .1, .56), 'A', 0, .92, 0); for (let i = 0; i < 6; i++) { m.add(box(.24, .22, .4), MUDL, -.9 + i * .36, 1.1, 0); m.add(box(.13, .14, .4), MUDL, -.9 + i * .36, 1.27, 0); } for (const e of [-1, 0, 1]) m.add(cyl(.12, .12, .54, 3), MUD2, e * .6, .55, 0, 1.5708); }
  if (k === 'bsand') { m.add(cyl(1.6, 1.65, .05, 24), 0xb98242, 0, .03, 0); m.add(tor(1.3, .07), 0xd7a261, 0, .05, 0, 1.5708); m.add(tor(.85, .07), 0xd7a261, 0, .05, 0, 1.5708); m.add(tor(.42, .07), 0xcf9550, 0, .05, 0, 1.5708); m.add(cyl(.2, .25, .06, 10), 0x7d5226, 0, .05, 0); }
  if (k[0] === '_') { const c = { rock: 0x9a8d79, oil: 0xff7a1f, scorp: 0x8bbf2f, luban: 0xf4e6c4, thunder: 0x74c8ff, sand: 0xe0ad63 }[k.slice(1)]; m.add(cyl(.72, .8, .2, 14), MUD2, 0, .1, 0); m.add(tor(.73, .055), 'A', 0, .2, 0, 1.5708); for (const e of [-1, 1]) { m.add(box(.1, .62, .34), WOOD, e * .36, .5, 0); m.add(sph(.08, 8, 6), GOLD, e * .36, .84, 0); } m.add(lathe([[.0, 0], [.2, .02], [.33, .16], [.36, .36], [.3, .58], [.27, .62], [.34, .7], [.28, .7], [.2, .5], [0, .42]]), 0x8a4f2a, 0, .3, 0); m.add(tor(.36, .03), 'C', 0, .62, 0, 1.5708); m.add(sph(.27, 10, 8), c, 0, 1.02, 0); m.add(sph(.14, 8, 6), c, .2, 1.0, .1); m.add(sph(.13, 8, 6), c, -.17, 1.01, .13); }
  return m.geo(.25, 1);
}
export function palm(seed = 1) {
  const m = new Mix(0); let x = 0, z = 0; for (let i = 0; i < 9; i++) { m.add(cyl(.12 - i * .004, .16 - i * .005, .34, 8), i % 2 ? 0x8a6238 : 0x74502c, x, .16 + i * .3, z, .02 * i, 0, -.03 * i); x += .025 * i * .5 * (seed % 2 ? 1 : -1); } const ty = 2.75; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + seed, dr = i % 2 ? .12 : .32; for (let j = 0; j < 5; j++) { const d = .22 + j * .3, yy = ty + .28 + dr * .6 - (j * j) * .06 * (1.3 - dr); m.add(sph(.2, 5, 4), j > 2 ? 0x5f8f3a : 0x3f7530, x + Math.sin(a) * d, yy, z + Math.cos(a) * d, .5 + j * .14, 0, 0, [.8 - j * .1, .16, 1.9 - j * .12]); } } for (let i = 0; i < 5; i++) { const a = i * 1.26; m.add(sph(.1, 6, 5), 0xc7641e, x + Math.sin(a) * .2, ty - .08, z + Math.cos(a) * .2, 0, 0, 0, [1, 1.5, 1]); } return m.geo(.3, 1.4);
}
export function rock(seed = 1, c = 0xb08a5c) { const m = new Mix(0), g = new T.IcosahedronGeometry(.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 9.1 + seed) * Math.cos(p.getY(i) * 7.3 + seed * 2) * Math.sin(p.getZ(i) * 8.7); const k = 1 + n * .28; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .75, p.getZ(i) * k); } g.computeVertexNormals(); m.add(g, c, 0, .18, 0); return m.geo(.35, .5); }
export function well(c = MUDL) { const m = new Mix(0); m.add(lathe([[.95, 0], [.92, .5], [.98, .52], [.98, .64], [.72, .64], [.7, .2], [0, .2]]), c); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; m.add(cyl(.08, .08, .06, 3), 0x12a39b, Math.sin(t) * .94, .32, Math.cos(t) * .94, 1.5708, 0, -t); } for (const e of [-1, 1]) m.add(cyl(.06, .08, 1.5, 7), WOOD, e * .78, 1.3, 0); m.add(cyl(.07, .07, 1.8, 8), 0x8a5a30, 0, 1.98, 0, 0, 0, 1.5708); m.add(cyl(.012, .012, .8, 4), WHITE, 0, 1.6, 0); m.add(cyl(.16, .12, .24, 9), LEATH, 0, 1.12, 0); return m.geo(.25, .7); }

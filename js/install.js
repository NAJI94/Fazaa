// تثبيت اللعبة على الجهاز، ومشاركة رابطها، والتحديثات
const N = navigator, UA = N.userAgent, URLX = 'https://naji94.github.io/Fazaa/';
const LS = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
export const hosted = /(^|\.)github\.io$/.test(location.hostname) || /[?&]pwa/.test(location.search);
export const isApp = () => ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches) || N.standalone === true;
export const ios = /iPhone|iPad|iPod/.test(UA) || (/Mac/.test(UA) && N.maxTouchPoints > 1);
// متصفح داخل تطبيق آخر: لا يسمح بالتثبيت
export const inApp = /FBAN|FBAV|Instagram|Snapchat|Twitter|TikTok|musical_ly|BytedanceWebview|WhatsApp|Line\/|Telegram|GSA\//i.test(UA) || /Android.*; wv\)/.test(UA);
export const device = () => ios ? (/CriOS|FxiOS|EdgiOS|OPT|OPiOS/.test(UA) ? 'iosx' : 'ios') : /Android|HarmonyOS|OpenHarmony/i.test(UA) ? (/SamsungBrowser/.test(UA) ? 'sam' : /Firefox/.test(UA) ? 'fox' : /Huawei|HarmonyOS|OpenHarmony/i.test(UA) ? 'hua' : 'and') : /Macintosh/.test(UA) && /Safari/.test(UA) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(UA) ? 'mac' : /Firefox/.test(UA) ? 'pcfox' : 'pc';
export const offer = () => hosted && !isApp() && !LS('fazaa-ins');
export const dismiss = () => LS('fazaa-ins', '1');
const ic = p => `<svg class="ig" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, SHARE = ic('<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>'), DOTS = ic('<path stroke-width="4" d="M12 5v.01M12 12v.01M12 19v.01"/>'), DOTH = ic('<path stroke-width="4" d="M5 12h.01M12 12h.01M19 12h.01"/>'), LINES = ic('<path d="M4 7h16M4 12h16M4 17h16"/>'), PLUS = ic('<path d="M4 4h16v16H4zM12 8v8M8 12h8"/>'), MON = ic('<path d="M12 4v9M8 10l4 4 4-4M4 15v5h16v-5"/>');
const HOW = {
  ios: ['آيفون وآيباد، متصفح سفاري', [`اضغط زر المشاركة ${SHARE}. إذا ما طلع لك، اضغط النقاط ${DOTH} أول.`, `انزل في القائمة واختار «إضافة إلى الشاشة الرئيسية» ${PLUS}.`, 'إذا طلع لك خيار «فتح كتطبيق ويب» خلّه مفعّل، وعقبها اضغط «إضافة».']],
  iosx: ['آيفون وآيباد، كروم أو غيره', [`اضغط زر المشاركة ${SHARE} في شريط العنوان.`, `اختار «إضافة إلى الشاشة الرئيسية» ${PLUS} ثم «إضافة».`, 'إذا ما حصّلت الخيار، افتح الرابط في سفاري.']],
  and: ['أندرويد، متصفح كروم', [`اضغط النقاط الثلاث ${DOTS} فوق في الشاشة.`, 'اختار «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».', 'اضغط «تثبيت».']],
  sam: ['سامسونج، متصفح Samsung Internet', [`اضغط علامة التثبيت ${MON} في شريط العنوان، أو القائمة ${LINES} تحت في الشاشة.`, 'اختار «إضافة الصفحة إلى» ثم «الشاشة الرئيسية».', 'اضغط «إضافة».']],
  hua: ['هواوي وهونر', [`اضغط قائمة المتصفح ${DOTS}.`, 'اختار «إضافة إلى الشاشة الرئيسية» ثم «إضافة».', 'إذا عندك كروم فالتثبيت منه أحسن.']],
  fox: ['أندرويد، متصفح فايرفوكس', [`اضغط النقاط الثلاث ${DOTS}.`, 'اختار «تثبيت» أو «إضافة إلى الشاشة الرئيسية».']],
  pc: ['كمبيوتر ويندوز أو كروم بوك أو لينكس، كروم أو إيدج', [`اضغط علامة التثبيت ${MON} في طرف شريط العنوان.`, `أو من القائمة ${DOTS}: في كروم «إرسال وحفظ ومشاركة» ثم «تثبيت»، وفي إيدج «التطبيقات» ثم «تثبيت».`]],
  mac: ['ماك، متصفح سفاري', ['من شريط القوائم اختار «ملف» ثم «إضافة إلى Dock».', 'اضغط «إضافة». لازم macOS 14 أو أجدد، وإذا جهازك أقدم استخدم كروم.']],
  pcfox: ['كمبيوتر، متصفح فايرفوكس', ['فايرفوكس على الكمبيوتر ما يثبّت كل المواقع. افتح الرابط في كروم أو إيدج وثبّتها منه، أو العبها هنا على طول.']],
};
const steps = k => `<ol class="stp">${HOW[k][1].map(s => `<li><span>${s}</span></li>`).join('')}</ol>`;
export function html(hasSave) {
  const d = device(), P = window.__bip;
  const top = isApp() ? '<p class="big">اللعبة مثبّتة، وأنت تلعب منها الحين.</p>' : inApp ? `<p class="big">أنت فاتح اللعبة من داخل تطبيق ثاني، وهو ما يخلّيك تثبّتها. افتح الرابط في ${ios ? 'سفاري' : 'كروم'} أول.</p>${ios ? '' : `<a class="btn" href="intent://${URLX.slice(8)}#Intent;scheme=https;package=com.android.chrome;end">افتحها في كروم</a>`}` : P ? '<button class="btn big" data-a="go">ثبّتها الحين<small>ضغطة واحدة</small></button>' : `<b>${HOW[d][0]}</b>${steps(d)}`;
  return `<div class="inz"><img src="art/icon-192.png" alt=""><p>أيقونة على شاشتك، واللعبة ملء الشاشة من غير شريط المتصفح. والحملة تشتغل حتى من غير إنترنت.</p></div>${top}${ios && !isApp() && hasSave ? '<p class="note warn">على الآيفون والآيباد النسخة المثبّتة تبدأ من الصفر. انسخ تقدّمك من هنا، وعقب التثبيت اضغط «عندي تقدّم محفوظ» والصقه.</p><button class="btn sm teal" data-a="cp">انسخ تقدّمي</button>' : ''}<div class="row"><button class="btn sm ghost" data-a="ln">انسخ الرابط</button><button class="btn sm ghost" data-a="sr">طرّشها لربيعك</button></div><details class="oth"><summary>أجهزة ومتصفحات ثانية</summary>${Object.keys(HOW).filter(k => isApp() || inApp || P || k !== d).map(k => `<b>${HOW[k][0]}</b>${steps(k)}`).join('')}</details>`;
}
export async function prompt() { const e = window.__bip; if (!e) return false; window.__bip = null; e.prompt(); const r = await e.userChoice.catch(() => ({})); if (r.outcome !== 'accepted') return false; dismiss(); keep(); return true; }
export const copy = t => N.clipboard ? N.clipboard.writeText(t) : Promise.reject();
export const copyLink = () => copy(URLX);
export const share = () => N.share ? N.share({ title: 'فزعة: حرب القلاع الثلاث', text: 'تعال نتقاتل في فزعة، لعبة قلاع عُمانية خليجية ببلاش', url: URLX }).then(() => 1, () => 1) : copyLink().then(() => 0);
const keep = () => { try { N.storage && N.storage.persist && N.storage.persist().catch(() => {}); } catch {} };

// ---- التحديثات: النسخة الجديدة تنزل كاملة في الخلفية ثم تنتظر موافقة اللاعب ----
let reg = null, next = null, asked = false;
export const update = () => next;
export const later = () => { next = null; };
export function apply(w = next || (reg && reg.waiting)) { if (!w) return location.reload(); asked = true; w.postMessage('go'); setTimeout(() => location.reload(), 4000); }
export async function check() { if (!reg) return false; try { await reg.update(); } catch { return null; } if (reg.waiting) next = reg.waiting; return !!(reg.installing || reg.waiting); }
export async function init(changed) {
  addEventListener('fazaa-bip', changed); addEventListener('appinstalled', () => { window.__bip = null; dismiss(); keep(); changed(); }); if (isApp()) keep();
  if (!hosted || !('serviceWorker' in N)) return; const S = N.serviceWorker; let re = 0; S.addEventListener('controllerchange', () => { if (asked && !re) { re = 1; location.reload(); } });
  try { reg = await S.register('sw.js', { updateViaCache: 'none' }); } catch { return; }
  if (!reg) return; if (reg.waiting && S.controller) return apply(reg.waiting);
  const see = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && S.controller) next = w; }); see(reg.installing); reg.addEventListener('updatefound', () => see(reg.installing));
  setInterval(() => { if (!document.hidden) check(); }, 18e5); let t = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - t > 3e5) { t = Date.now(); check(); } });
}

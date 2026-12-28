// بيانات اللعبة: الوحدات والأبطال والمباني والخطط والحملة. كل الأرقام التي تضبط التوازن هنا.

export const W = 18, H = 32, TPS = 20;
export const DECK = 6, MAXLV = 10, MAXWAR = 20, LIVE_LV = 5, MAXSHELL = 3, MAXBUILD = 5;
export const BRIDGES = [3.5, 9, 14.5], BHALF = [1.35, 2.3, 1.35];
export const COLS = 7, ROWS = 5;
// يوم اللعبة بتوقيت الخليج (+4) حتى يتغير العملاق والتصنيف عند الجميع في نفس اللحظة
export const dayId = (t = Date.now()) => Math.floor((t + 4 * 36e5) / 864e5), weekDay = d => (d + 4) % 7, weekId = (t = Date.now()) => Math.floor((dayId(t) + 4) / 7);
export const cellX = c => 1.8 + c * 2.4;
export const cellY = r => 13.4 - r * 1.35; // الصف 0 هو الأمامي
// مواقع الأبطال خلف خط الجيش بين القلاع، ومواقع القذائف في صفّين وراءهم
export const POSTS = [[1.2, 6.4], [6.1, 6.2], [9, 5.7], [11.9, 6.2], [16.8, 6.4]];
export const SITES = [[1.2, 3.6], [5.4, 3.4], [12.6, 3.4], [16.8, 3.6], [1.2, 1.2], [5.6, 1], [12.4, 1], [16.8, 1.2]];
// البطاقات: من المستوى L إلى L+1 تحتاج L بطاقة. المجموع للمستوى 10 هو 46 بطاقة
export const cum = L => 1 + L * (L - 1) / 2; export const lvOfCards = n => { let L = 1; while (L < 10 && n >= cum(L + 1)) L++; return L; };
// قسمان منفصلان: جيوش المربعات مستواها من عدد البطاقات المدموجة في المربع (حتى 10)،
// وجيوش الحرب تتطور ببطاقاتها الخاصة حتى 20: المستوى L يحتاج L بطاقة، وبعد العاشر 10 بطاقات
export const SQCAP = 46, needWar = L => Math.min(L, 10), cumWar = L => { let c = 1; for (let i = 1; i < L; i++) c += needWar(i); return c; };
// عدد فرق خط الجيش المسموح، يكبر مع الحملة
export const slotsAt = stage => Math.min(35, 12 + stage);

// hp, dmg, as (ثواني بين الضربات), rg مدى, sp سرعة, n عدد, cost ماء/سعة
export const UNITS = {
  saluqi: { name: 'سلوقي', cost: 2, n: 4, hp: 120, dmg: 48, as: .8, rg: .5, sp: 2.6, r: .3, kind: 'جيش', desc: 'كلاب صيد سريعة تسبق الجيش وتشغل الرماة.' },
  spear: { name: 'رمّاح', cost: 2, n: 3, hp: 300, dmg: 76, as: 1.1, rg: 1.2, sp: 1.35, r: .34, anti: 'horse', kind: 'جيش', desc: 'رمح طويل. ضربته مضاعفة على الخيل والهجن.' },
  sword: { name: 'سيّاف', cost: 3, n: 3, hp: 430, dmg: 88, as: 1, rg: .6, sp: 1.3, r: .34, kind: 'جيش', desc: 'عماد الجيش: يصمد ويضرب من قريب.' },
  archer: { name: 'نبّال', cost: 3, n: 3, hp: 200, dmg: 59, as: 1.15, rg: 5.4, sp: 1.25, r: .32, air: 1, shot: 'arrow', kind: 'جيش', desc: 'يرمي من بعيد ويصيب الطائر.' },
  falcon: { name: 'صقّار', cost: 3, n: 1, hp: 440, dmg: 138, as: 1.25, rg: 6.4, sp: 1.25, r: .34, air: 1, shot: 'falcon', kind: 'جيش', desc: 'يطلق صقره على هدف واحد من أبعد مدى.' },
  ayyar: { name: 'عيّار', cost: 3, n: 1, hp: 640, dmg: 215, as: .95, rg: .6, sp: 1.95, r: .34, hide: 6, sneak: 1, kind: 'جيش', desc: 'يتخفّى أول ست ثوانٍ ويقصد الرماة والحكماء.' },
  shield: { name: 'ترّاس', cost: 4, n: 1, hp: 2150, dmg: 95, as: 1.4, rg: .6, sp: .95, r: .46, kind: 'جيش', desc: 'ترس حديد يتقدّم الصفوف ويمتص الضرب.' },
  horse: { name: 'خيّال', cost: 4, n: 2, hp: 740, dmg: 132, as: 1.15, rg: .8, sp: 2.1, r: .5, mount: 1, charge: 1, kind: 'جيش', desc: 'أول طعنة بعد الجري تضرب ضربتين.' },
  camel: { name: 'هجّان', cost: 4, n: 1, hp: 1400, dmg: 158, as: 1.2, rg: 4.4, sp: 1.55, r: .55, air: 1, mount: 1, shot: 'arrow', kind: 'جيش', desc: 'رامٍ على هجين: متحرك ويتحمّل.' },
  naft: { name: 'نفّاط', cost: 4, n: 1, hp: 440, dmg: 165, as: 1.7, rg: 4.4, sp: 1.2, r: .34, splash: 1.7, shot: 'fire', burn: 1, kind: 'جيش', desc: 'قوارير نفط مشتعلة تحرق المجموعات.' },
  hakim: { name: 'حكيم', cost: 4, n: 1, hp: 620, dmg: 95, as: 1.2, rg: 4.2, sp: 1.2, r: .34, heal: 1, kind: 'جيش', desc: 'يداوي أقرب الجرحى ولا يقاتل.' },
  manj: { name: 'منجنيق', cost: 5, n: 1, hp: 820, dmg: 330, as: 3.8, rg: 8.6, sp: .65, r: .7, splash: 1.3, min: 2, bld: 1, shot: 'rock', kind: 'جيش', desc: 'يدكّ القلاع من بعيد ويحتاج من يحميه.' },
  nasnas: { name: 'نسناس', cost: 3, n: 6, hp: 100, dmg: 52, as: .9, rg: .4, sp: 1.75, r: .27, kind: 'أسطورة', desc: 'مخلوقات بنصف جسد تهجم قطيعًا.' },
  himara: { name: 'حمارة القايلة', cost: 4, n: 1, hp: 1700, dmg: 188, as: 1.3, rg: .7, sp: 1.85, r: .55, push: 1.6, kind: 'أسطورة', desc: 'تطلع وقت الظهيرة وترفس الخصم بعيدًا.' },
  ghoul: { name: 'غول', cost: 5, n: 1, hp: 3300, dmg: 215, as: 1.6, rg: .7, sp: .95, r: .7, bld: 1, kind: 'أسطورة', desc: 'لا يلتفت لأحد، هدفه القلاع فقط.' },
  duways: { name: 'أم الدويس', cost: 5, n: 1, hp: 1500, dmg: 260, as: 1.2, rg: .8, sp: 1.6, r: .36, charm: 1, kind: 'أسطورة', desc: 'يجمد من حولها كل خمس ثوانٍ.' },
  daryah: { name: 'بو درياه', cost: 6, n: 1, hp: 2450, dmg: 195, as: 1.6, rg: 1, sp: 1, r: .7, splash: 1.7, slow: 1, kind: 'أسطورة', desc: 'سيّد البحر: ضربته تصيب المجموعة وتبطّئها.' },
  rukh: { name: 'الرخ', cost: 6, n: 1, hp: 1450, dmg: 158, as: 1.5, rg: 1.6, sp: 1.55, r: .7, air: 1, fly: 1, splash: 1.5, shot: 'rock', kind: 'أسطورة', desc: 'طائر عملاق يعبر الوادي ويرمي الصخور.' },
  leopard: { name: 'نمر عربي', cost: 3, n: 2, hp: 520, dmg: 118, as: .85, rg: .5, sp: 2.35, r: .4, sneak: 1, kind: 'وحش', desc: 'نمر جبال ظفار. يقفز إلى الرماة خلف الصفوف.' },
  falcons: { name: 'سرب صقور', cost: 3, n: 5, hp: 130, dmg: 52, as: .8, rg: .7, sp: 2.4, r: .28, air: 1, fly: 1, kind: 'وحش', desc: 'صقور تطير فوق الوادي وتنقضّ جماعة.' },
  oryx: { name: 'مها عربية', cost: 3, n: 2, hp: 720, dmg: 105, as: 1.1, rg: .7, sp: 2.05, r: .45, charge: 1, kind: 'وحش', desc: 'تنطح بقرنيها، وأول نطحة بعد الجري مضاعفة.' },
  scorpion: { name: 'عقرب الرمال', cost: 4, n: 1, hp: 1650, dmg: 130, as: 1.1, rg: .8, sp: 1.35, r: .55, poison: 1, kind: 'وحش', desc: 'لسعته سمّ يستمر أربع ثوانٍ.' },
  lion: { name: 'أسد', cost: 4, n: 1, hp: 1750, dmg: 205, as: 1.1, rg: .6, sp: 1.85, r: .52, charm: 1, kind: 'وحش', desc: 'زئيره يجمّد من حوله كل خمس ثوانٍ.' },
  elephant: { name: 'فيل الحرب', cost: 6, n: 1, hp: 4300, dmg: 260, as: 1.7, rg: .9, sp: .95, r: .85, splash: 1.7, push: .9, kind: 'وحش', desc: 'يدوس الصفوف ويدفعها، وفوقه مقاتل.' },
  dragon: { name: 'تنين النار', cost: 7, n: 1, hp: 2300, dmg: 235, as: 1.5, rg: 3, sp: 1.5, r: .75, air: 1, fly: 1, splash: 1.6, burn: 1, shot: 'fire', kind: 'أسطورة', desc: 'ينفث نارًا تحرق الأرض تحت الخصوم.' },
  seadrake: { name: 'تنين البحر', cost: 6, n: 1, hp: 2100, dmg: 175, as: 1.4, rg: 3, sp: 1.55, r: .7, air: 1, fly: 1, splash: 1.5, slow: 1, shot: 'ice', kind: 'أسطورة', desc: 'نَفَسه بارد يبطّئ كل من يصيبه.' },
  miqla: { name: 'رامي المقلاع', cost: 2, n: 3, hp: 170, dmg: 46, as: 1.2, rg: 4.2, sp: 1.4, r: .32, air: 1, shot: 'rock', kind: 'جيش', desc: 'راعٍ يرمي الحصى بمقلاعه. رخيص ويصيب الطائر.' },
  khanjar: { name: 'رامي الخناجر', cost: 2, n: 2, hp: 280, dmg: 96, as: 1, rg: 2.6, sp: 1.6, r: .33, air: 1, shot: 'arrow', kind: 'جيش', desc: 'يقترب خطوتين ويرمي خنجره بسرعة.' },
  ghawwas: { name: 'غوّاص اللؤلؤ', cost: 3, n: 2, hp: 620, dmg: 118, as: .9, rg: .6, sp: 1.75, r: .35, leech: .2, kind: 'جيش', desc: 'طويل النفس. كل ضربة ترد له جزءًا من صحته.' },
  wolf: { name: 'ذئاب الصحراء', cost: 3, n: 3, hp: 330, dmg: 82, as: .85, rg: .5, sp: 2.3, r: .36, sneak: 1, kind: 'وحش', desc: 'قطيع يلتف على الصفوف ويقصد الرماة.' },
  tabbal: { name: 'طبّال الرزحة', cost: 3, n: 1, hp: 820, dmg: 70, as: 1.3, rg: .7, sp: 1.25, r: .4, drum: 1, kind: 'جيش', desc: 'إيقاعه يزيد ضرب من حوله 30%.' },
  hyena: { name: 'ضباع الوادي', cost: 3, n: 3, hp: 400, dmg: 80, as: .95, rg: .5, sp: 1.95, r: .38, leech: .25, kind: 'وحش', desc: 'تعضّ وتستعيد صحتها من خصمها.' },
  ostrich: { name: 'راكب النعام', cost: 3, n: 1, hp: 980, dmg: 190, as: 1.05, rg: .9, sp: 2.75, r: .48, mount: 1, charge: 1, kind: 'جيش', desc: 'أسرع راكب في الميدان، وطعنته الأولى مضاعفة.' },
  tfaq: { name: 'راعي التفق', cost: 4, n: 1, hp: 520, dmg: 390, as: 2.7, rg: 6.8, sp: 1.15, r: .35, air: 1, shot: 'ball', kind: 'جيش', desc: 'بندقية عُمانية طويلة: طلقة بطيئة وثقيلة من بعيد.' },
  warl: { name: 'ورل الرمال', cost: 4, n: 1, hp: 2300, dmg: 120, as: 1.2, rg: .8, sp: 1.3, r: .55, poison: 1, kind: 'وحش', desc: 'سحلية ضخمة، جلدها سميك وعضّتها مسمومة.' },
  howdaj: { name: 'هودج الرماة', cost: 5, n: 1, hp: 2000, dmg: 118, as: 1.15, rg: 5.2, sp: 1.2, r: .65, air: 1, mount: 1, multi: 1, shot: 'arrow', kind: 'جيش', desc: 'هودج على جمل، يرمي هدفين في كل مرة.' },
  cata: { name: 'فارس السرد', cost: 5, n: 1, hp: 2500, dmg: 245, as: 1.25, rg: .9, sp: 1.8, r: .6, mount: 1, charge: 1, arm: .88, kind: 'جيش', desc: 'فرس وفارس بدرع كامل، يخترق الصف ولا يقف.' },
  ram: { name: 'كبش القلاع', cost: 5, n: 1, hp: 3700, dmg: 470, as: 2.3, rg: .8, sp: .85, r: .8, bld: 1, kind: 'جيش', desc: 'دبّابة حصار قديمة، جذعها المدبب يحطم الأسوار.' },
  falaki: { name: 'المنجّم', cost: 5, n: 1, hp: 760, dmg: 185, as: 1.6, rg: 5.6, sp: 1.15, r: .36, air: 1, splash: 1.4, slow: 1, shot: 'light', kind: 'جيش', desc: 'يقرأ النجوم ويرمي نورًا يبطّئ المجموعات.' },
  silat: { name: 'السعلاة', cost: 5, n: 1, hp: 1700, dmg: 245, as: 1, rg: .7, sp: 1.9, r: .42, hide: 5, leech: .3, kind: 'أسطورة', desc: 'تتخفّى ثم تهجم وتمتص صحة ضحيتها.' },
  hamah: { name: 'الهامة', cost: 4, n: 1, hp: 1000, dmg: 190, as: 1.1, rg: .8, sp: 2.1, r: .5, air: 1, fly: 1, sneak: 1, kind: 'أسطورة', desc: 'بومة الثأر في حكايات العرب، تنقضّ على الرماة.' },
  ifrit: { name: 'عفريت النار', cost: 6, n: 1, hp: 2500, dmg: 225, as: 1.4, rg: 2.8, sp: 1.35, r: .65, air: 1, splash: 1.5, burn: 1, shot: 'fire', kind: 'أسطورة', desc: 'خرج من فانوس قديم، ويرمي كرات لهب.' },
  hayya: { name: 'حيّة الوادي', cost: 6, n: 1, hp: 3500, dmg: 235, as: 1.3, rg: 1.6, sp: 1.25, r: .75, splash: 1.3, poison: 1, kind: 'أسطورة', desc: 'أفعى هائلة تسمّم كل من يقترب منها.' },
};
// ميزة كل وحدة عند المستوى الخامس. والمستوى العاشر يزيد الصحة والضرب 20%
export const PERKS = {
  saluqi: [{ sp: 1.25 }, 'أسرع 25%'], spear: [{ splash: .9 }, 'طعنة تصيب أكثر من خصم'], sword: [{ arm: .8 }, 'يصدّ خُمس الضرر'], archer: [{ multi: 1 }, 'سهمان بدل سهم'], falcon: [{ stun: .5 }, 'صقره يشلّ الهدف نصف ثانية'], ayyar: [{ dmg: 1.3 }, 'ضربته أقوى 30%'],
  shield: [{ arm: .72 }, 'يصدّ 28% من الضرر'], horse: [{ arm: .85, sp: 1.1 }, 'درع للخيل وسرعة'], camel: [{ multi: 1 }, 'سهمان بدل سهم'], naft: [{ splash: 2.3 }, 'انفجار أوسع'], hakim: [{ dmg: 1.4 }, 'علاج أقوى 40%'], manj: [{ splash: 2 }, 'صخرة تتشظّى'], nasnas: [{ leech: .3 }, 'يمتص صحة خصمه'],
  himara: [{ stun: .5 }, 'رفستها تُفقد الوعي'], ghoul: [{ arm: .78 }, 'جلد غليظ'], duways: [{ leech: .3 }, 'تمتص صحة خصمها'], daryah: [{ splash: 2.3 }, 'موجة أوسع'], rukh: [{ hp: 1.25 }, 'صحة أعلى 25%'],
  leopard: [{ leech: .25 }, 'يمتص صحة فريسته'], falcons: [{ dmg: 1.25 }, 'انقضاض أقوى 25%'], oryx: [{ hp: 1.25 }, 'صحة أعلى 25%'], scorpion: [{ splash: 1.3 }, 'يلسع مجموعة'], lion: [{ dmg: 1.25 }, 'ضربة أقوى 25%'], elephant: [{ arm: .78 }, 'درع حديد'], dragon: [{ splash: 2.2 }, 'لهب أوسع'], seadrake: [{ splash: 2.1 }, 'صقيع أوسع'],
  miqla: [{ stun: .3 }, 'حصاته تدوّخ خصمه'], khanjar: [{ dmg: 1.25 }, 'خنجر أقوى 25%'], ghawwas: [{ hp: 1.3 }, 'نَفَس أطول: صحة +30%'], wolf: [{ sp: 1.2, dmg: 1.1 }, 'أسرع وأشرس'], tabbal: [{ hp: 1.4 }, 'صحة أعلى 40%'], hyena: [{ arm: .82 }, 'جلد أقسى'], ostrich: [{ dmg: 1.25 }, 'طعنة أقوى 25%'], tfaq: [{ stun: .5 }, 'طلقته تشلّ الهدف'], warl: [{ arm: .75 }, 'يصدّ ربع الضرر'],
  howdaj: [{ multi: 2 }, 'يصيب ثلاثة أهداف'], cata: [{ arm: .74 }, 'درع أسمك'], ram: [{ arm: .72 }, 'سقف جلد يصدّ 28%'], falaki: [{ splash: 2 }, 'نور أوسع'], silat: [{ dmg: 1.25 }, 'مخالب أقوى 25%'], hamah: [{ stun: .4 }, 'صرختها تشلّ'], ifrit: [{ splash: 2.1 }, 'لهب أوسع'], hayya: [{ splash: 1.9 }, 'ذيلها يصل أبعد'],
};
// القدرة الخاصة لجيش المربعات عند المستوى العاشر. cd ثواني بين كل تفعيل، و0 تعني دائمة
export const ULT = {
  saluqi: ['عواء الصيد', 'يزيد ضرب من حوله 30% ثلاث ثوانٍ', 8], spear: ['جدار الرماح', 'يرد 40% من ضرر من يضربه عن قرب', 0], sword: ['دوران السيوف', 'ضربة دائرية تصيب كل من حوله', 6], archer: ['وابل النبال', 'سهام تمطر على هدفه', 9], falcon: ['عين الصقر', 'يعلّم هدفه فيتلقى ضررًا أكثر 50%', 7], ayyar: ['الاختفاء', 'إذا جُرح اختفى واستعاد نصف صحته مرة واحدة', 0],
  shield: ['درع الصف', 'يعطي من حوله درعًا', 9], horse: ['غارة الخيل', 'كل ضربة ثالثة تتضاعف ثلاث مرات', 0], camel: ['سهام الهجّانة', 'يصيب ثلاثة أهداف', 0], naft: ['بحر اللهب', 'ناره أوسع وتدوم أكثر', 0], hakim: ['ترياق', 'يعالج كل من حوله 25% دفعة واحدة', 10], manj: ['ثلاث صخور', 'يرمي ثلاثة أهداف', 0],
  nasnas: ['الانقسام', 'إذا مات خرج منه اثنان أصغر', 0], himara: ['رفسة الظهيرة', 'ترفس كل من حولها بعيدًا', 7], ghoul: ['غضب الغول', 'تحت نصف صحته يضرب بسرعة مضاعفة', 0], duways: ['الفتنة', 'تضم أحد الخصوم إلى جيشك', 11], daryah: ['مدّ البحر', 'موجة تدفع الخصوم وتبطّئهم', 8], rukh: ['انقضاض الرخ', 'ضربة بأربعة أضعاف على هدفه', 9],
  leopard: ['جرح نازف', 'ضربته تنزف أربع ثوانٍ', 0], falcons: ['عمى الريش', 'تشلّ من تحتها لحظة', 7], oryx: ['وثبة المها', 'كل خصم تهزمه يعيد لها 40% من صحتها', 0], scorpion: ['سمّ أخير', 'إذا مات ترك بركة سمّ', 0], lion: ['زئير الملك', 'يزيد ضرب جيشك القريب ويشلّ الخصوم', 9], elephant: ['دوس الفيل', 'يزلزل الأرض حوله', 7], dragon: ['جحيم', 'يفرش أرض الخصم نارًا', 8], seadrake: ['عصر الجليد', 'يجمّد مجموعة كاملة', 9],
  // العنصر الرابع: القدرة تستخدم نفس محرّك قدرة جيش آخر
  miqla: ['حفنة حصى', 'يصيب ثلاثة أهداف', 0, 'camel'], khanjar: ['خنجر نازف', 'ضربته تنزف أربع ثوانٍ', 0, 'leopard'], ghawwas: ['كنز البحر', 'إذا مات أعطاك قربة ماء ونصف', 0], wolf: ['عضّة القطيع', 'كل عضّة ثالثة بثلاثة أضعاف', 0, 'horse'], tabbal: ['رزحة النصر', 'يزيد ضرب القريبين ويربك الخصوم', 9, 'lion'], hyena: ['ضحكة الضباع', 'تزيد ضرب من حولها 30%', 8, 'saluqi'], ostrich: ['سباق الريح', 'كل ضربة ثالثة بثلاثة أضعاف', 0, 'horse'], tfaq: ['عين القنّاص', 'يعلّم هدفه فيتلقى ضررًا أكثر 50%', 7, 'falcon'], warl: ['جلد الصوّان', 'يرد 40% من ضرر من يضربه عن قرب', 0, 'spear'],
  howdaj: ['قافلة السهام', 'سهام تمطر على هدفه', 8, 'archer'], cata: ['سنابك الحديد', 'يزلزل الأرض حوله', 7, 'elephant'], ram: ['الدكّة الكبرى', 'ضربة بأربعة أضعاف', 9, 'rukh'], falaki: ['كسوف', 'يجمّد مجموعة كاملة', 9, 'seadrake'], silat: ['وجه مستعار', 'تضم أحد الخصوم إلى جيشك', 11, 'duways'], hamah: ['نداء الثأر', 'تشلّ من تحتها لحظة', 7, 'falcons'], ifrit: ['فوهة النار', 'يفرش أرض الخصم نارًا', 8, 'dragon'], hayya: ['سمّ أخير', 'إذا ماتت تركت بركة سمّ', 0, 'scorpion'],
};
// أهداف المراحل: كل نوع يحتاج خطة مختلفة
export const GOALS = {
  siege: { t: 'اهدم قلاعًا أكثر من الخصم', hint: 'وازن بين الدروع في الأمام والرماة في الخلف.' },
  kill: { t: 'اهزم الزعيم قبل انتهاء الوقت', hint: 'اجمع القذائف وقدرات البطلين عليه، وأخّر جيشه بالدروع.' },
  survive: { t: 'احمِ حصنك حتى ينتهي الوقت', hint: 'الخصم يهجم بكل قوته. خلّ البطلين على «يدافع» والدروع في الوسط.', time: 100 },
  well: { t: 'امسك البئر 35 ثانية', hint: 'تشكيلة القلب تفيدك هنا. المهم أن يبقى جنودك حول البئر.', n: 35 },
  nodep: { t: 'اهدم قلعة بدون نشر جيوش', hint: 'ما عندك إلا خط المربعات والبطلان والقذائف. وقّت القذائف مع وصول جيشك.' },
  few: { t: 'اهدم قلعة بثماني فرق فقط', hint: 'تدخل أقوى ثماني فرق. ادمج بطاقاتك في فرق قليلة عالية المستوى.', n: 8 },
  air: { t: 'أسقط جيش السماء واهدم قلعة', hint: 'جيش الخصم يطير. أكثر من النبّالة والصقّارين والهجّانة، فالسيوف لا تصله.' },
  fast: { t: 'اهدم قلعة خلال 75 ثانية', hint: 'ركّز كل شيء على جهة واحدة. الكمّاشة والخيل أسرع طريق.', time: 75 },
};
// عملاق لكل يوم من الأسبوع (0 الأحد). weak: من يؤذيه أكثر، pow: قدرته كل بضع ثوانٍ
export const GIANTS = [
  { k: 'g1', name: 'غول الكثبان', weak: 'shot', wm: 1.5, wt: 'السهام', pow: 'quake', pt: 'يضرب الأرض فيشلّ من حوله', hint: 'أكثر من النبّالة والصقّارين والهجّانة، وأبقهم خلف درع واحد يشغله.' },
  { k: 'g2', name: 'شيخ الأعماق', weak: 'fire', wm: 2.6, wt: 'النار', pow: 'wave', pt: 'موجة تدفع جيشك إلى الخلف', hint: 'النفّاط وتنين النار وقدر النفط. اترك الرماة بعيدًا عن موجته.' },
  { k: 'g3', name: 'عقرب الربع الخالي', weak: 'fly', wm: 2.8, wt: 'الطائر', pow: 'venom', pt: 'برك سمّ تحت أكبر تجمّع', hint: 'الصقور والرخ والتنانين. وزّع المشاة ولا تكدّسهم في الوسط.' },
  { k: 'g4', name: 'رخ العاصفة', weak: 'air', wm: 1.8, wt: 'من يصيب الطائر', pow: 'rocks', pt: 'يمطر الصخور على جيشك', fly: 1, hint: 'يطير نصف الوقت، فلا تصله السيوف وقتها. الصقّار أفضل خصم له.' },
  { k: 'g5', name: 'ملك النسانيس', weak: 'splash', wm: 1.8, wt: 'الضربات الواسعة', pow: 'horde', pt: 'يستدعي قطيعًا كل مرة', hint: 'النفّاط والفيل وبو درياه يكنسون القطيع ويصيبونه معًا.' },
  { k: 'g6', name: 'تنين القمقم', weak: 'beast', wm: 2.8, wt: 'الوحوش', pow: 'inferno', pt: 'يفرش الأرض نارًا', fly: 1, hint: 'الأسود والنمور والصقور. وادّخر دخان اللبان لوقت ناره.' },
  { k: 'g7', name: 'المارد الأزرق', weak: 'mount', wm: 1.5, wt: 'الخيل والهجن', pow: 'charm', pt: 'يسحر جنودك فينقلبون عليك', hint: 'الخيّالة والهجّانة، وبطل راكب مثل عنترة أو بيبرس.' },
];
export const GTIME = 120, GPRIZE = [[2e4, 100, 0], [5e4, 200, 2], [1e5, 350, 4], [18e4, 550, 7], [3e5, 800, 10], [5e5, 1200, 16], [8e5, 1800, 25]];
export const TICKETS = 24, TICKMS = 36e5;
// فئات الندرة: 1 عادي، 2 نادر، 3 ملحمي، 4 أسطوري. تحدد فرصة ظهور البطاقة في المندوس
export const RAR = [, { k: 'r1', n: 'عادي', e: 'Common' }, { k: 'r2', n: 'نادر', e: 'Rare' }, { k: 'r3', n: 'ملحمي', e: 'Epic' }, { k: 'r4', n: 'أسطوري', e: 'Legendary' }];
const RK = {}; ['', 'saluqi spear sword archer shield horse nasnas miqla khanjar ghawwas wolf malik zarqa hatim nasir juha rock oil sand bwall bsand', 'falcon ayyar camel naft hakim leopard falcons oryx tabbal hyena ostrich tfaq warl antar zeer majid yazan shammar imru kulayb marjana jazari scorp luban net bees btower bfire', 'manj himara ghoul scorpion lion elephant howdaj cata ram falaki zenobia yarubi abuzayd jazia tariq sindbad shehrazad mawiya arwa firnas thunder call banner hail bcannon bbal', 'duways daryah rukh dragon seadrake silat hamah ifrit hayya saladin baybars marid anqa julnar qutuz saqr hayy meteor'].forEach((l, i) => l.split(' ').forEach(k => { if (k) RK[k] = i; }));
export const RARE = k => RK[k] || 1;
// مستوى الفرق الجديدة يرتفع مع الحملة، فلا تبدأ الدمج من الصفر كل مرة
export const recruit = stage => 1 + Math.min(4, Math.floor((stage - 1) / 7));

// قذائف يضعها اللاعب بين قلاعه ويطلقها أثناء الحرب
export const SHELLS = {
  rock: { name: 'صخرة المنجنيق', cd: 24, r: 2, color: 0x9a8d79, desc: 'ضربة ثقيلة، ومضاعفة على المباني.' },
  oil: { name: 'قدر النفط', cd: 26, r: 2.6, color: 0xff7a1f, desc: 'حريق يستمر خمس ثوانٍ.' },
  scorp: { name: 'جرار العقارب', cd: 26, r: 2.7, color: 0x8bbf2f, desc: 'سمّ يؤذي الجنود ويبطّئهم. حيلة استخدمتها مملكة الحضر.' },
  luban: { name: 'دخان اللبان', cd: 30, r: 3, color: 0xf4e6c4, friendly: 1, desc: 'بخور ظفار: يداوي جنودك ويحميهم.' },
  thunder: { name: 'رعد الجبل', cd: 30, r: 2.5, color: 0x74c8ff, desc: 'يشلّ من يصيبه ثانيتين.' },
  sand: { name: 'دوّامة الرمل', cd: 28, r: 3, color: 0xe0ad63, desc: 'تدفع الخصوم إلى الخلف وتبطّئهم.' },
  net: { name: 'شبكة الصيّاد', cd: 25, r: 2.7, color: 0xd8c08a, desc: 'تثبّت من تحتها ثانيتين ونصف، وتُنزل الطائر إلى الأرض.' },
  bees: { name: 'خليّة النحل', cd: 27, r: 2.6, color: 0xffc62e, desc: 'سرب يلسع ست ثوانٍ كل من يبقى في مكانه.' },
  call: { name: 'سهم الفزعة', cd: 32, r: 1.6, color: 0x25c0b2, desc: 'إشارة ينزل عندها أربعة رمّاحة من قومك.' },
  banner: { name: 'راية الحرب', cd: 30, r: 3.2, color: 0xe8443a, friendly: 1, desc: 'جنودك حولها يضربون أقوى 30% سبع ثوانٍ.' },
  hail: { name: 'بَرَد الشتاء', cd: 30, r: 3, color: 0xbfe9ff, desc: 'يؤذي ويبطّئ مساحة واسعة خمس ثوانٍ.' },
  meteor: { name: 'النيزك', cd: 40, r: 2.4, color: 0xff5a1f, desc: 'أثقل قذيفة في اللعبة، وتترك الأرض مشتعلة.' },
};

export const BUILDS = {
  btower: { name: 'برج نبّالة', cost: 4, hp: 950, dmg: 70, as: .9, rg: 6, r: .7, air: 1, shot: 'arrow', desc: 'يرمي كل من يقترب، حتى الطائر.' },
  bcannon: { name: 'مدفع نحاس', cost: 5, hp: 850, dmg: 170, as: 1.9, rg: 5.6, r: .7, splash: 1.4, shot: 'ball', desc: 'قذيفة تصيب مجموعة على الأرض.' },
  bwall: { name: 'سور', cost: 2, hp: 1500, dmg: 0, as: 9, rg: 0, r: .95, desc: 'يوقف المشاة ويكسب لك وقتًا.' },
  bbal: { name: 'قوس الزيار', cost: 5, hp: 900, dmg: 430, as: 3.1, rg: 7.4, r: .7, air: 1, shot: 'arrow', desc: 'سهم ثقيل يصيب الكبار والطائر من بعيد.' },
  bfire: { name: 'خندق النار', cost: 3, hp: 1, dmg: 0, as: 9, rg: 0, r: 0, trap: 1, desc: 'يحرق كل من يمشي فوقه على الأرض.' },
  bsand: { name: 'رمال متحركة', cost: 2, hp: 1, dmg: 0, as: 9, rg: 0, r: 0, trap: 1, desc: 'تبطّئ من يمشي عليها إلى النصف.' },
};

export const HEROES = {
  malik: { name: 'مالك بن فهم', title: 'فاتح عُمان', era: 'قبل الإسلام', type: 'قائد', hp: 2300, dmg: 170, as: 1.1, rg: .8, sp: 1.35, r: .45, abl: 'فرسان الأزد', adesc: 'يستدعي خيّالين إلى جانبه.', bio: 'قاد الأزد إلى عُمان وهزم الفرس في معركة سلّوت حسب الرواية العُمانية.' },
  zarqa: { name: 'زرقاء اليمامة', title: 'حادّة البصر', era: 'قبل الإسلام', type: 'أسطورة', hp: 1300, dmg: 150, as: 1.1, rg: 6.2, sp: 1.25, r: .36, air: 1, shot: 'light', abl: 'نظرة بعيدة', adesc: 'تجمّد كل خصم في مدى واسع.', bio: 'يُضرب المثل ببصرها، وقيل إنها كانت ترى القادم من مسيرة ثلاثة أيام.' },
  antar: { name: 'عنترة بن شدّاد', title: 'فارس عبس', era: 'القرن السادس', type: 'قائد', hp: 2200, dmg: 200, as: 1, rg: .9, sp: 1.8, r: .55, mount: 1, abl: 'كرّة عبس', adesc: 'يقفز إلى أقرب تجمّع ويضرب من حوله.', bio: 'شاعر وفارس من أصحاب المعلقات، وصارت سيرته ملحمة شعبية.' },
  hatim: { name: 'حاتم الطائي', title: 'أكرم العرب', era: 'القرن السادس', type: 'قائد', hp: 2500, dmg: 130, as: 1.1, rg: .8, sp: 1.25, r: .42, abl: 'قِرى الضيف', adesc: 'يعطيك أربع قِرب ماء فورًا.', bio: 'شاعر طيّئ وفارسها، وصار اسمه مرادفًا للكرم.' },
  zeer: { name: 'الزير سالم', title: 'المهلهل', era: 'القرن الخامس', type: 'قائد', hp: 2100, dmg: 185, as: 1, rg: .8, sp: 1.45, r: .42, abl: 'ثأر كليب', adesc: 'سبع ثوانٍ من ضرب مضاعف السرعة يردّ له صحته.', bio: 'عديّ بن ربيعة التغلبي، بطل حكاية حرب البسوس.' },
  zenobia: { name: 'زنوبيا', title: 'ملكة تدمر', era: 'القرن الثالث', type: 'قائد', hp: 1500, dmg: 160, as: 1, rg: 5.8, sp: 1.3, r: .38, air: 1, shot: 'arrow', abl: 'مطر السهام', adesc: 'سهام متتابعة على أكبر تجمّع قريب.', bio: 'حكمت تدمر ووسّعت ملكها حتى مصر وواجهت روما.' },
  yazan: { name: 'سيف بن ذي يزن', title: 'ملك حِمْيَر', era: 'القرن السادس', type: 'قائد', hp: 2700, dmg: 150, as: 1.1, rg: .8, sp: 1.25, r: .44, abl: 'درع اليمن', adesc: 'يمنح من حوله درعًا يمتص الضرب.', bio: 'ملك يمني استعاد بلاده، وله سيرة شعبية طويلة.' },
  yarubi: { name: 'سلطان بن سيف اليعربي', title: 'محرّر مسقط', era: 'القرن السابع عشر', type: 'قائد', hp: 2000, dmg: 175, as: 1.3, rg: 4.8, sp: 1.2, r: .42, shot: 'ball', abl: 'مدافع القلعة', adesc: 'ثلاث قذائف على أقرب مبنى للخصم.', bio: 'الإمام الذي أخرج البرتغاليين من مسقط عام 1650، ويُنسب إليه بناء قلعة نزوى.' },
  saladin: { name: 'صلاح الدين الأيوبي', title: 'الناصر', era: 'القرن الثاني عشر', type: 'قائد', hp: 2600, dmg: 165, as: 1.1, rg: .8, sp: 1.35, r: .44, abl: 'راية النصر', adesc: 'يداوي من حوله ويزيد ضربهم ست ثوانٍ.', bio: 'مؤسس الدولة الأيوبية وصاحب معركة حطين عام 1187.' },
  sindbad: { name: 'السندباد', title: 'بحّار البصرة', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 1900, dmg: 170, as: .9, rg: .8, sp: 1.55, r: .4, abl: 'نداء الرخ', adesc: 'يستدعي الرخ ليقاتل معه.', bio: 'بحّار الحكايات السبع، وفي عُمان تُروى حكايته مع صحار.' },
  marid: { name: 'المارد', title: 'سجين القمقم', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 3200, dmg: 220, as: 1.6, rg: 1, sp: 1.1, r: .65, splash: 1.4, abl: 'زلزلة', adesc: 'يضرب الأرض فيدفع الخصوم ويؤذيهم.', bio: 'جنّي عظيم الخلقة، خرج من القمقم وعليه وعد لمن أطلقه.' },
  anqa: { name: 'العنقاء', title: 'طائر النار', era: 'أساطير العرب', type: 'أسطورة', hp: 1700, dmg: 165, as: 1.2, rg: 2.6, sp: 1.7, r: .6, air: 1, fly: 1, splash: 1.2, shot: 'fire', abl: 'رماد ونار', adesc: 'تحرق ما تحتها، وتنهض مرة واحدة بعد موتها.', bio: 'طائر يُضرب به المثل في المستحيل، وتقول الحكايات إنه يولد من رماده.' },
  tariq: { name: 'طارق بن زياد', title: 'فاتح الأندلس', era: 'القرن الثامن', type: 'قائد', hp: 2400, dmg: 175, as: 1.05, rg: .8, sp: 1.45, r: .44, abl: 'لا رجوع', adesc: 'كل جيشك في الميدان يضرب أقوى 30% ست ثوانٍ.', bio: 'عبر المضيق عام 711، ويحمل جبل طارق اسمه.' },
  baybars: { name: 'الظاهر بيبرس', title: 'أسد عين جالوت', era: 'القرن الثالث عشر', type: 'قائد', hp: 2500, dmg: 180, as: 1.05, rg: .8, sp: 1.75, r: .55, mount: 1, abl: 'صاعقة عين جالوت', adesc: 'ست صواعق تضرب خصومًا قريبين وتشلّهم.', bio: 'من قادة عين جالوت عام 1260 ثم سلطان المماليك، وله سيرة شعبية مشهورة.' },
  majid: { name: 'أحمد بن ماجد', title: 'أسد البحار', era: 'القرن الخامس عشر', type: 'قائد', hp: 1900, dmg: 150, as: 1.1, rg: 4.6, sp: 1.25, r: .4, air: 1, shot: 'light', abl: 'موجة المحيط', adesc: 'موجة تدفع كل الخصوم القريبين إلى الخلف.', bio: 'ملاح من جلفار، صاحب كتاب الفوائد في علم البحر.' },
  abuzayd: { name: 'أبو زيد الهلالي', title: 'فارس الحيلة', era: 'سيرة بني هلال', type: 'قائد', hp: 2200, dmg: 190, as: .95, rg: .8, sp: 1.55, r: .42, abl: 'ألف حيلة', adesc: 'يظهر معه ثلاثة عيّارين متخفّين.', bio: 'بطل السيرة الهلالية، عُرف بالشجاعة والتنكّر.' },
  jazia: { name: 'الجازية الهلالية', title: 'صاحبة الرأي', era: 'سيرة بني هلال', type: 'قائد', hp: 1600, dmg: 155, as: 1, rg: 5.4, sp: 1.3, r: .38, air: 1, shot: 'arrow', abl: 'كلمة الجازية', adesc: 'تقنع حتى ثلاثة خصوم بالانضمام إليك.', bio: 'كان لها رأي في مجلس بني هلال، وتُروى أشعارها إلى اليوم.' },
  shehrazad: { name: 'شهرزاد', title: 'راوية الليالي', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 1450, dmg: 140, as: 1.1, rg: 5.6, sp: 1.2, r: .37, air: 1, shot: 'light', abl: 'حكاية الليلة', adesc: 'ينام الخصوم القريبون ويتعافى جيشك.', bio: 'أنقذت نفسها وبنات مدينتها بالحكايات.' },
  shammar: { name: 'شمّر يهرعش', title: 'ملك سبأ وحمير', era: 'القرن الثالث', type: 'قائد', hp: 3000, dmg: 155, as: 1.2, rg: .8, sp: 1.15, r: .46, abl: 'سدّ مأرب', adesc: 'يبني ثلاثة أسوار أمامه 14 ثانية.', bio: 'وحّد ممالك اليمن القديم في أواخر القرن الثالث.' },
  julnar: { name: 'جلنار البحرية', title: 'راكبة التنين', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 2100, dmg: 185, as: 1.3, rg: 3.2, sp: 1.6, r: .7, air: 1, fly: 1, splash: 1.4, shot: 'ice', abl: 'زفير الأعماق', adesc: 'صقيع واسع يؤذي ويبطّئ خمس ثوانٍ.', bio: 'أميرة من مملكة البحر في الليالي، ونعطيها هنا تنينًا.' },
  nasir: { name: 'ناصر بن مرشد', title: 'موحّد عُمان', era: 'القرن السابع عشر', type: 'قائد', hp: 2500, dmg: 160, as: 1.05, rg: .8, sp: 1.35, r: .44, abl: 'حشد القبائل', adesc: 'يستدعي ثلاثة رمّاحة وسيّافين.', bio: 'أول أئمة اليعاربة، بويع عام 1624 وجمع قبائل عُمان.' },
  juha: { name: 'جحا', title: 'صاحب الحمار', era: 'حكايات الناس', type: 'أسطورة', hp: 2000, dmg: 130, as: 1.1, rg: .8, sp: 1.6, r: .5, mount: 1, abl: 'يوم لك ويوم عليهم', adesc: 'مرة يضحّك الخصوم فيقفون، ومرة يداوي جيشك، ومرة يجيب لك ماء.', bio: 'بطل النوادر من المغرب إلى الخليج، ونكتته فيها حكمة.' },
  imru: { name: 'امرؤ القيس', title: 'الملك الضلّيل', era: 'القرن السادس', type: 'قائد', hp: 1800, dmg: 150, as: 1.05, rg: 4.8, sp: 1.75, r: .5, air: 1, mount: 1, shot: 'arrow', abl: 'رحلة الصيد', adesc: 'يطلق خمسة سلوقية على الخصم.', bio: 'ابن ملك كندة وصاحب المعلقة، عاش يطلب ثأر أبيه.' },
  kulayb: { name: 'كليب بن ربيعة', title: 'سيّد تغلب', era: 'القرن الخامس', type: 'قائد', hp: 2800, dmg: 160, as: 1.15, rg: .8, sp: 1.25, r: .46, abl: 'حِمى كليب', adesc: 'يبعد الخصوم عنه ويعطي من حوله درعًا.', bio: 'كان يحمي الأرض فلا يدخلها أحد، ومقتله أشعل حرب البسوس.' },
  marjana: { name: 'مرجانة', title: 'صاحبة الجرار', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 1600, dmg: 175, as: .95, rg: .7, sp: 1.6, r: .37, abl: 'جرار الزيت', adesc: 'تشعل النار تحت ثلاثة خصوم.', bio: 'كشفت حيلة اللصوص الأربعين وأنقذت بيت علي بابا.' },
  jazari: { name: 'بديع الزمان الجزري', title: 'أبو الآلات', era: 'القرن الثاني عشر', type: 'قائد', hp: 1700, dmg: 150, as: 1.2, rg: 4.4, sp: 1.2, r: .4, shot: 'ball', abl: 'الآلة العجيبة', adesc: 'يركّب برجًا يرمي وحده 16 ثانية.', bio: 'مهندس كتب عن خمسين آلة عام 1206، منها ساعة الفيل.' },
  mawiya: { name: 'الملكة ماوية', title: 'ملكة تنوخ', era: 'القرن الرابع', type: 'قائد', hp: 2100, dmg: 175, as: 1.05, rg: 1, sp: 1.8, r: .55, mount: 1, abl: 'غارة الهجن', adesc: 'تستدعي هجّانين يرميان معها.', bio: 'قادت العرب ضد روما نحو عام 378 حتى طلبت الصلح.' },
  arwa: { name: 'الملكة أروى', title: 'السيدة الحرّة', era: 'القرن الثاني عشر', type: 'قائد', hp: 1700, dmg: 145, as: 1.1, rg: 5.2, sp: 1.2, r: .38, air: 1, shot: 'light', abl: 'عمارة جبلة', adesc: 'ترمّم أكثر قلاعك تضررًا وتداوي من حولها.', bio: 'حكمت اليمن الصليحي عقودًا من مدينة جبلة، وبنت الطرق والمدارس.' },
  firnas: { name: 'عباس بن فرناس', title: 'أول طيّار', era: 'القرن التاسع', type: 'قائد', hp: 1500, dmg: 155, as: 1.2, rg: 2.8, sp: 1.65, r: .5, air: 1, fly: 1, shot: 'light', abl: 'من فوق قرطبة', adesc: 'يرمي خمس قذائف على من تحته.', bio: 'عالم من الأندلس، تروي الكتب أنه حلّق بجناحين من ريش.' },
  qutuz: { name: 'سيف الدين قطز', title: 'سلطان عين جالوت', era: 'القرن الثالث عشر', type: 'قائد', hp: 2700, dmg: 195, as: 1.15, rg: .8, sp: 1.4, r: .45, abl: 'ضربة السلطان', adesc: 'ضربة هائلة على أقوى خصم قريب تشلّه.', bio: 'سلطان المماليك الذي قاد الجيش في عين جالوت عام 1260.' },
  saqr: { name: 'صقر قريش', title: 'عبد الرحمن الداخل', era: 'القرن الثامن', type: 'قائد', hp: 2300, dmg: 180, as: 1, rg: .8, sp: 1.55, r: .44, abl: 'أسراب الأندلس', adesc: 'يطلق ستة صقور تنقضّ على الخصم.', bio: 'نجا وحيدًا وعبر إلى الأندلس، وأسس إمارة قرطبة عام 756.' },
  hayy: { name: 'حيّ بن يقظان', title: 'ربيب الغزالة', era: 'قصة ابن طفيل', type: 'أسطورة', hp: 2200, dmg: 170, as: 1, rg: .8, sp: 1.65, r: .42, abl: 'نداء الوحوش', adesc: 'يأتيه أسد ونمر يقاتلان معه.', bio: 'ولد في جزيرة بلا بشر وربّته غزالة، وعرف العالم بعقله.' },
};
// ميزة دائمة يعطيها البطل للجيش كله. t: لمن، والباقي مضاعفات
export const AURA = {
  nasir: [{ t: 'melee', hp: 1.12 }, 'مشاة السيف والرمح: صحة +12%'], juha: [{ water: 1.08 }, 'الماء أسرع 8%'], imru: [{ t: 'mount', sp: 1.12, dmg: 1.08 }, 'الخيل والهجن أسرع 12% وأقوى 8%'], kulayb: [{ t: 'all', hp: 1.07 }, 'صحة الجيش +7%'], marjana: [{ t: 'melee', dmg: 1.12 }, 'مشاة السيف والرمح: ضرب +12%'], jazari: [{ shell: 1.25 }, 'القذائف تجهز أسرع 25%'], mawiya: [{ t: 'mount', hp: 1.18 }, 'الخيل والهجن: صحة +18%'], arwa: [{ fort: 1.15 }, 'القلاع أقوى 15%'], firnas: [{ t: 'fly', hp: 1.2 }, 'الطائر: صحة +20%'], qutuz: [{ t: 'all', dmg: 1.07 }, 'ضرب الجيش +7%'], saqr: [{ t: 'fly', dmg: 1.18, sp: 1.1 }, 'الطائر يضرب أقوى 18% وأسرع'], hayy: [{ t: 'beast', hp: 1.12, dmg: 1.12 }, 'الوحوش: صحة وضرب +12%'],
  malik: [{ t: 'mount', dmg: 1.2 }, 'الخيل والهجن ضربها +20%'], zarqa: [{ t: 'shot', rg: 1.12 }, 'مدى الرماة +12%'], antar: [{ t: 'melee', dmg: 1.12 }, 'ضرب المشاة +12%'], hatim: [{ water: 1.12 }, 'الماء أسرع 12%'], zeer: [{ self: 1, leech: .3 }, 'يسترد صحته من ضرباته'], zenobia: [{ t: 'shot', as: 1.12 }, 'رمي الرماة أسرع 12%'], yazan: [{ t: 'all', hp: 1.1 }, 'صحة الجيش +10%'], yarubi: [{ shell: 1.3 }, 'القذائف تجهز أسرع 30%'], saladin: [{ t: 'all', dmg: 1.08 }, 'ضرب الجيش +8%'], sindbad: [{ t: 'fly', dmg: 1.2 }, 'ضرب الطائر +20%'], marid: [{ t: 'leg', hp: 1.15 }, 'صحة الأساطير +15%'], anqa: [{ t: 'fly', hp: 1.2 }, 'صحة الطائر +20%'],
  tariq: [{ t: 'all', sp: 1.12 }, 'حركة الجيش أسرع 12%'], baybars: [{ t: 'mount', hp: 1.2 }, 'صحة الخيل والهجن +20%'], majid: [{ water: 1.06, shell: 1.15 }, 'الماء +6% والقذائف +15%'], abuzayd: [{ t: 'melee', sp: 1.15 }, 'المشاة أسرع 15%'], jazia: [{ t: 'shot', hp: 1.15 }, 'صحة الرماة +15%'], shehrazad: [{ abl: 1.2 }, 'قدرات البطلين أسرع 20%'], shammar: [{ fort: 1.12 }, 'صحة القلاع +12%'], julnar: [{ t: 'leg', dmg: 1.12 }, 'ضرب الأساطير +12%'],
};

export const DOCTRINES = {
  qalb: { name: 'القلب والجناحان', bonus: 'صحة وحدات الوسط +20%' },
  kamasha: { name: 'الكمّاشة', bonus: 'ضرب وحدات الجناحين +22%' },
  hilal: { name: 'الهلال', bonus: 'سرعة الضرب +15%' },
  karr: { name: 'الكرّ والفرّ', bonus: 'سرعة الحركة +18%، والبوق أسرع' },
  sadd: { name: 'السدّ', bonus: 'صحة الجميع +18%، والحركة أبطأ 10%' },
};

export const WEATHER = {
  clear: { name: 'صحو', desc: '' },
  storm: { name: 'عاصفة رملية', desc: 'مدى الرماة أقصر' },
  rain: { name: 'مطر', desc: 'الماء أسرع والخيل أبطأ' },
  noon: { name: 'حرّ القايلة', desc: 'الماء أبطأ والبئر أثمن' },
};

export const THEMES = {
  desert: 'الربع الخالي', coast: 'ساحل عُمان', mountain: 'الجبل الأخضر', ruins: 'تدمر', night: 'وادي الجن',
};

const R = (id, name, theme, boss, bossName, pool, hero) => ({ id, name, theme, boss, bossName, pool, hero });
export const REGIONS = [
  R('desert', 'الربع الخالي', 'desert', 'ghoul', 'غول الرمال', ['spear', 'saluqi', 'sword', 'archer', 'nasnas', 'shield', 'leopard', 'miqla', 'wolf', 'khanjar'], ['zeer', 'antar']),
  R('coast', 'ساحل عُمان', 'coast', 'daryah', 'بو درياه الكبير', ['sword', 'archer', 'falcon', 'shield', 'naft', 'horse', 'nasnas', 'falcons', 'seadrake', 'ghawwas', 'tfaq', 'khanjar'], ['sindbad', 'majid']),
  R('mountain', 'الجبل الأخضر', 'mountain', 'himara', 'حمارة القايلة العظمى', ['falcon', 'spear', 'horse', 'camel', 'himara', 'shield', 'manj', 'leopard', 'oryx', 'falcons', 'tabbal', 'hyena', 'warl'], ['nasir', 'shammar']),
  R('ruins', 'تدمر', 'ruins', 'rukh', 'رخ الأطلال', ['archer', 'horse', 'hakim', 'shield', 'manj', 'ayyar', 'camel', 'lion', 'elephant', 'scorpion', 'howdaj', 'cata', 'ram', 'falaki', 'ostrich'], ['zenobia', 'mawiya']),
  R('night', 'وادي الجن', 'night', 'dragon', 'تنين القمقم', ['ghoul', 'nasnas', 'duways', 'daryah', 'naft', 'hakim', 'rukh', 'dragon', 'scorpion', 'silat', 'hamah', 'ifrit', 'hayya'], ['marid', 'shehrazad']),
];
export const STAGES = REGIONS.length * 6;

// ما يُفتح بعد إنهاء كل مرحلة: u وحدة، h بطل، s قذيفة
export const UNLOCK = Object.fromEntries(`s:oil u:miqla|u:falcon u:wolf|u:nasnas h:antar|s:scorp u:falcons|h:hatim u:leopard u:khanjar|u:ghoul h:zeer|u:naft s:luban h:nasir|h:majid u:ghawwas s:net|u:hakim u:oryx h:juha|u:ayyar s:thunder u:tabbal|h:zenobia u:hyena h:imru|u:daryah h:sindbad|u:camel s:sand h:kulayb|h:abuzayd u:ostrich s:bees|u:manj u:scorpion|h:yazan u:tfaq h:marjana|u:lion s:call u:warl|u:himara h:shammar h:jazari|h:jazia u:howdaj s:banner|u:elephant h:mawiya|h:tariq u:cata h:arwa|u:seadrake h:firnas|h:yarubi u:falaki s:hail|u:rukh h:baybars|h:shehrazad u:ram h:qutuz|h:saladin u:hamah|h:marid u:silat s:meteor|u:duways h:julnar h:saqr|u:dragon u:ifrit|h:anqa u:hayya h:hayy`.split('|').map((l, i) => [i + 1, l.split(' ')]));

export const EMOTES = ['حيّاك الله', 'كفو!', 'قوية!', 'هاردلك', 'لعبة حلوة', 'وين الفزعة؟'];

export const BOTS = ['سيف الظاهرة', 'شهم العين', 'بنت الريف', 'ولد المكلّا', 'ذيب نجد', 'غزال صلالة', 'راعي الهجن', 'نوخذة صور', 'فارس حائل', 'صقر الجهراء', 'مها البادية', 'حارس البحرين', 'ليث صنعاء', 'ريم الدوحة'];

export const TASKS = [
  { k: 'win', n: 2, t: 'انتصر في معركتين', g: 250 }, { k: 'win', n: 4, t: 'انتصر في 4 معارك', g: 450 },
  { k: 'fort', n: 5, t: 'اهدم 5 قلاع', g: 250 }, { k: 'fort', n: 9, t: 'اهدم 9 قلاع', g: 420 },
  { k: 'dep', n: 20, t: 'انشر 20 مجموعة أثناء القتال', g: 200 }, { k: 'abl', n: 5, t: 'استخدم قدرة بطلك 5 مرات', g: 200 },
  { k: 'horn', n: 3, t: 'انفخ بوق الكرّ والفرّ 3 مرات', g: 180 }, { k: 'arena', n: 2, t: 'هاجم خصمين في الساحة', g: 260 },
  { k: 'up', n: 1, t: 'طوّر جيش حرب أو بطلًا', g: 180 }, { k: 'camp', n: 1, t: 'أكمل مرحلة في الحملة', g: 260 },
  { k: 'clean', n: 1, t: 'انتصر بدون أن تخسر قلعة', g: 300 }, { k: 'quick', n: 1, t: 'انتصر في أقل من 90 ثانية', g: 300 }, { k: 'small', n: 1, t: 'انتصر بعشر فرق أو أقل في المربعات', g: 320 }, { k: 'goal', n: 1, t: 'أكمل مرحلة لها هدف خاص', g: 320 }, { k: 'hold', n: 1, t: 'انتصر والبطلان على «يدافع»', g: 280 }, { k: 'plan', n: 1, t: 'عدّل خط جيشك', g: 150 }, { k: 'merge', n: 2, t: 'ادمج فرقًا متشابهة مرتين', g: 180 }, { k: 'shl', n: 4, t: 'أطلق 4 قذائف', g: 220 }, { k: 'kill', n: 60, t: 'اهزم 60 مقاتلًا', g: 240 },
];
export const STREAK = [{ g: 200 }, { g: 300 }, { p: 10 }, { g: 500 }, { p: 15 }, { g: 800 }, { p: 40 }];

export const fortCost = lv => Math.round(300 * Math.pow(1.5, lv - 1) / 10) * 10;
export const CHESTS = { free: { name: 'مندوس الوقت', n: 7, every: 3 * 36e5 }, wood: { name: 'مندوس خشب', n: 8, g: 300 }, silver: { name: 'مندوس فضة', n: 18, g: 750 }, pearl: { name: 'مندوس لؤلؤ', n: 22, p: 20, rare: 1 } };
export const PRESETDECK = ['spear', 'sword', 'archer', 'shield', 'horse', 'saluqi'];

// معاملات توازن خط الجيش والأبطال، يحسبها tools/units.mjs حتى تتساوى القيمة مقابل الثمن
export const TUNE = { saluqi: 1.21, spear: 0.67, sword: 1.00, archer: 0.78, falcon: 0.98, ayyar: 1.14, shield: 0.92, horse: 1.00, camel: 0.87, naft: 0.39, hakim: 0.86, manj: 1.90, nasnas: 1.43, himara: 1.10, ghoul: 1.06, duways: 0.84, daryah: 0.56, rukh: 0.64, leopard: 1.18, falcons: 0.63, oryx: 0.93, scorpion: 1.01, lion: 0.82, elephant: 0.47, dragon: 0.35, seadrake: 0.40, malik: 1.00, zarqa: 1.96, antar: 0.91, hatim: 2.00, zeer: 1.25, zenobia: 0.82, yazan: 0.64, yarubi: 1.97, saladin: 1.03, sindbad: 1.70, marid: 1.21, anqa: 0.74, tariq: 1.87, baybars: 0.76, majid: 1.90, abuzayd: 0.73, jazia: 0.93, shehrazad: 1.88, shammar: 1.86, julnar: 0.83, miqla: 0.84, khanjar: 0.67, ghawwas: 0.76, wolf: 1.42, tabbal: 1.46, hyena: 1.08, ostrich: 0.99, tfaq: 1.07, warl: 0.72, howdaj: 0.76, cata: 0.83, ram: 1.10, falaki: 0.41, silat: 0.75, hamah: 0.86, ifrit: 0.43, hayya: 0.40, nasir: 0.97, juha: 1.56, imru: 1.77, kulayb: 0.74, marjana: 1.08, jazari: 1.40, mawiya: 0.65, arwa: 2.00, firnas: 1.23, qutuz: 1.18, saqr: 1.17, hayy: 1.34 };

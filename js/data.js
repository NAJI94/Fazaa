// بيانات اللعبة: الوحدات والأبطال والمباني والخطط والحملة. كل الأرقام التي تضبط التوازن هنا.

export const W = 18, H = 32, TPS = 20;
export const CAP_ATT = 18, CAP_DEF = 24, DECK = 6, MAXLV = 10, LIVE_LV = 5;
export const BRIDGES = [3.5, 9, 14.5], BHALF = [1.35, 2.3, 1.35];
export const COLS = 7, ROWS = 4;
export const cellX = c => 1.8 + c * 2.4;
export const cellY = r => 13.6 - r * 1.8; // الصف 0 هو الأمامي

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
};

export const BUILDS = {
  btower: { name: 'برج نبّالة', cost: 4, hp: 950, dmg: 70, as: .9, rg: 6, r: .7, air: 1, shot: 'arrow', desc: 'يرمي كل من يقترب، حتى الطائر.' },
  bcannon: { name: 'مدفع نحاس', cost: 5, hp: 850, dmg: 170, as: 1.9, rg: 5.6, r: .7, splash: 1.4, shot: 'ball', desc: 'قذيفة تصيب مجموعة على الأرض.' },
  bwall: { name: 'سور', cost: 2, hp: 1500, dmg: 0, as: 9, rg: 0, r: .95, desc: 'يوقف المشاة ويكسب لك وقتًا.' },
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
};

export const DOCTRINES = {
  qalb: { name: 'القلب والجناحان', bonus: 'صحة وحدات الوسط +20%', cells: [[3, 0], [2, 0], [4, 0], [3, 1], [0, 1], [6, 1], [2, 2], [4, 2], [3, 3], [1, 1], [5, 1]] },
  kamasha: { name: 'الكمّاشة', bonus: 'ضرب وحدات الجناحين +22%', cells: [[0, 0], [6, 0], [1, 0], [5, 0], [0, 1], [6, 1], [1, 2], [5, 2], [3, 3], [0, 2], [6, 2]] },
  hilal: { name: 'الهلال', bonus: 'سرعة الضرب +15%', cells: [[3, 2], [2, 1], [4, 1], [1, 0], [5, 0], [2, 2], [4, 2], [3, 3], [0, 0], [6, 0], [1, 1]] },
  karr: { name: 'الكرّ والفرّ', bonus: 'سرعة الحركة +18%، والبوق أسرع', cells: [[1, 0], [3, 0], [5, 0], [2, 1], [4, 1], [0, 2], [6, 2], [2, 3], [4, 3], [1, 2], [5, 2]] },
  sadd: { name: 'السدّ', bonus: 'صحة الجميع +18%، والحركة أبطأ 10%', cells: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [2, 1], [4, 1], [3, 1], [1, 2], [5, 2], [3, 2]] },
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
  R('desert', 'الربع الخالي', 'desert', 'ghoul', 'غول الرمال', ['spear', 'saluqi', 'sword', 'archer', 'nasnas', 'shield'], 'zeer'),
  R('coast', 'ساحل عُمان', 'coast', 'daryah', 'بو درياه الكبير', ['sword', 'archer', 'falcon', 'shield', 'naft', 'horse', 'nasnas'], 'sindbad'),
  R('mountain', 'الجبل الأخضر', 'mountain', 'himara', 'حمارة القايلة العظمى', ['falcon', 'spear', 'horse', 'camel', 'himara', 'shield', 'manj'], 'malik'),
  R('ruins', 'تدمر', 'ruins', 'rukh', 'رخ الأطلال', ['archer', 'horse', 'hakim', 'shield', 'manj', 'ayyar', 'camel'], 'zenobia'),
  R('night', 'وادي الجن', 'night', 'duways', 'أم الدويس', ['ghoul', 'nasnas', 'duways', 'daryah', 'naft', 'hakim', 'rukh'], 'marid'),
];
export const STAGES = REGIONS.length * 6;

// ما يُفتح بعد إنهاء كل مرحلة
export const UNLOCK = { 2: 'u:falcon', 3: 'u:nasnas', 5: 'h:zarqa', 6: 'u:ghoul', 7: 'u:naft', 8: 'h:antar', 9: 'u:hakim', 10: 'u:ayyar', 12: 'u:daryah', 11: 'h:hatim', 13: 'u:camel', 14: 'h:zenobia', 15: 'u:manj', 17: 'h:zeer', 18: 'u:himara', 20: 'h:yazan', 21: 'h:sindbad', 23: 'h:yarubi', 24: 'u:rukh', 26: 'h:saladin', 28: 'h:marid', 30: 'h:anqa', 29: 'u:duways' };

export const EMOTES = ['حيّاك الله', 'كفو!', 'قوية!', 'هاردلك', 'لعبة حلوة', 'وين الفزعة؟'];

export const BOTS = ['سيف الظاهرة', 'شهم العين', 'بنت الريف', 'ولد المكلّا', 'ذيب نجد', 'غزال صلالة', 'راعي الهجن', 'نوخذة صور', 'فارس حائل', 'صقر الجهراء', 'مها البادية', 'حارس البحرين', 'ليث صنعاء', 'ريم الدوحة'];

export const TASKS = [
  { k: 'win', n: 2, t: 'انتصر في معركتين', g: 250 }, { k: 'win', n: 4, t: 'انتصر في 4 معارك', g: 450 },
  { k: 'fort', n: 5, t: 'اهدم 5 قلاع', g: 250 }, { k: 'fort', n: 9, t: 'اهدم 9 قلاع', g: 420 },
  { k: 'dep', n: 20, t: 'انشر 20 مجموعة أثناء القتال', g: 200 }, { k: 'abl', n: 5, t: 'استخدم قدرة بطلك 5 مرات', g: 200 },
  { k: 'horn', n: 3, t: 'انفخ بوق الكرّ والفرّ 3 مرات', g: 180 }, { k: 'arena', n: 2, t: 'هاجم خصمين في الساحة', g: 260 },
  { k: 'up', n: 1, t: 'طوّر وحدة أو بطلًا', g: 180 }, { k: 'camp', n: 1, t: 'أكمل مرحلة في الحملة', g: 260 },
  { k: 'plan', n: 1, t: 'عدّل خطة واحفظها', g: 150 }, { k: 'kill', n: 60, t: 'اهزم 60 مقاتلًا', g: 240 },
];
export const STREAK = [{ g: 200 }, { g: 300 }, { p: 10 }, { g: 500 }, { p: 15 }, { g: 800 }, { p: 40 }];

export const upCost = lv => Math.round(120 * Math.pow(1.55, lv - 1) / 10) * 10;
export const upShards = lv => [0, 4, 8, 14, 22, 32, 45, 60, 80, 105][lv] || 0;
export const PRESETDECK = ['spear', 'sword', 'archer', 'shield', 'horse', 'saluqi'];

// بيانات اللعبة: الوحدات والأبطال والمباني والخطط والحملة. كل الأرقام التي تضبط التوازن هنا.

export const W = 18, H = 32, TPS = 20;
export const DECK = 6, MAXLV = 10, LIVE_LV = 5, MAXSHELL = 3, MAXBUILD = 5;
export const BRIDGES = [3.5, 9, 14.5], BHALF = [1.35, 2.3, 1.35];
export const COLS = 7, ROWS = 5;
export const cellX = c => 1.8 + c * 2.4;
export const cellY = r => 13.4 - r * 1.35; // الصف 0 هو الأمامي
// مواقع الأبطال الثابتة: ثلاثة أمام الجسور واثنان خلف الجيش. ومواقع القذائف بين القلاع
export const POSTS = [[3.5, 14.5], [9, 14.5], [14.5, 14.5], [6.1, 6.2], [11.9, 6.2]];
export const SITES = [[1.2, 3.5], [5.4, 3.3], [12.6, 3.3], [16.8, 3.5]];
// البطاقات: من المستوى L إلى L+1 تحتاج L بطاقة. المجموع للمستوى 10 هو 46 بطاقة
export const cum = L => 1 + L * (L - 1) / 2; export const lvOfCards = n => { let L = 1; while (L < 10 && n >= cum(L + 1)) L++; return L; };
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
};
// ميزة كل وحدة عند المستوى الخامس. والمستوى العاشر يزيد الصحة والضرب 20%
export const PERKS = {
  saluqi: [{ sp: 1.25 }, 'أسرع 25%'], spear: [{ splash: .9 }, 'طعنة تصيب أكثر من خصم'], sword: [{ arm: .8 }, 'يصدّ خُمس الضرر'], archer: [{ multi: 1 }, 'سهمان بدل سهم'], falcon: [{ stun: .5 }, 'صقره يشلّ الهدف نصف ثانية'], ayyar: [{ dmg: 1.3 }, 'ضربته أقوى 30%'],
  shield: [{ arm: .72 }, 'يصدّ 28% من الضرر'], horse: [{ arm: .85, sp: 1.1 }, 'درع للخيل وسرعة'], camel: [{ multi: 1 }, 'سهمان بدل سهم'], naft: [{ splash: 2.3 }, 'انفجار أوسع'], hakim: [{ dmg: 1.4 }, 'علاج أقوى 40%'], manj: [{ splash: 2 }, 'صخرة تتشظّى'], nasnas: [{ leech: .3 }, 'يمتص صحة خصمه'],
  himara: [{ stun: .5 }, 'رفستها تُفقد الوعي'], ghoul: [{ arm: .78 }, 'جلد غليظ'], duways: [{ leech: .3 }, 'تمتص صحة خصمها'], daryah: [{ splash: 2.3 }, 'موجة أوسع'], rukh: [{ hp: 1.25 }, 'صحة أعلى 25%'],
  leopard: [{ leech: .25 }, 'يمتص صحة فريسته'], falcons: [{ dmg: 1.25 }, 'انقضاض أقوى 25%'], oryx: [{ hp: 1.25 }, 'صحة أعلى 25%'], scorpion: [{ splash: 1.3 }, 'يلسع مجموعة'], lion: [{ dmg: 1.25 }, 'ضربة أقوى 25%'], elephant: [{ arm: .78 }, 'درع حديد'], dragon: [{ splash: 2.2 }, 'لهب أوسع'], seadrake: [{ splash: 2.1 }, 'صقيع أوسع'],
};
export const RARE = k => UNITS[k].kind === 'أسطورة' ? 3 : UNITS[k].cost >= 4 || UNITS[k].kind === 'وحش' ? 2 : 1;

// قذائف يضعها اللاعب بين قلاعه ويطلقها أثناء الحرب
export const SHELLS = {
  rock: { name: 'صخرة المنجنيق', cd: 24, r: 2, color: 0x9a8d79, desc: 'ضربة ثقيلة، ومضاعفة على المباني.' },
  oil: { name: 'قدر النفط', cd: 26, r: 2.6, color: 0xff7a1f, desc: 'حريق يستمر خمس ثوانٍ.' },
  scorp: { name: 'جرار العقارب', cd: 26, r: 2.7, color: 0x8bbf2f, desc: 'سمّ يؤذي الجنود ويبطّئهم. حيلة استخدمتها مملكة الحضر.' },
  luban: { name: 'دخان اللبان', cd: 30, r: 3, color: 0xf4e6c4, friendly: 1, desc: 'بخور ظفار: يداوي جنودك ويحميهم.' },
  thunder: { name: 'رعد الجبل', cd: 30, r: 2.5, color: 0x74c8ff, desc: 'يشلّ من يصيبه ثانيتين.' },
  sand: { name: 'دوّامة الرمل', cd: 28, r: 3, color: 0xe0ad63, desc: 'تدفع الخصوم إلى الخلف وتبطّئهم.' },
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
  tariq: { name: 'طارق بن زياد', title: 'فاتح الأندلس', era: 'القرن الثامن', type: 'قائد', hp: 2400, dmg: 175, as: 1.05, rg: .8, sp: 1.45, r: .44, abl: 'لا رجوع', adesc: 'كل جيشك في الميدان يضرب أقوى 30% ست ثوانٍ.', bio: 'عبر المضيق عام 711، ويحمل جبل طارق اسمه.' },
  baybars: { name: 'الظاهر بيبرس', title: 'أسد عين جالوت', era: 'القرن الثالث عشر', type: 'قائد', hp: 2500, dmg: 180, as: 1.05, rg: .8, sp: 1.75, r: .55, mount: 1, abl: 'صاعقة عين جالوت', adesc: 'ست صواعق تضرب خصومًا قريبين وتشلّهم.', bio: 'من قادة عين جالوت عام 1260 ثم سلطان المماليك، وله سيرة شعبية مشهورة.' },
  majid: { name: 'أحمد بن ماجد', title: 'أسد البحار', era: 'القرن الخامس عشر', type: 'قائد', hp: 1900, dmg: 150, as: 1.1, rg: 4.6, sp: 1.25, r: .4, air: 1, shot: 'light', abl: 'موجة المحيط', adesc: 'موجة تدفع كل الخصوم القريبين إلى الخلف.', bio: 'ملاح من جلفار، صاحب كتاب الفوائد في علم البحر.' },
  abuzayd: { name: 'أبو زيد الهلالي', title: 'فارس الحيلة', era: 'سيرة بني هلال', type: 'قائد', hp: 2200, dmg: 190, as: .95, rg: .8, sp: 1.55, r: .42, abl: 'ألف حيلة', adesc: 'يظهر معه ثلاثة عيّارين متخفّين.', bio: 'بطل السيرة الهلالية، عُرف بالشجاعة والتنكّر.' },
  jazia: { name: 'الجازية الهلالية', title: 'صاحبة الرأي', era: 'سيرة بني هلال', type: 'قائد', hp: 1600, dmg: 155, as: 1, rg: 5.4, sp: 1.3, r: .38, air: 1, shot: 'arrow', abl: 'كلمة الجازية', adesc: 'تقنع حتى ثلاثة خصوم بالانضمام إليك.', bio: 'كان لها رأي في مجلس بني هلال، وتُروى أشعارها إلى اليوم.' },
  shehrazad: { name: 'شهرزاد', title: 'راوية الليالي', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 1450, dmg: 140, as: 1.1, rg: 5.6, sp: 1.2, r: .37, air: 1, shot: 'light', abl: 'حكاية الليلة', adesc: 'ينام الخصوم القريبون ويتعافى جيشك.', bio: 'أنقذت نفسها وبنات مدينتها بالحكايات.' },
  shammar: { name: 'شمّر يهرعش', title: 'ملك سبأ وحمير', era: 'القرن الثالث', type: 'قائد', hp: 3000, dmg: 155, as: 1.2, rg: .8, sp: 1.15, r: .46, abl: 'سدّ مأرب', adesc: 'يبني ثلاثة أسوار أمامه 14 ثانية.', bio: 'وحّد ممالك اليمن القديم في أواخر القرن الثالث.' },
  julnar: { name: 'جلنار البحرية', title: 'راكبة التنين', era: 'ألف ليلة وليلة', type: 'أسطورة', hp: 2100, dmg: 185, as: 1.3, rg: 3.2, sp: 1.6, r: .7, air: 1, fly: 1, splash: 1.4, shot: 'ice', abl: 'زفير الأعماق', adesc: 'صقيع واسع يؤذي ويبطّئ خمس ثوانٍ.', bio: 'أميرة من مملكة البحر في الليالي، ونعطيها هنا تنينًا.' },
};
// ميزة دائمة يعطيها البطل للجيش كله. t: لمن، والباقي مضاعفات
export const AURA = {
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
  R('desert', 'الربع الخالي', 'desert', 'ghoul', 'غول الرمال', ['spear', 'saluqi', 'sword', 'archer', 'nasnas', 'shield', 'leopard'], ['zeer', 'antar']),
  R('coast', 'ساحل عُمان', 'coast', 'daryah', 'بو درياه الكبير', ['sword', 'archer', 'falcon', 'shield', 'naft', 'horse', 'nasnas', 'falcons', 'seadrake'], ['sindbad', 'majid']),
  R('mountain', 'الجبل الأخضر', 'mountain', 'himara', 'حمارة القايلة العظمى', ['falcon', 'spear', 'horse', 'camel', 'himara', 'shield', 'manj', 'leopard', 'oryx', 'falcons'], ['malik', 'shammar']),
  R('ruins', 'تدمر', 'ruins', 'rukh', 'رخ الأطلال', ['archer', 'horse', 'hakim', 'shield', 'manj', 'ayyar', 'camel', 'lion', 'elephant', 'scorpion'], ['zenobia', 'baybars']),
  R('night', 'وادي الجن', 'night', 'dragon', 'تنين القمقم', ['ghoul', 'nasnas', 'duways', 'daryah', 'naft', 'hakim', 'rukh', 'dragon', 'scorpion'], ['marid', 'shehrazad']),
];
export const STAGES = REGIONS.length * 6;

// ما يُفتح بعد إنهاء كل مرحلة: u وحدة، h بطل، s قذيفة
export const UNLOCK = { 1: ['s:oil'], 2: ['u:falcon'], 3: ['u:nasnas', 'h:antar'], 4: ['s:scorp', 'u:falcons'], 5: ['h:hatim', 'u:leopard'], 6: ['u:ghoul', 'h:zeer'], 7: ['u:naft', 's:luban'], 8: ['h:majid'], 9: ['u:hakim', 'u:oryx'], 10: ['u:ayyar', 's:thunder'], 11: ['h:zenobia'], 12: ['u:daryah', 'h:sindbad'], 13: ['u:camel', 's:sand'], 14: ['h:abuzayd'], 15: ['u:manj', 'u:scorpion'], 16: ['h:yazan'], 17: ['u:lion'], 18: ['u:himara', 'h:shammar'], 19: ['h:jazia'], 20: ['u:elephant'], 21: ['h:tariq'], 22: ['u:seadrake'], 23: ['h:yarubi'], 24: ['u:rukh', 'h:baybars'], 25: ['h:shehrazad'], 26: ['h:saladin'], 27: ['h:marid'], 28: ['u:duways', 'h:julnar'], 29: ['u:dragon'], 30: ['h:anqa'] };

export const EMOTES = ['حيّاك الله', 'كفو!', 'قوية!', 'هاردلك', 'لعبة حلوة', 'وين الفزعة؟'];

export const BOTS = ['سيف الظاهرة', 'شهم العين', 'بنت الريف', 'ولد المكلّا', 'ذيب نجد', 'غزال صلالة', 'راعي الهجن', 'نوخذة صور', 'فارس حائل', 'صقر الجهراء', 'مها البادية', 'حارس البحرين', 'ليث صنعاء', 'ريم الدوحة'];

export const TASKS = [
  { k: 'win', n: 2, t: 'انتصر في معركتين', g: 250 }, { k: 'win', n: 4, t: 'انتصر في 4 معارك', g: 450 },
  { k: 'fort', n: 5, t: 'اهدم 5 قلاع', g: 250 }, { k: 'fort', n: 9, t: 'اهدم 9 قلاع', g: 420 },
  { k: 'dep', n: 20, t: 'انشر 20 مجموعة أثناء القتال', g: 200 }, { k: 'abl', n: 5, t: 'استخدم قدرة بطلك 5 مرات', g: 200 },
  { k: 'horn', n: 3, t: 'انفخ بوق الكرّ والفرّ 3 مرات', g: 180 }, { k: 'arena', n: 2, t: 'هاجم خصمين في الساحة', g: 260 },
  { k: 'up', n: 1, t: 'رقِّ وحدة أو بطلًا', g: 180 }, { k: 'camp', n: 1, t: 'أكمل مرحلة في الحملة', g: 260 },
  { k: 'plan', n: 1, t: 'عدّل خط جيشك', g: 150 }, { k: 'merge', n: 2, t: 'ادمج فرقتين في خط الجيش', g: 180 }, { k: 'shl', n: 4, t: 'أطلق 4 قذائف', g: 220 }, { k: 'kill', n: 60, t: 'اهزم 60 مقاتلًا', g: 240 },
];
export const STREAK = [{ g: 200 }, { g: 300 }, { p: 10 }, { g: 500 }, { p: 15 }, { g: 800 }, { p: 40 }];

export const fortCost = lv => Math.round(300 * Math.pow(1.5, lv - 1) / 10) * 10;
export const CHESTS = { free: { name: 'مندوس الوقت', n: 4, every: 3 * 36e5 }, wood: { name: 'مندوس خشب', n: 5, g: 300 }, silver: { name: 'مندوس فضة', n: 11, g: 750 }, pearl: { name: 'مندوس لؤلؤ', n: 14, p: 20, rare: 1 } };
export const PRESETDECK = ['spear', 'sword', 'archer', 'shield', 'horse', 'saluqi'];

// معاملات توازن خط الجيش والأبطال، يحسبها tools/units.mjs حتى تتساوى القيمة مقابل الثمن
export const TUNE = { saluqi: 1.13, spear: 0.64, sword: 1.00, archer: 0.81, falcon: 1.07, ayyar: 1.19, shield: 0.97, horse: 0.96, camel: 1.04, naft: 0.44, hakim: 1.11, manj: 1.80, nasnas: 1.30, himara: 1.08, ghoul: 0.97, duways: 0.82, daryah: 0.62, rukh: 0.68, leopard: 1.12, falcons: 0.67, oryx: 0.90, scorpion: 0.98, lion: 0.82, elephant: 0.50, dragon: 0.46, seadrake: 0.50, malik: 1.00, zarqa: 1.86, antar: 1.03, hatim: 1.53, zeer: 1.18, zenobia: 1.44, yazan: 0.95, yarubi: 1.31, saladin: 0.98, sindbad: 1.30, marid: 0.90, anqa: 0.65, tariq: 1.27, baybars: 0.96, majid: 1.29, abuzayd: 0.84, jazia: 1.64, shehrazad: 1.79, shammar: 1.34, julnar: 0.91 };

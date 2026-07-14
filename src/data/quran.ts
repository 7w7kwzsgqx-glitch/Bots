// Static Islamic Data for the Al-Thaker Web Application

export interface Surah {
  id: number;
  name: string;
  englishName: string;
  versesCount: number;
  revelationType: "مكية" | "مدنية";
  verses: { number: number; text: string; translation: string }[];
}

export interface IslamicReminder {
  id: string;
  text: string;
  author: string;
}

export interface WorshipBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAtStreak: number;
}

export const SURAHS: Surah[] = [
  {
    id: 1,
    name: "الفاتحة",
    englishName: "Al-Fatihah",
    versesCount: 7,
    revelationType: "مكية",
    verses: [
      { number: 1, text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", translation: "In the name of Allah, the Entirely Merciful, the Especially Merciful." },
      { number: 2, text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translation: "All praise is [due] to Allah, Lord of the worlds -" },
      { number: 3, text: "الرَّحْمَٰنِ الرَّحِيمِ", translation: "The Entirely Merciful, the Especially Merciful," },
      { number: 4, text: "مَالِكِ يَوْمِ الدِّينِ", translation: "Sovereign of the Day of Recompense." },
      { number: 5, text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", translation: "It is You we worship and You we ask for help." },
      { number: 6, text: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", translation: "Guide us to the straight path -" },
      { number: 7, text: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", translation: "The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray." }
    ]
  },
  {
    id: 67,
    name: "الملك",
    englishName: "Al-Mulk",
    versesCount: 5, // Truncated for token optimization and premium mockup feel
    revelationType: "مكية",
    verses: [
      { number: 1, text: "تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", translation: "Blessed is He in whose hand is dominion, and He is over all things competent -" },
      { number: 2, text: "الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ", translation: "[He] who created death and life to test you [as to] which of you is best in deed - and He is the Exalted in Might, the Forgiving -" },
      { number: 3, text: "الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ", translation: "[And] who created seven heavens in layers. You do not see in the creation of the Most Merciful any inconsistency. So return [your] vision [to the sky]; do you see any breaks?" },
      { number: 4, text: "ثُمَّ ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَنقَلِبْ إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ", translation: "Then return [your] vision twice again. [Your] vision will return to you humbled while it is fatigued." },
      { number: 5, text: "وَلَقَدْ زَيَّنَّا السَّمَاءَ الدُّنْيَا بِمَصَابِيحَ وَجَعَلْنَاهَا رُجُومًا لِّلشَّيَاطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ السَّعِيرِ", translation: "And We have certainly beautified the nearest heaven with stars and have made them thrown stones for the devils and have prepared for them the punishment of the Blaze." }
    ]
  },
  {
    id: 110,
    name: "النصر",
    englishName: "An-Nasr",
    versesCount: 3,
    revelationType: "مدنية",
    verses: [
      { number: 1, text: "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ", translation: "When the victory of Allah has come and the conquest," },
      { number: 2, text: "وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا", translation: "And you see the people entering into the religion of Allah in multitudes," },
      { number: 3, text: "فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا", translation: "Then exalt [Him] with praise of your Lord and ask forgiveness of Him. Indeed, He is ever Accepting of repentance." }
    ]
  },
  {
    id: 112,
    name: "الإخلاص",
    englishName: "Al-Ikhlas",
    versesCount: 4,
    revelationType: "مكية",
    verses: [
      { number: 1, text: "قُلْ هُوَ اللَّهِ أَحَدٌ", translation: "Say, 'He is Allah, [who is] One," },
      { number: 2, text: "اللَّهِ الصَّمَدُ", translation: "Allah, the Eternal Refuge." },
      { number: 3, text: "لَمْ يَلِدْ وَلَمْ يُولَدْ", translation: "He neither begets nor is born," },
      { number: 4, text: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translation: "Nor is there to Him any equivalent.'" }
    ]
  },
  {
    id: 113,
    name: "الفلق",
    englishName: "Al-Falaq",
    versesCount: 5,
    revelationType: "مكية",
    verses: [
      { number: 1, text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translation: "Say, 'I seek refuge in the Lord of daybreak" },
      { number: 2, text: "مِن شَرِّ مَا خَلَقَ", translation: "From the evil of that which He created" },
      { number: 3, text: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", translation: "And from the evil of darkness when it settles" },
      { number: 4, text: "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", translation: "And from the evil of the blowers in knots" },
      { number: 5, text: "مِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translation: "And from the evil of an envier when he envies.'" }
    ]
  },
  {
    id: 114,
    name: "الناس",
    englishName: "An-Nas",
    versesCount: 6,
    revelationType: "مكية",
    verses: [
      { number: 1, text: "قُل * أَعُوذُ بِرَبِّ النَّاسِ", translation: "Say, 'I seek refuge in the Lord of mankind," },
      { number: 2, text: "مَلِكِ النَّاسِ", translation: "The Sovereign of mankind," },
      { number: 3, text: "إِلَٰهِ النَّاسِ", translation: "The God of mankind," },
      { number: 4, text: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", translation: "From the evil of the retreating whisperer -" },
      { number: 5, text: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", translation: "Who whispers [evil] into the breasts of mankind -" },
      { number: 6, text: "مِنَ الْجِنَّةِ وَالنَّاسِ", translation: "From among the jinn and mankind.'" }
    ]
  }
];

export const REMINDERS: IslamicReminder[] = [
  { id: "1", text: "الصلاة تجلب الرزق، وتحفظ الصحة، وتدفع الأذى، وتطرد الداء، وتقوي القلب.", author: "ابن القيم" },
  { id: "2", text: "عجباً لأمر المؤمن إن أمره كله خير، وليس ذاك لأحد إلا للمؤمن، إن أصابته سراء شكر فكان خيراً له، وإن أصابته ضراء صبر فكان خيراً له.", author: "الرسول محمد ﷺ" },
  { id: "3", text: "من لزم الاستغفار جعل الله له من كل هم فرجاً، ومن كل ضيق مخرجاً، ورزقه من حيث لا يحتسب.", author: "حديث شريف" },
  { id: "4", text: "إن بيوتكم لتضيء لأهل السماء كما تضيء النجوم لأهل الأرض حين تقرأ فيها سور القرآن.", author: "سفيان الثوري" },
  { id: "5", text: "كل عسير إذا استعنت بالله لان، وكل ضيق إذا التجأت إلى الله اتسع.", author: "حكمة إيمانية" }
];

export const BADGES: WorshipBadge[] = [
  { id: "b1", title: "مبتدئ مبارك", description: "بدء أولى خطوات الذكر اليومية بالموقع", icon: "🌱", unlockedAtStreak: 0 },
  { id: "b2", title: "الذاكر الثابت", description: "المواظبة على الأوراد اليومية لمدة يومين متتاليين", icon: "🕌", unlockedAtStreak: 2 },
  { id: "b3", title: "ملازم التسبيح", description: "تثبيت عادة الاستغفار والتسبيح اليومي 5 أيام", icon: "📿", unlockedAtStreak: 5 },
  { id: "b4", title: "نور القلب", description: "المواظبة لسبعة أيام كاملة من الذكر المتواصل", icon: "✨", unlockedAtStreak: 7 },
  { id: "b5", title: "حارس الصلوات", description: "مواظبة استثنائية وعالية لمدة 15 يوماً من الطاعات", icon: "👑", unlockedAtStreak: 15 }
];

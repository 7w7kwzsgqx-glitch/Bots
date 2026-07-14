import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// --- Islamic Static Data (Quran Verses & Athkar) ---
interface QuranVerse {
  surah: string;
  number: number;
  text: string;
  tafseer: string;
  audio?: string;
}

interface Thikr {
  category: "صباح" | "مساء" | "تذكير" | "أدعية";
  text: string;
  count: number;
  source?: string;
}

const QuranVerses: QuranVerse[] = [
  {
    surah: "البقرة",
    number: 152,
    text: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ",
    tafseer: "اذكروني بالطاعة والثناء أذكركم بالثواب والمغفرة، واشكروا لي نعمي العظيمة بالقلب واللسان والعمل، ولا تجحدوا فضلي وكرمكم."
  },
  {
    surah: "البقرة",
    number: 186,
    text: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ",
    tafseer: "وإذا سألك عبادي -أيها النبي- عني أين أنا؟ فإني قريب منهم بعلمي وإجابتي، أجيب دعاء من يدعوني ويطلب مني بصدق وإخلاص."
  },
  {
    surah: "آل عمران",
    number: 191,
    text: "الَّذِينَ يَذْكُرُونَ اللَّهَ قِيَامًا وَقُعُودًا وَعَلَىٰ جُنُوبِهِمْ وَيَتَفَكَّرُونَ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ رَبَّنَا مَا خَلَقْتَ هَٰذَا بَاطِلًا سُبْحَانَكَ فَقِنَا عَذَابَ النَّارِ",
    tafseer: "الذين تلازمهم خشية الله ومراقبته في جميع أحوالهم، ويتدبرون في بديع صنع الله وعظمة هذا الكون الفسيح."
  },
  {
    surah: "الرعد",
    number: 28,
    text: "الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    tafseer: "الذين صدقوا بوحدانية الله، وتسكن نفوسهم وتستأنس برضا الله وثنائه والحديث معه والالتجاء إليه."
  },
  {
    surah: "الأحزاب",
    number: 41,
    text: "يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا اللَّهَ ذِكْرًا كَثِيرًا",
    tafseer: "يا من آمنتم بالله ورسوله، واظبوا على ذكر الله بالحمد والتسبيح والتهليل في سائر أوقاتكم شكراً لنعمه."
  },
  {
    surah: "طه",
    number: 14,
    text: "إِنَّنِي أَنَا اللَّهُ لَا إِلَٰهَ إِلَّا أَنَا فَاعْبُدْنِي وَأَقِمِ الصَّلَاةَ لِذِكْرِي",
    tafseer: "إنني أنا الله الخالق الرازق الواحد الأحد لا معبود بحق سواي، فأفردني بالعبادة، وأدّ الصلاة لتذكرني بها."
  },
  {
    surah: "العنكبوت",
    number: 45,
    text: "اتْلُ مَا أُوحِيَ إِلَيْكَ مِنَ الْكِتَابِ وَأَقِمِ الصَّلَاةَ ۖ إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ ۗ وَلَذِكْرُ اللَّهِ أَكْبَرُ",
    tafseer: "واظب على قراءة القرآن، وأد الصلاة بحدودها وأركانها، فالصلاة تمنع النفس من المعاصي والقبائح، وذكر الله في الصلاة وخارجها أعظم وأكبر ثواباً."
  },
  {
    surah: "الضحى",
    number: 5,
    text: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ",
    tafseer: "ولسوف يعطيك ربك -أيها النبي- من جزيل ثوابه، وشفاعتك في أمتك، وتأييد دينك، حتى يمتلئ قلبك سروراً ورضاً."
  },
  {
    surah: "الشرح",
    number: 5,
    text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا * إِنَّ مَعَ الْعُسْرِ يُسْرًا",
    tafseer: "فلا تحزن ولا تيأس، فإن مع الضيق والشدة سهولة وفرجاً قريباً، وإن مع كل عسر تيسيراً عظيماً."
  }
];

const AthkarList: Thikr[] = [
  {
    category: "صباح",
    text: "أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.",
    count: 1
  },
  {
    category: "صباح",
    text: "يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عين.",
    count: 1
  },
  {
    category: "مساء",
    text: "أمسينَا وأمسَى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.",
    count: 1
  },
  {
    category: "تذكير",
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ على نَبِيِّنَا مُحَمَّد.",
    count: 10
  },
  {
    category: "تذكير",
    text: "سبحان الله وبحمده، سبحان الله العظيم.",
    count: 100
  },
  {
    category: "تذكير",
    text: "لا حول ولا قوة إلا بالله العلي العظيم.",
    count: 1
  },
  {
    category: "أدعية",
    text: "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار.",
    count: 1
  },
  {
    category: "أدعية",
    text: "اللهم إنك عفو كريم تحب العفو فاعفُ عني.",
    count: 3
  }
];

// --- Prayer Times Database & Calculation Helpers ---
interface CityPrayerTimes {
  city: string;
  fajr: string;   // HH:MM
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

// Actual accurate approximation of prayer times for major Middle Eastern cities (Saudi Arabia and region)
const prayerTimesDatabase: Record<string, CityPrayerTimes> = {
  "الرياض": { city: "الرياض", fajr: "04:02", dhuhr: "12:06", asr: "15:28", maghrib: "18:52", isha: "20:22" },
  "مكة المكرمة": { city: "مكة المكرمة", fajr: "04:28", dhuhr: "12:25", asr: "15:42", maghrib: "19:07", isha: "20:37" },
  "المدينة المنورة": { city: "المدينة المنورة", fajr: "04:24", dhuhr: "12:26", asr: "15:49", maghrib: "19:12", isha: "20:42" },
  "جدة": { city: "جدة", fajr: "04:31", dhuhr: "12:28", asr: "15:45", maghrib: "19:10", isha: "20:40" },
  "الدمام": { city: "الدمام", fajr: "03:48", dhuhr: "11:52", asr: "15:15", maghrib: "18:40", isha: "20:10" },
  "أبها": { city: "أبها", fajr: "04:31", dhuhr: "12:19", asr: "15:32", maghrib: "18:55", isha: "20:25" },
  "القاهرة": { city: "القاهرة", fajr: "04:15", dhuhr: "12:12", asr: "15:35", maghrib: "18:58", isha: "20:28" },
  "دبي": { city: "دبي", fajr: "04:10", dhuhr: "12:15", asr: "15:30", maghrib: "18:55", isha: "20:25" },
  "الكويت": { city: "الكويت", fajr: "03:55", dhuhr: "12:02", asr: "15:31", maghrib: "18:54", isha: "20:24" },
  "عمان": { city: "عمان", fajr: "04:12", dhuhr: "12:10", asr: "15:40", maghrib: "18:59", isha: "20:29" },
  "مسقط": { city: "مسقط", fajr: "04:05", dhuhr: "12:08", asr: "15:22", maghrib: "18:46", isha: "20:16" },
  "المنامة": { city: "المنامة", fajr: "03:46", dhuhr: "11:51", asr: "15:16", maghrib: "18:39", isha: "20:09" },
};

function getPrayerTimesForCity(cityName: string): CityPrayerTimes {
  // Return requested city, default to Riyadh if not found
  return prayerTimesDatabase[cityName] || prayerTimesDatabase["الرياض"];
}

// Helper to check what the next prayer is and how many minutes remain
interface NextPrayerInfo {
  nextPrayerName: string;
  nextPrayerTime: string;
  remainingMinutes: number;
  remainingText: string;
  allTimes: CityPrayerTimes;
}

function calculateNextPrayer(cityName: string): NextPrayerInfo {
  const times = getPrayerTimesForCity(cityName);
  
  // Get Saudi / Local Time Zone Hour and Minute
  const now = new Date();
  // Ensure we compute with local time offsets but format to target timezone
  const localString = now.toLocaleTimeString("en-US", { hour12: false, timeZone: "Asia/Riyadh" });
  const [nowH, nowM] = localString.split(":").map(Number);
  const nowInMinutes = nowH * 60 + nowM;

  const prayers = [
    { name: "الفجر", time: times.fajr },
    { name: "الظهر", time: times.dhuhr },
    { name: "العصر", time: times.asr },
    { name: "المغرب", time: times.maghrib },
    { name: "العشاء", time: times.isha }
  ];

  let nextPrayer = prayers[0];
  let minDiff = Infinity;
  let isNextDay = false;

  for (const prayer of prayers) {
    const [pH, pM] = prayer.time.split(":").map(Number);
    const prayerInMinutes = pH * 60 + pM;
    let diff = prayerInMinutes - nowInMinutes;

    if (diff > 0 && diff < minDiff) {
      minDiff = diff;
      nextPrayer = prayer;
    }
  }

  // If no prayer is left today (it's after Isha), the next prayer is tomorrow's Fajr
  if (minDiff === Infinity) {
    const [pH, pM] = prayers[0].time.split(":").map(Number);
    const prayerInMinutes = pH * 60 + pM;
    minDiff = (24 * 60 - nowInMinutes) + prayerInMinutes;
    nextPrayer = prayers[0];
    isNextDay = true;
  }

  const hours = Math.floor(minDiff / 60);
  const minutes = minDiff % 60;
  
  let remainingText = "";
  if (hours > 0) {
    remainingText += `${hours} ساعة و `;
  }
  remainingText += `${minutes} دقيقة`;

  return {
    nextPrayerName: nextPrayer.name,
    nextPrayerTime: nextPrayer.time,
    remainingMinutes: minDiff,
    remainingText,
    allTimes: times
  };
}

// --- Initialize Gemini Client Lazily ---
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API to generate smart Quran Reflections / Islamic answers using Gemini
async function generateAyaExplanation(verseText: string, surahName: string): Promise<string> {
  try {
    const ai = getGeminiClient();
    const prompt = `أنت عالم ومفسر مسلم تتبع الوسطية والمنهج القويم. قدم لي تفسيراً وتدبراً جميلاً، موجزاً ومليئاً بالأمل والتفاؤل والمواساة، لقوله تعالى: "${verseText}" من سورة ${surahName}. اجعل الأسلوب لطيفاً، يمس القلوب، ويركز على كيفية تطبيق الآية في حياتنا اليومية لزيادة الطمأنينة وراحة النفس. لا تزد عن 150 كلمة.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [{ text: prompt }]
      }
    });

    return response.text?.trim() || "تأمل في هذه الآية العظيمة ففيها الخير والبركة وسكينة الروح.";
  } catch (err) {
    console.error("Gemini reflection failed, fallback to local:", err);
    return "آية عظيمة تدعونا إلى الصبر والتأمل والرجوع إلى الله عز وجل في كل أحوالنا لتطمئن قلوبنا ونفوسنا.";
  }
}

// Express setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API Endpoints ---

// 1. Get current status, bot info, and stats
app.get("/api/status", (req, res) => {
  res.json({
    botUsername: botUsername || "TheKr_Bot",
    botLink: botUsername ? `https://t.me/${botUsername}` : "https://t.me/TheKr_Bot",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    totalVerses: QuranVerses.length,
    active: true
  });
});

// 2. Get Prayer info for specified city
app.get("/api/prayer", (req, res) => {
  const city = (req.query.city as string) || "الرياض";
  const prayerInfo = calculateNextPrayer(city);
  res.json(prayerInfo);
});

// 3. Get all prayer times database
app.get("/api/prayer/cities", (req, res) => {
  res.json(Object.keys(prayerTimesDatabase));
});

// 4. Get a random verse or specific category
app.get("/api/verse/random", async (req, res) => {
  const randomIndex = Math.floor(Math.random() * QuranVerses.length);
  const verse = QuranVerses[randomIndex];
  res.json(verse);
});

// 5. Ask Gemini to provide reflection/explanation of a custom or current verse
app.post("/api/verse/reflect", async (req, res) => {
  try {
    const { text, surah } = req.body;
    if (!text || !surah) {
      return res.status(400).json({ error: "الرجاء تحديد الآية وسورتها" });
    }
    const explanation = await generateAyaExplanation(text, surah);
    res.json({ success: true, explanation });
  } catch (error: any) {
    res.status(500).json({ error: "فشل توليد التفسير الذكي بالذكاء الاصطناعي." });
  }
});

// 6. Get Athkar list
app.get("/api/athkar", (req, res) => {
  res.json(AthkarList);
});

// 7. Add custom thikr for session persistence
app.post("/api/athkar/add", (req, res) => {
  const { text, category } = req.body;
  if (!text) {
    return res.status(400).json({ error: "الرجاء إدخال نص الذكر" });
  }
  const newThikr: Thikr = {
    category: category || "تذكير",
    text,
    count: 1
  };
  AthkarList.unshift(newThikr);
  res.json({ success: true, list: AthkarList });
});


// --- Telegram Bot Section ---
const BOT_TOKEN = "8859878094:AAGXXaC2zjBE-h9hTJRbElCSrYtaAbEpyBw";
let lastUpdateId = 0;
let botUsername = "";

async function getMe() {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`);
    const data = await res.json();
    if (data.ok) {
      botUsername = data.result.username;
      console.log(`[Telegram] Connected as @${botUsername}`);
    } else {
      console.error("[Telegram] failed to getMe:", data);
    }
  } catch (err) {
    console.error("[Telegram] Error fetching getMe:", err);
  }
}

async function sendTelegramMessage(chatId: string | number, text: string, replyMarkup?: any) {
  try {
    const body: any = {
      chat_id: chatId,
      text: text,
      parse_mode: "Markdown"
    };
    if (replyMarkup) {
      body.reply_markup = replyMarkup;
    }
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error("[Telegram] Error sending message:", err);
  }
}

async function handleTelegramMessage(msg: any) {
  const chatId = msg.chat.id;
  const text = msg.text;
  const username = msg.from.username 
    ? `@${msg.from.username}` 
    : [msg.from.first_name, msg.from.last_name].filter(Boolean).join(" ") || "المستمع الكريم";

  if (!text) return;

  const trimmedText = text.trim();

  // Welcome / Start message
  if (trimmedText.startsWith("/start") || trimmedText.startsWith("/help")) {
    const welcome = `🕌 *مرحباً بك يا ${username} في بوت الذاكر الإسلامي المساعد!* 🕋

هذا البوت يرافقك طوال يومك ليذكرك بـ *آيات الذكر الحكيم، الأذكار اليومية، ومواقيت الصلاة*.

💡 *الأوامر والخيارات المتاحة:*
• 📖 /aya - الحصول على آية قرانية عشوائية مع تفسير مبسط وتدبر عميق.
• 🕋 /salat - معرفة مواقيت الصلاة والوقت المتبقي للصلاة التالية في الرياض ومكة.
• 📿 /athkar - تصفح وقراءة أذكار الصباح والمساء والأدعية.
• ✨ أو اكتب لي أي سؤال ديني أو استفسار عن تفسير آية وسأجيبك بأدب بالاستعانة بالذكاء الاصطناعي!

اكتب الأوامر في الأعلى أو اضغط عليها لتفعيلها فوراً. جزاكم الله خيراً وبورك في أوقاتكم. 🤍`;
    
    // Custom Keyboard
    const keyboard = {
      keyboard: [
        [{ text: "📖 آية قرانية عشوائية" }, { text: "🕋 مواقيت الصلاة اليوم" }],
        [{ text: "📿 أذكار الصباح والمساء" }]
      ],
      resize_keyboard: true,
      one_time_keyboard: false
    };

    await sendTelegramMessage(chatId, welcome, keyboard);
    return;
  }

  // Handle static custom keyboard buttons or command triggers
  if (trimmedText === "📖 آية قرانية عشوائية" || trimmedText === "/aya") {
    const randomIndex = Math.floor(Math.random() * QuranVerses.length);
    const verse = QuranVerses[randomIndex];
    
    let reflectionText = verse.tafseer;
    
    // Attempt to generate custom smart AI reflection for the telegram user if apiKey exists
    try {
      if (process.env.GEMINI_API_KEY) {
        reflectionText = await generateAyaExplanation(verse.text, verse.surah);
      }
    } catch (err) {
      // fallback to static
    }

    const responseMsg = `📖 *من آيات القرآن الكريم:*
    
" ${verse.text} "
[ سورة ${verse.surah} - الآية ${verse.number} ]

✨ *التفسير والتدبر:*
${reflectionText}`;

    await sendTelegramMessage(chatId, responseMsg);
    return;
  }

  if (trimmedText === "🕋 مواقيت الصلاة اليوم" || trimmedText === "/salat") {
    const rInfo = calculateNextPrayer("الرياض");
    const mInfo = calculateNextPrayer("مكة المكرمة");

    const message = `🕋 *مواقيت الصلاة والوقت المتبقي:*

📍 *في العاصمة الرياض:*
• الفجر: ${rInfo.allTimes.fajr} | الظهر: ${rInfo.allTimes.dhuhr}
• العصر: ${rInfo.allTimes.asr} | المغرب: ${rInfo.allTimes.maghrib} | العشاء: ${rInfo.allTimes.isha}
⏳ الصلاة التالية: *${rInfo.nextPrayerName}* متبقي عليها *${rInfo.remainingText}*.

📍 *في أم القرى مكة المكرمة:*
• الفجر: ${mInfo.allTimes.fajr} | الظهر: ${mInfo.allTimes.dhuhr}
• العصر: ${mInfo.allTimes.asr} | المغرب: ${mInfo.allTimes.maghrib} | العشاء: ${mInfo.allTimes.isha}
⏳ الصلاة التالية: *${mInfo.nextPrayerName}* متبقي عليها *${mInfo.remainingText}*.`;

    await sendTelegramMessage(chatId, message);
    return;
  }

  if (trimmedText === "📿 أذكار الصباح والمساء" || trimmedText === "/athkar") {
    const morning = AthkarList.filter(a => a.category === "صباح");
    const evening = AthkarList.filter(a => a.category === "مساء");
    
    const message = `📿 *من أذكار اليوم المبارك:*

☀️ *من أذكار الصباح:*
1️⃣ "${morning[0].text}"
2️⃣ "${morning[1].text}"

🌙 *من أذكار المساء:*
1️⃣ "${evening[0].text}"

💡 ردّدها بقلب حاضر لتشعر بالسكينة والطمأنينة التامة طوال يومك.`;

    await sendTelegramMessage(chatId, message);
    return;
  }

  // Custom question/statement: use Gemini to answer with wisdom and mercy
  try {
    const ai = getGeminiClient();
    const prompt = `أنت عالم وموجه إسلامي حكيم، لطيف، ومتفهم. مستخدم تيليجرام يدعى "${username}" أرسل لك النص أو السؤال التالي: "${trimmedText}".
أجبه بأسلوب إسلامي دعوي مهذب، رقيق، يبعث على الراحة والسكينة، وادعم إجابتك بحديث شريف أو آية قرآنية إن أمكن، ولا تتجاوز 150 كلمة. تجنب الخوض في الفتاوى الفقهية المعقدة أو المسائل الخلافية.`;
    
    await sendTelegramMessage(chatId, "_جاري التفكير وصياغة الرد الإسلامي الحكيم... 🤍_");
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [{ text: prompt }]
      }
    });

    const aiResponse = response.text?.trim() || "بارك الله فيك ونفع بك الإسلام والمسلمين.";
    await sendTelegramMessage(chatId, aiResponse);
  } catch (error: any) {
    console.error("[Telegram AI Answer] error:", error);
    await sendTelegramMessage(chatId, `بارك الله فيك يا ${username}، عذراً لم أستطع استدعاء المفسر الآلي حالياً، لكن تذكّر دائماً قوله تعالى "ألا بذكر الله تطمئن القلوب".`);
  }
}

async function pollUpdates() {
  console.log("[Telegram] Started polling...");
  while (true) {
    try {
      const url = `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=15`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.ok && data.result.length > 0) {
        for (const update of data.result) {
          lastUpdateId = update.update_id;
          if (update.message) {
            await handleTelegramMessage(update.message);
          }
        }
      }
    } catch (err) {
      console.error("[Telegram] Connection or Polling error:", err);
      // Wait before reconnecting to keep server healthy
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

// Start bot background listeners
if (BOT_TOKEN) {
  getMe().then(() => {
    pollUpdates();
  });
}

// --- Express + Vite Middleware Integration ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

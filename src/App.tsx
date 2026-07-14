import { useState, useEffect } from "react";
import { 
  BookOpen, 
  Clock, 
  MapPin, 
  Bot, 
  Send, 
  Compass, 
  Moon, 
  Sun, 
  Volume2, 
  RefreshCw, 
  Heart, 
  Check, 
  Copy, 
  Share2, 
  Sparkles, 
  Plus, 
  Calendar,
  AlertCircle,
  HelpCircle,
  CheckCircle,
  User,
  Award,
  Search,
  Bookmark,
  ChevronRight,
  Minus,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SURAHS, REMINDERS, BADGES, Surah, WorshipBadge, IslamicReminder } from "./data/quran";

interface QuranVerse {
  surah: string;
  number: number;
  text: string;
  tafseer: string;
}

interface Thikr {
  category: "صباح" | "مساء" | "تذكير" | "أدعية";
  text: string;
  count: number;
  currentCount?: number; 
}

interface NextPrayerInfo {
  nextPrayerName: string;
  nextPrayerTime: string;
  remainingMinutes: number;
  remainingText: string;
  allTimes: {
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
}

interface BotInfo {
  botUsername: string;
  botLink: string;
  hasApiKey: boolean;
  totalVerses: number;
  active: boolean;
}

export default function App() {
  // Navigation Tabs: 'home' | 'prayer' | 'quran' | 'athkar' | 'profile'
  const [activeTab, setActiveTab] = useState<"home" | "prayer" | "quran" | "athkar" | "profile">("home");

  // System States
  const [currentTime, setCurrentTime] = useState("");
  const [gregorianDate, setGregorianDate] = useState("");
  const [hijriDate, setHijriDate] = useState("");
  
  // Location and Prayer Times
  const [cities] = useState<string[]>([
    "الرياض", "مكة المكرمة", "المدينة المنورة", "جدة", "الدمام", "أبها", "القاهرة", "دبي", "الكويت", "عمان", "مسقط", "المنامة"
  ]);
  const [selectedCity, setSelectedCity] = useState("الرياض");
  const [prayerInfo, setPrayerInfo] = useState<NextPrayerInfo | null>(null);

  // Daily Quran Verse State
  const [currentVerse, setCurrentVerse] = useState<QuranVerse | null>(null);
  const [verseReflecting, setVerseReflecting] = useState(false);
  const [customExplanation, setCustomExplanation] = useState("");
  const [verseIsFavorite, setVerseIsFavorite] = useState(false);

  // Favorites Cache
  const [favoriteVerses, setFavoriteVerses] = useState<QuranVerse[]>([]);
  const [favoriteReminders, setFavoriteReminders] = useState<IslamicReminder[]>([]);

  // Daily Reminder (Quote) Of the Day
  const [currentReminder, setCurrentReminder] = useState<IslamicReminder | null>(null);

  // Athkar Counters State
  const [athkarList, setAthkarList] = useState<Thikr[]>([]);
  const [customThikrText, setCustomThikrText] = useState("");
  const [customThikrCategory, setCustomThikrCategory] = useState<"تذكير" | "أدعية">("تذكير");
  const [totalAthkarCount, setTotalAthkarCount] = useState<number>(() => {
    return Number(localStorage.getItem("thikr_count_total") || "142");
  });

  // Quran Reading Settings
  const [selectedSurah, setSelectedSurah] = useState<Surah>(SURAHS[0]);
  const [quranFontSize, setQuranFontSize] = useState<number>(20);
  const [quranSearchQuery, setQuranSearchQuery] = useState("");
  const [bookmarkedVerses, setBookmarkedVerses] = useState<{ surahId: number; verseNumber: number }[]>(() => {
    const saved = localStorage.getItem("quran_bookmarks");
    return saved ? JSON.parse(saved) : [{ surahId: 1, verseNumber: 1 }];
  });
  const [readProgress, setReadProgress] = useState<number>(() => {
    return Number(localStorage.getItem("quran_read_progress") || "15");
  });

  // Engagement & Streak System
  const [streakCount, setStreakCount] = useState<number>(() => {
    return Number(localStorage.getItem("worship_streak_count") || "4");
  });
  const [streakCheckedToday, setStreakCheckedToday] = useState<boolean>(() => {
    return localStorage.getItem("worship_streak_today") === "true";
  });

  // Telegram bot configurations
  const [botInfo, setBotInfo] = useState<BotInfo>({
    botUsername: "TheKr_Bot",
    botLink: "https://t.me/TheKr_Bot",
    hasApiKey: true,
    totalVerses: 9,
    active: true
  });
  const [telegramChatId, setTelegramChatId] = useState("");
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState({ text: "", type: "" });
  const [copiedText, setCopiedText] = useState(false);

  // Dynamic Theme Styling based on Next Prayer to match daytime (Fajr, Dhuhr, Asr, Maghrib, Isha)
  const getThemeBackgroundStyles = () => {
    if (!prayerInfo) return "from-emerald-950 via-stone-950 to-stone-950";
    const next = prayerInfo.nextPrayerName;
    switch (next) {
      case "الفجر": // Early morning celestial dawn feel
        return "from-[#0d1e3d] via-[#050c1e] to-stone-950";
      case "الظهر": // Golden sunlit midday brilliance
        return "from-[#14532d] via-stone-950 to-[#0c311c]";
      case "العصر": // Warm orange & amber sun setting light
        return "from-[#78350f]/20 via-stone-950 to-[#451a03]/10";
      case "المغرب": // Beautiful sunset magenta/dusky ambient
        return "from-[#4c1d95]/30 via-stone-950 to-[#1e1b4b]/20";
      case "العشاء": // Royal midnight deep dark
      default:
        return "from-[#022c22] via-stone-950 to-stone-950";
    }
  };

  // Clock Update & Hijri Dates
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }));
      setGregorianDate(now.toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
      
      const hijriFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
      setHijriDate(hijriFormatter.format(now));
    };
    updateTime();
    const clockInterval = setInterval(updateTime, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  // Fetch Prayer Times
  const loadPrayerData = async (city: string) => {
    try {
      const res = await fetch(`/api/prayer?city=${encodeURIComponent(city)}`);
      if (res.ok) {
        const data = await res.json();
        setPrayerInfo(data);
      }
    } catch (err) {
      console.error("Failed to load prayer times:", err);
    }
  };

  // Fetch Random Verse & Random Reminder
  const loadRandomVerse = async () => {
    setCustomExplanation("");
    try {
      const res = await fetch("/api/verse/random");
      if (res.ok) {
        const data = await res.json();
        setCurrentVerse(data);
        setVerseIsFavorite(favoriteVerses.some(v => v.text === data.text));
      }
    } catch (err) {
      console.error("Failed to load verse:", err);
    }
  };

  const selectRandomReminder = () => {
    const randomIndex = Math.floor(Math.random() * REMINDERS.length);
    setCurrentReminder(REMINDERS[randomIndex]);
  };

  // Load Athkar list
  const loadAthkar = async () => {
    try {
      const res = await fetch("/api/athkar");
      if (res.ok) {
        const data: Thikr[] = await res.json();
        setAthkarList(data.map(item => ({ ...item, currentCount: item.count })));
      }
    } catch (err) {
      console.error("Failed to load athkar:", err);
    }
  };

  // Initial Boot loader
  useEffect(() => {
    loadPrayerData(selectedCity);
    loadRandomVerse();
    selectRandomReminder();
    loadAthkar();
    
    // Load local favorites
    const savedVerses = localStorage.getItem("fav_verses");
    if (savedVerses) setFavoriteVerses(JSON.parse(savedVerses));
    const savedReminders = localStorage.getItem("fav_reminders");
    if (savedReminders) setFavoriteReminders(JSON.parse(savedReminders));

    // Load Bot metadata
    fetch("/api/status")
      .then(r => r.json())
      .then(data => {
        setBotInfo(data);
      })
      .catch(e => console.log("Failed to load bot live status", e));
  }, []);

  // Sync state to local storage when changed
  useEffect(() => {
    localStorage.setItem("thikr_count_total", totalAthkarCount.toString());
  }, [totalAthkarCount]);

  useEffect(() => {
    localStorage.setItem("quran_bookmarks", JSON.stringify(bookmarkedVerses));
  }, [bookmarkedVerses]);

  // Handle City Change
  useEffect(() => {
    loadPrayerData(selectedCity);
    const interval = setInterval(() => loadPrayerData(selectedCity), 20000);
    return () => clearInterval(interval);
  }, [selectedCity]);

  // Smart Gemini Tafseer
  const handleReflectWithAi = async () => {
    if (!currentVerse) return;
    setVerseReflecting(true);
    setCustomExplanation("");
    try {
      const res = await fetch("/api/verse/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: currentVerse.text,
          surah: currentVerse.surah
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomExplanation(data.explanation);
      } else {
        setCustomExplanation(data.error || "عذراً، تعذر استدعاء تفسير الذكاء الاصطناعي حالياً.");
      }
    } catch (err) {
      setCustomExplanation("حدث خطأ غير متوقع أثناء الاتصال بذكاء الذاكر.");
    } finally {
      setVerseReflecting(false);
    }
  };

  // Add custom thikr to list
  const handleAddThikr = async () => {
    if (!customThikrText.trim()) return;
    try {
      const res = await fetch("/api/athkar/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: customThikrText,
          category: customThikrCategory
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCustomThikrText("");
          loadAthkar();
        }
      }
    } catch (err) {
      console.error("Failed to add custom thikr:", err);
    }
  };

  // Click single thikr logic
  const handleThikrClick = (index: number) => {
    const list = [...athkarList];
    const thikr = list[index];
    if (thikr.currentCount !== undefined && thikr.currentCount > 0) {
      thikr.currentCount -= 1;
      setTotalAthkarCount(prev => prev + 1);
      setAthkarList(list);

      // Trigger standard web vibration if supported for haptic feedback
      if ("vibrate" in navigator) {
        navigator.vibrate(15);
      }
    }
  };

  const handleResetThikr = (index: number) => {
    const list = [...athkarList];
    list[index].currentCount = list[index].count;
    setAthkarList(list);
  };

  // Favorite toggle helper
  const toggleFavoriteVerse = () => {
    if (!currentVerse) return;
    let list = [...favoriteVerses];
    const exists = list.some(v => v.text === currentVerse.text);
    if (exists) {
      list = list.filter(v => v.text !== currentVerse.text);
      setVerseIsFavorite(false);
    } else {
      list.push(currentVerse);
      setVerseIsFavorite(true);
    }
    setFavoriteVerses(list);
    localStorage.setItem("fav_verses", JSON.stringify(list));
  };

  const toggleFavoriteReminder = (rem: IslamicReminder) => {
    let list = [...favoriteReminders];
    const exists = list.some(r => r.id === rem.id);
    if (exists) {
      list = list.filter(r => r.id !== rem.id);
    } else {
      list.push(rem);
    }
    setFavoriteReminders(list);
    localStorage.setItem("fav_reminders", JSON.stringify(list));
  };

  // Streak Check-in logic
  const triggerCheckIn = () => {
    if (streakCheckedToday) return;
    const nextStreak = streakCount + 1;
    setStreakCount(nextStreak);
    setStreakCheckedToday(true);
    localStorage.setItem("worship_streak_count", nextStreak.toString());
    localStorage.setItem("worship_streak_today", "true");
  };

  // Send Direct Telegram Notification
  const handleSendToTelegram = async () => {
    if (!telegramChatId.trim()) return;
    setSharing(true);
    setShareFeedback({ text: "", type: "" });
    try {
      const message = `🕌 *بطاقة الذكر اليومية الفاخرة من منصة الذاكر* 🕌
      
📅 اليوم: ${gregorianDate}
🌙 الموافق: ${hijriDate}

📖 *آية للتأمل والسكينة:*
" ${currentVerse?.text} "
[ سورة ${currentVerse?.surah} - الآية ${currentVerse?.number} ]

📿 *أذكار اليوم الموصى بها:*
"${athkarList[0]?.text || "لا إله إلا الله وحده لا شريك له"}"

✨ طاب يومكم بذكر الله وعامرًا بالطمأنينة والإيمان والرضا!`;

      const res = await fetch(`https://api.telegram.org/bot8859878094:AAGXXaC2zjBE-h9hTJRbElCSrYtaAbEpyBw/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: message,
          parse_mode: "Markdown"
        })
      });
      const data = await res.json();
      if (data.ok) {
        setShareFeedback({ text: "تم إرسال بطاقة الذكر والآية لحسابك بنجاح! 🕊️🕊️", type: "success" });
        setTelegramChatId("");
      } else {
        setShareFeedback({ text: "فشل الإرسال. يرجى التأكد من تشغيل البوت وإدخال الرقم التعريفي الصحيح.", type: "error" });
      }
    } catch (err) {
      setShareFeedback({ text: "خطأ في الاتصال بشبكة تيليجرام.", type: "error" });
    } finally {
      setSharing(false);
    }
  };

  // Bookmark Verse in Reading screen
  const toggleBookmarkVerse = (surahId: number, verseNum: number) => {
    let list = [...bookmarkedVerses];
    const exists = list.some(b => b.surahId === surahId && b.verseNumber === verseNum);
    if (exists) {
      list = list.filter(b => !(b.surahId === surahId && b.verseNumber === verseNum));
    } else {
      list.push({ surahId, verseNumber: verseNum });
    }
    setBookmarkedVerses(list);
    // update reading progress
    const computedProgress = Math.min(100, Math.floor((list.length + 3) * 5));
    setReadProgress(computedProgress);
    localStorage.setItem("quran_read_progress", computedProgress.toString());
  };

  // Filter Surahs based on Search Query
  const filteredSurahs = SURAHS.filter(s => 
    s.name.includes(quranSearchQuery) || 
    s.englishName.toLowerCase().includes(quranSearchQuery.toLowerCase())
  );

  return (
    <div className={`min-h-screen bg-stone-950 text-stone-100 font-sans selection:bg-emerald-600 selection:text-white relative overflow-x-hidden`} dir="rtl">
      
      {/* Dynamic Animated Background */}
      <div className={`absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b ${getThemeBackgroundStyles()} transition-all duration-1000 pointer-events-none -z-10`} />
      
      {/* Geometric Golden Islamic Lattice Pattern Backdrop Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#d97706_0.5px,transparent_0.5px)] [background-size:24px_24px] opacity-10 pointer-events-none -z-10" />
      
      {/* Royal ambient gold radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[180px] pointer-events-none -z-10" />

      {/* Main Luxury Header */}
      <header className="border-b border-amber-500/10 bg-stone-950/80 backdrop-blur-xl sticky top-0 z-40 px-4 py-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand area */}
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 to-emerald-600 rounded-2xl blur opacity-40 group-hover:opacity-70 transition duration-1000" />
              <div className="relative p-3.5 bg-gradient-to-br from-stone-900 to-stone-950 rounded-2xl border border-amber-500/20">
                <Compass className="w-6 h-6 text-amber-400 animate-spin" style={{ animationDuration: "16s" }} />
              </div>
            </div>
            
            <div className="text-right">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-emerald-300 bg-clip-text text-transparent">الذَّاكِرُ</h1>
                <span className="text-[10px] px-2.5 py-0.5 bg-amber-950/60 text-amber-300 border border-amber-500/20 rounded-full font-bold">بوابة النور والقرآن</span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">رفيقك الروحي الذكي للأذكار، التفسير، ومواقيت الصلاة بدقة متناهية</p>
            </div>
          </div>

          {/* Time & Dates Display */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            
            {/* Islamic Hijri / Gregorian dates */}
            <div className="bg-stone-900/60 backdrop-blur-md border border-amber-500/15 rounded-2xl p-2 px-5 text-center shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-2 h-2 bg-amber-500 rounded-full m-1 animate-ping" />
              <p className="text-xs font-bold text-amber-300">{hijriDate}</p>
              <p className="text-[10px] text-stone-400 mt-0.5">{gregorianDate}</p>
            </div>

            {/* Smart Countdown Live Clock */}
            <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-2xl p-2 px-5 text-center shadow-inner shrink-0">
              <p className="text-sm font-black text-emerald-300 font-mono tracking-widest">{currentTime}</p>
              <p className="text-[9px] text-emerald-400 font-bold">توقيت مكة المكرمة</p>
            </div>

            {/* Simulated Audio/Quran Recitation Button */}
            <button 
              onClick={() => {
                alert("✨ قريباً: سيتم إطلاق ميزة الاستماع المباشر للتلاوات والآيات بأصوات كبار القراء!");
              }}
              className="p-3 bg-stone-900/50 hover:bg-stone-900 border border-stone-800 rounded-xl text-stone-400 hover:text-amber-400 transition cursor-pointer"
              title="تفعيل الاستماع الصوتي"
            >
              <Volume2 className="w-4 h-4" />
            </button>

          </div>

        </div>
      </header>

      {/* Main Luxury Navigation Tabs */}
      <nav className="max-w-7xl mx-auto px-4 mt-6">
        <div className="p-1.5 bg-stone-900/40 backdrop-blur-md border border-stone-850 rounded-2xl flex flex-wrap gap-1 justify-between items-center shadow-inner">
          <div className="flex flex-wrap gap-1 w-full sm:w-auto">
            
            <button
              onClick={() => setActiveTab("home")}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "home" 
                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-stone-950 shadow-md shadow-amber-900/20 font-black" 
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-900/60"
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>الرئيسية والتدبر</span>
            </button>

            <button
              onClick={() => setActiveTab("prayer")}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "prayer" 
                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-stone-950 shadow-md shadow-amber-900/20 font-black" 
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-900/60"
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>مواقيت الصلاة اليوم</span>
            </button>

            <button
              onClick={() => setActiveTab("quran")}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "quran" 
                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-stone-950 shadow-md shadow-amber-900/20 font-black" 
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-900/60"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>المصحف الشريف</span>
            </button>

            <button
              onClick={() => setActiveTab("athkar")}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "athkar" 
                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-stone-950 shadow-md shadow-amber-900/20 font-black" 
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-900/60"
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>الأذكار والسبحة</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "profile" 
                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-stone-950 shadow-md shadow-amber-900/20 font-black" 
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-900/60"
              }`}
            >
              <User className="w-4 h-4" />
              <span>لوحة الطاعات والجوائز</span>
            </button>

          </div>

          {/* Quick Active Streak info */}
          <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 bg-amber-950/40 border border-amber-500/20 rounded-xl">
            <span className="text-amber-400 animate-pulse text-sm">⚡</span>
            <span className="text-[11px] font-bold text-amber-200">سلسلة الالتزام الحالية: {streakCount} يوم</span>
          </div>

        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Top Highlight Countdown Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
          
          {/* Main Glowing Banner: Next Prayer countdown (mosque-inspired artwork style) */}
          <div className="md:col-span-8 bg-gradient-to-br from-emerald-950/50 via-stone-900/90 to-stone-950 border border-amber-500/15 rounded-3xl p-6 relative overflow-hidden shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="space-y-3 flex-1 text-center md:text-right">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/25 rounded-lg text-[10px] text-amber-400 font-extrabold uppercase tracking-wide">
                <Sun className="w-3 h-3 text-amber-400 animate-spin" style={{ animationDuration: "30s" }} />
                <span>العد التنازلي لمواقيت الصلاة</span>
              </span>

              {prayerInfo ? (
                <>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-stone-100 leading-tight">
                    صلاة <span className="text-amber-400 bg-amber-950/20 px-2 rounded-lg">{prayerInfo.nextPrayerName}</span> القادمة خلال:
                  </h2>
                  <p className="text-2xl md:text-3xl font-black text-amber-400 font-mono tracking-tight animate-pulse">
                    {prayerInfo.remainingText}
                  </p>
                  <p className="text-xs text-stone-400 flex items-center justify-center md:justify-start gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-500" />
                    <span>ميعاد الأذان التلقائي: {prayerInfo.nextPrayerTime} م</span>
                  </p>
                </>
              ) : (
                <div className="space-y-2 animate-pulse py-4">
                  <div className="h-6 w-48 bg-stone-800 rounded mx-auto md:mx-0" />
                  <div className="h-10 w-64 bg-stone-800 rounded mx-auto md:mx-0" />
                </div>
              )}
            </div>

            {/* Quick Interactive Location Picker */}
            <div className="bg-stone-950/80 p-4 rounded-2xl border border-stone-850/80 shadow-inner flex flex-col items-center gap-2 shrink-0 min-w-[200px]">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-stone-300">موقع مواقيت الصلاة:</span>
              </div>
              
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-stone-900 border border-stone-800 text-xs font-bold rounded-xl px-3 py-2 text-stone-200 focus:outline-none focus:border-amber-500 text-center cursor-pointer"
              >
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>

              <span className="text-[10px] text-stone-500 italic mt-1 text-center">انقر لتغيير المدينة فوراً</span>
            </div>

          </div>

          {/* Daily Worship Streak Goal Box */}
          <div className="md:col-span-4 bg-gradient-to-tr from-amber-950/40 via-stone-900/90 to-stone-950 border border-amber-500/15 rounded-3xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl" />
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-amber-400">سلسلة الطاعات اليومية</span>
                <span className="text-lg">⚡</span>
              </div>
              <h3 className="text-xl font-bold text-stone-100">{streakCount} أيام متواصلة</h3>
              <p className="text-[11px] text-stone-400 leading-relaxed">المواظبة على الأذكار والآيات يومياً تحافظ على سلامة وطمأنينة صدرك.</p>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-850">
              {streakCheckedToday ? (
                <div className="w-full py-2 bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>تم تسجيل الحضور والمواظبة اليوم!</span>
                </div>
              ) : (
                <button
                  onClick={triggerCheckIn}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-black text-xs rounded-xl transition cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-95 shadow-lg shadow-amber-900/30"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>تسجيل الورد اليومي (تأكيد الحضور)</span>
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Core Tab Routing Pages */}
        <AnimatePresence mode="wait">
          
          {/* 1. HOME & REFLECTION TAB */}
          {activeTab === "home" && (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Daily Quran Verse (Featured Card) */}
              <div className="lg:col-span-8 space-y-6">
                
                <div className="bg-stone-900/40 border border-amber-500/10 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <BookOpen className="w-4.5 h-4.5 text-amber-400" />
                      <span>نفحات مباركة • آية اليوم العطرة</span>
                    </span>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={toggleFavoriteVerse}
                        className="p-2 hover:bg-stone-800 rounded-xl text-stone-400 hover:text-rose-400 border border-stone-800 transition"
                        title="إضافة للمفضلة"
                      >
                        <Heart className={`w-4 h-4 ${verseIsFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>
                      <button
                        onClick={loadRandomVerse}
                        className="p-2 hover:bg-stone-800 rounded-xl text-stone-400 hover:text-stone-200 border border-stone-800 transition flex items-center gap-1.5 text-xs font-bold"
                        title="آية أخرى"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>تغيير الآية</span>
                      </button>
                    </div>
                  </div>

                  {currentVerse ? (
                    <div className="space-y-6 text-center py-4">
                      
                      {/* Premium Quranic script callout block */}
                      <div className="bg-stone-950/70 p-6 md:p-8 rounded-3xl border border-stone-850 relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition duration-500" />
                        <p className="text-lg md:text-2xl font-bold text-stone-100 leading-loose tracking-wide">
                          " {currentVerse.text} "
                        </p>
                        
                        <div className="mt-4 flex items-center justify-center gap-2">
                          <span className="inline-block text-xs font-bold text-amber-500 bg-amber-950/40 border border-amber-500/20 px-3 py-1 rounded-full">
                            سورة {currentVerse.surah} • الآية {currentVerse.number}
                          </span>
                        </div>
                      </div>

                      {/* Default tafsir */}
                      <div className="text-right bg-stone-950/30 p-5 rounded-2xl border border-stone-850 space-y-2">
                        <h4 className="text-xs font-bold text-amber-400">تفسير الآية المبسط:</h4>
                        <p className="text-xs text-stone-300 leading-relaxed font-medium">
                          {currentVerse.tafseer}
                        </p>
                      </div>

                      {/* Interactive Buttons */}
                      <div className="flex flex-wrap gap-3 justify-center">
                        <button
                          onClick={handleReflectWithAi}
                          disabled={verseReflecting}
                          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-black text-xs rounded-xl flex items-center gap-2 transition duration-300 shadow-lg shadow-amber-950/40 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className="w-4 h-4 animate-pulse" />
                          <span>{verseReflecting ? "جاري تدبر اللطائف..." : "توليد تدبّر ذكي مخصص للآية (Gemini AI)"}</span>
                        </button>

                        <button
                          onClick={() => {
                            const text = `قال تعالى: "${currentVerse.text}" [سورة ${currentVerse.surah} - الآية ${currentVerse.number}]`;
                            navigator.clipboard.writeText(text);
                            setCopiedText(true);
                            setTimeout(() => setCopiedText(false), 2000);
                          }}
                          className="px-5 py-3 bg-stone-950 hover:bg-stone-900 border border-stone-850 text-stone-300 font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer"
                        >
                          {copiedText ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              <span className="text-emerald-400">تم نسخ الآية!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>نسخ الآية وتفاصيلها</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Intelligent AI Tafseer output */}
                      <AnimatePresence>
                        {customExplanation && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-right bg-stone-900/90 border border-amber-500/20 rounded-2xl p-6 space-y-3 shadow-inner relative"
                          >
                            <div className="flex justify-between items-center border-b border-stone-800 pb-2.5">
                              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                                <Sparkles className="w-4 h-4 text-amber-400" />
                                <span>تدبر إيماني ولطائف قرآنية مستوحاة للآية:</span>
                              </div>
                              <span className="text-[10px] bg-amber-950/60 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/20">تفسير الذكاء الاصطناعي</span>
                            </div>
                            <p className="text-xs text-stone-200 leading-relaxed whitespace-pre-line font-medium">
                              {customExplanation}
                            </p>
                            <p className="text-[9px] text-stone-500 italic">ملاحظة: هذا التفسير مدعوم بالذكاء الاصطناعي لتقريب قلوب المؤمنين لتدبر كتاب الله وعظمته.</p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                    </div>
                  ) : (
                    <div className="py-12 text-center text-stone-500 animate-pulse">جاري سحب الآية القرآنية...</div>
                  )}

                </div>

                {/* Telegram Bot Notification card */}
                <div className="bg-stone-900/40 border border-stone-850 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-sky-950/30 text-sky-400 rounded-2xl border border-sky-500/20">
                      <Send className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-stone-100">خدمة تذكير تيليجرام الإسلامية التلقائية 📱</h4>
                      <p className="text-xs text-stone-400 mt-0.5">استقبل تذكيراً يومياً بآية قرآنية وأذكار الصباح في محادثتك مع بوت الذاكر</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="أدخل رقم معرّف محادثتك الخاص بالتيليجرام (Chat ID)"
                      value={telegramChatId}
                      onChange={(e) => setTelegramChatId(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-xs text-stone-200 focus:outline-none placeholder:text-stone-700 grow font-mono"
                    />
                    <button
                      onClick={handleSendToTelegram}
                      disabled={sharing || !telegramChatId.trim()}
                      className="px-6 py-3 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      {sharing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>إرسال وتنشيط التنبيه</span>
                    </button>
                  </div>

                  <div className="flex items-start gap-1.5 text-[10px] text-stone-500">
                    <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <p>
                      للحصول على الرقم التعريفي بمحادثة تيليجرام مجاناً، راسل بوت <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer" className="text-sky-400 hover:underline">@userinfobot</a> ثم انسخه وضعه هنا.
                    </p>
                  </div>

                  {shareFeedback.text && (
                    <div className={`p-3 rounded-xl text-xs font-bold border text-center ${
                      shareFeedback.type === "success" 
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}>
                      {shareFeedback.text}
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column (4 cols): Side Widgets (Motivational quote + Quick Access) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Random Islamic Reminder Card */}
                {currentReminder && (
                  <div className="bg-gradient-to-br from-stone-900/60 to-stone-950 border border-amber-500/15 rounded-3xl p-6 shadow-xl relative overflow-hidden space-y-4">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        <span>موعظة وحكمة لليوم</span>
                      </span>
                      <button
                        onClick={selectRandomReminder}
                        className="text-stone-500 hover:text-stone-300 transition"
                        title="موعظة أخرى"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="bg-stone-950/60 p-4 rounded-2xl border border-stone-850 min-h-[100px] flex flex-col justify-between">
                      <p className="text-xs md:text-sm font-bold text-stone-200 leading-relaxed italic">
                        " {currentReminder.text} "
                      </p>
                      <p className="text-[10px] text-amber-500 font-bold text-left mt-3">
                        — {currentReminder.author}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button
                        onClick={() => toggleFavoriteReminder(currentReminder)}
                        className="text-xs font-bold text-stone-400 hover:text-rose-400 flex items-center gap-1 transition cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favoriteReminders.some(r => r.id === currentReminder.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                        <span>حفظ في المفضلة</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`"${currentReminder.text}" — ${currentReminder.author}`);
                          alert("تم نسخ الموعظة!");
                        }}
                        className="text-[10px] font-bold text-stone-500 hover:text-stone-300 flex items-center gap-1 transition"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ الموعظة</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Access Grid */}
                <div className="bg-stone-900/40 border border-stone-850 rounded-3xl p-6 shadow-xl space-y-4">
                  <h4 className="text-xs font-bold text-amber-400">دليل الوصول السريع للخدمات:</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setActiveTab("prayer")}
                      className="p-4 bg-stone-950 hover:bg-stone-900 border border-stone-850 hover:border-amber-500/30 rounded-2xl text-center space-y-2 transition cursor-pointer"
                    >
                      <span className="text-lg block">🕋</span>
                      <span className="text-xs font-bold text-stone-200 block">أوقات الصلاة</span>
                    </button>
                    
                    <button
                      onClick={() => setActiveTab("quran")}
                      className="p-4 bg-stone-950 hover:bg-stone-900 border border-stone-850 hover:border-amber-500/30 rounded-2xl text-center space-y-2 transition cursor-pointer"
                    >
                      <span className="text-lg block">📖</span>
                      <span className="text-xs font-bold text-stone-200 block">قراءة السور</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("athkar")}
                      className="p-4 bg-stone-950 hover:bg-stone-900 border border-stone-850 hover:border-amber-500/30 rounded-2xl text-center space-y-2 transition cursor-pointer"
                    >
                      <span className="text-lg block">📿</span>
                      <span className="text-xs font-bold text-stone-200 block">حصن الذاكر</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("profile")}
                      className="p-4 bg-stone-950 hover:bg-stone-900 border border-stone-850 hover:border-amber-500/30 rounded-2xl text-center space-y-2 transition cursor-pointer"
                    >
                      <span className="text-lg block">🏆</span>
                      <span className="text-xs font-bold text-stone-200 block">الجوائز والدرجات</span>
                    </button>
                  </div>
                </div>

                {/* Islamic Qibla Guidance Box */}
                <div className="bg-stone-900/40 border border-stone-850 rounded-3xl p-6 shadow-xl text-center space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-lg" />
                  <Compass className="w-10 h-10 text-amber-400 mx-auto animate-pulse" />
                  <h4 className="text-xs font-bold text-stone-200">بوصلة الكقبة الشريفة الافتراضية</h4>
                  <p className="text-[10px] text-stone-500 leading-relaxed">
                    الاتجاه التقريبي للكعبة الشريفة من موقعك الحالي هو باتجاه الجنوب الشرقي بميل 22 درجة.
                  </p>
                  <div className="inline-block text-lg bg-stone-950 p-2.5 px-6 rounded-full border border-stone-850 font-bold font-mono text-amber-400">
                    🕋 42° SSE
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 2. PRAYER TIMES TIMELINE TAB */}
          {activeTab === "prayer" && (
            <motion.div
              key="prayer-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              <div className="bg-stone-900/40 border border-amber-500/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
                
                <div className="flex justify-between items-center border-b border-stone-850 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-400" />
                      <span>مواقيت الصلاة لليوم - مدينة {selectedCity}</span>
                    </h3>
                    <p className="text-[11px] text-stone-500 mt-1">تقويم أم القرى بالمملكة العربية السعودية</p>
                  </div>
                  <span className="text-xs font-bold text-amber-400 font-mono tracking-widest">{currentTime}</span>
                </div>

                {prayerInfo ? (
                  <div className="space-y-6">
                    {/* Glowing highlight Countdown strip */}
                    <div className="bg-gradient-to-r from-stone-950 via-emerald-950/20 to-stone-950 p-6 rounded-2xl border border-emerald-500/20 text-center relative overflow-hidden">
                      <div className="absolute top-2 right-2 text-[8px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded px-2">مواقيت حية</div>
                      <p className="text-xs text-stone-400">الوقت المتبقي لرفع الأذان القادم:</p>
                      <h2 className="text-xl md:text-2xl font-extrabold text-amber-400 tracking-wide mt-1.5 animate-pulse">
                        صلاة {prayerInfo.nextPrayerName} خلال {prayerInfo.remainingText}
                      </h2>
                    </div>

                    {/* Timeline visualization of the 5 daily prayers */}
                    <div className="relative border-r-2 border-stone-800 pr-6 space-y-8 py-2">
                      {[
                        { name: "الفجر", key: "fajr", time: prayerInfo.allTimes.fajr, icon: "🌅", desc: "أول الفجر المعترض في الأفق الشرقي" },
                        { name: "الظهر", key: "dhuhr", time: prayerInfo.allTimes.dhuhr, icon: "☀️", desc: "زوال الشمس عن كبد السماء" },
                        { name: "العصر", key: "asr", time: prayerInfo.allTimes.asr, icon: "🌤️", desc: "مصير ظل الشيء مثله بعد الفيء" },
                        { name: "المغرب", key: "maghrib", time: prayerInfo.allTimes.maghrib, icon: "🌇", desc: "مغيب قرص الشمس كاملاً تحت الأفق" },
                        { name: "العشاء", key: "isha", time: prayerInfo.allTimes.isha, icon: "🌙", desc: "مغيب الشفق الأحمر بالكامل" }
                      ].map((prayer) => {
                        const isNext = prayerInfo.nextPrayerName === prayer.name;
                        return (
                          <div key={prayer.key} className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            
                            {/* Point icon */}
                            <div className={`absolute -right-[31px] w-4 h-4 rounded-full border-2 transition ${
                              isNext ? "bg-amber-400 border-stone-950 shadow-lg shadow-amber-500/50 scale-125" : "bg-stone-900 border-stone-800"
                            }`} />

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xl">{prayer.icon}</span>
                                <h4 className={`text-md font-bold ${isNext ? "text-amber-400" : "text-stone-100"}`}>{prayer.name}</h4>
                                {isNext && (
                                  <span className="text-[9px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/20 font-bold animate-pulse">
                                    الأذان القادم
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-stone-500">{prayer.desc}</p>
                            </div>

                            <div className="flex items-center gap-4">
                              <span className="text-md font-extrabold font-mono text-stone-300 bg-stone-950 p-2 px-4 rounded-xl border border-stone-850">
                                {prayer.time} م
                              </span>
                            </div>

                          </div>
                        );
                      })}
                    </div>

                  </div>
                ) : (
                  <div className="py-12 text-center text-stone-500">جاري سحب مواقيت الصلاة من الخادم...</div>
                )}

              </div>
            </motion.div>
          )}

          {/* 3. QURAN READING TAB */}
          {activeTab === "quran" && (
            <motion.div
              key="quran-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Surah List navigation sidebar (4 cols) */}
              <div className="lg:col-span-4 bg-stone-900/40 border border-stone-850 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-stone-850 pb-3">
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    <span>فهرس السور المباركة</span>
                  </h4>
                  <span className="text-[10px] bg-stone-950 text-stone-500 px-2 py-0.5 rounded-full font-bold">
                    {filteredSurahs.length} سور
                  </span>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-600 absolute right-3 top-3" />
                  <input
                    type="text"
                    placeholder="ابحث باسم السورة..."
                    value={quranSearchQuery}
                    onChange={(e) => setQuranSearchQuery(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl pr-9 pl-3 py-2 text-xs text-stone-300 focus:outline-none placeholder:text-stone-700"
                  />
                </div>

                {/* Grid Lists */}
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin">
                  {filteredSurahs.map((surah) => {
                    const isSelected = selectedSurah.id === surah.id;
                    return (
                      <button
                        key={surah.id}
                        onClick={() => setSelectedSurah(surah)}
                        className={`w-full p-3 rounded-xl border text-right transition flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? "bg-amber-950/20 border-amber-500/30 text-amber-300 shadow-md"
                            : "bg-stone-950 border-stone-900 hover:border-stone-850 hover:bg-stone-900/30"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-mono font-bold text-amber-500 bg-amber-950/40 px-2.5 py-1 rounded-lg">
                            {surah.id}
                          </span>
                          <div>
                            <span className="text-xs font-bold block">{surah.name}</span>
                            <span className="text-[9px] text-stone-500 block">{surah.englishName}</span>
                          </div>
                        </div>

                        <div className="text-left text-[9px] text-stone-500">
                          <span className="block">{surah.versesCount} آيات</span>
                          <span className="block text-amber-600/70">{surah.revelationType}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Reading area (8 cols) */}
              <div className="lg:col-span-8 bg-stone-900/40 border border-amber-500/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
                
                {/* Custom Control Head */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-stone-850 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
                      <span>سورة {selectedSurah.name}</span>
                      <span className="text-xs bg-amber-950 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/15">
                        {selectedSurah.revelationType} • {selectedSurah.versesCount} آيات
                      </span>
                    </h3>
                    <p className="text-[10px] text-stone-500 mt-1">تلاوة وقراءة عطرة برسم المصحف مع الترجمة الإنجليزية</p>
                  </div>

                  {/* Font Sizer Controls */}
                  <div className="flex items-center gap-2.5 bg-stone-950 p-2 rounded-xl border border-stone-850">
                    <span className="text-[10px] text-stone-500 pr-1">حجم الخط:</span>
                    <button
                      onClick={() => setQuranFontSize(prev => Math.max(14, prev - 2))}
                      className="p-1 px-2.5 bg-stone-900 rounded-lg hover:text-amber-400 transition"
                      title="تصغير الخط"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-mono font-bold text-amber-400">{quranFontSize}px</span>
                    <button
                      onClick={() => setQuranFontSize(prev => Math.min(32, prev + 2))}
                      className="p-1 px-2.5 bg-stone-900 rounded-lg hover:text-amber-400 transition"
                      title="تكبير الخط"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Quran Verses List */}
                <div className="space-y-6 max-h-[550px] overflow-y-auto pl-2 pr-1 text-center">
                  
                  {/* Basmalah placeholder for surahs (excluding Al-Fatihah/Tawbah) */}
                  {selectedSurah.id !== 1 && (
                    <div className="py-4 text-xl md:text-2xl font-bold text-amber-300">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </div>
                  )}

                  {selectedSurah.verses.map((verse) => {
                    const isBookmarked = bookmarkedVerses.some(
                      b => b.surahId === selectedSurah.id && b.verseNumber === verse.number
                    );
                    return (
                      <div
                        key={verse.number}
                        className="py-5 border-b border-stone-850/60 last:border-0 text-right space-y-3 relative group"
                      >
                        {/* Interactive bookmarks and utilities */}
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-amber-500 bg-amber-950/40 p-1 px-2.5 rounded-lg border border-amber-500/10">
                            الآية {verse.number}
                          </span>

                          <button
                            onClick={() => toggleBookmarkVerse(selectedSurah.id, verse.number)}
                            className="p-1.5 hover:bg-stone-800 rounded-lg text-stone-500 hover:text-amber-400 transition"
                            title={isBookmarked ? "إلغاء العلامة المرجعية" : "حفظ كعلامة مرجعية"}
                          >
                            <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-amber-400 text-amber-400" : ""}`} />
                          </button>
                        </div>

                        {/* Arabic verse text */}
                        <p 
                          className="font-bold text-stone-100 leading-relaxed tracking-wide text-center"
                          style={{ fontSize: `${quranFontSize}px` }}
                        >
                          {verse.text}
                        </p>

                        {/* Translation */}
                        <p className="text-[11px] text-stone-400 italic text-center font-mono leading-relaxed opacity-80 max-w-2xl mx-auto">
                          {verse.translation}
                        </p>

                      </div>
                    );
                  })}

                </div>

                {/* Footer reading tip */}
                <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-4 flex items-start gap-2 text-[10px] text-stone-400 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p>
                    مواظبتك اليومية على قراءة القرآن تدعم تقدمك في لوحة الطاعات وتمنحك أوسمة وجوائز تقديرية جديدة داخل الحساب لتبقى دائماً على اتصال بكتاب ربك.
                  </p>
                </div>

              </div>
            </motion.div>
          )}

          {/* 4. ATHKAR & TASBEEH TAB */}
          {activeTab === "athkar" && (
            <motion.div
              key="athkar-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Interactive Tasbeeh Counter bead clicker (5 cols) */}
              <div className="lg:col-span-5 bg-stone-900/40 border border-amber-500/10 rounded-3xl p-6 shadow-2xl text-center space-y-6 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wide">السبحة الإلكترونية الفاخرة</span>
                  <h3 className="text-lg font-bold text-stone-100">سجل تسبيحك وذكرك هنا</h3>
                </div>

                {/* Circular Bead clicker layout */}
                <div className="relative py-8 flex items-center justify-center">
                  
                  {/* Glowing halo */}
                  <div className="absolute w-48 h-48 rounded-full bg-amber-500/5 blur-xl pointer-events-none" />

                  {/* Main Bead Button */}
                  <button
                    onClick={() => {
                      setTotalAthkarCount(prev => prev + 1);
                      if ("vibrate" in navigator) {
                        navigator.vibrate(20);
                      }
                    }}
                    className="w-40 h-40 rounded-full bg-gradient-to-br from-stone-900 via-stone-950 to-[#121c16] border-[4px] border-amber-500/30 hover:border-amber-400 active:scale-95 transition-all shadow-2xl relative flex flex-col items-center justify-center cursor-pointer group"
                  >
                    <span className="text-[10px] text-stone-500 font-bold">إجمالي التسبيح</span>
                    <span className="text-3xl font-black font-mono text-amber-400 tracking-tight mt-1">
                      {totalAthkarCount}
                    </span>
                    <span className="text-[8px] text-emerald-400 mt-1 font-bold tracking-widest animate-pulse">انقر للعد 📿</span>
                  </button>

                </div>

                <div className="space-y-3">
                  <p className="text-xs text-stone-400 leading-relaxed px-4">
                    انقر على الدائرة الذهبية الكبيرة لتسجيل التسبيحات، وسيتم حفظ أرقام إنجازك الإجمالية في الذاكرة لتنافس نفسك يومياً!
                  </p>
                  
                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        if (confirm("هل تريد تصفير عداد السبحة الإلكترونية؟")) {
                          setTotalAthkarCount(0);
                        }
                      }}
                      className="px-4 py-1.5 bg-stone-950 hover:bg-stone-900 border border-stone-850 hover:border-rose-500/30 text-stone-400 hover:text-rose-400 rounded-lg text-[10px] font-bold transition"
                    >
                      تصفير العداد الإجمالي
                    </button>
                  </div>
                </div>
              </div>

              {/* Standard Athkar Lists with item count limits (7 cols) */}
              <div className="lg:col-span-7 bg-stone-900/40 border border-stone-850 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
                
                <div className="flex justify-between items-center border-b border-stone-850 pb-4">
                  <div>
                    <h3 className="text-md font-bold text-stone-100">الأوراد والأذكار المأثورة لليوم</h3>
                    <p className="text-[10px] text-stone-500 mt-0.5">انقر على بطاقة الورد لخصم التكرار تدريجياً حتى الانتهاء</p>
                  </div>
                  
                  <button
                    onClick={loadAthkar}
                    className="p-1.5 bg-stone-950 border border-stone-850 rounded-lg text-stone-400 hover:text-stone-200 transition"
                    title="إعادة تعيين أعداد الأذكار"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* List container */}
                <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                  {athkarList.map((thikr, idx) => {
                    const isDone = thikr.currentCount === 0;
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border transition-all duration-300 text-right flex items-center justify-between gap-4 relative group ${
                          isDone
                            ? "bg-emerald-950/10 border-emerald-900/20 opacity-60"
                            : "bg-stone-950 border-stone-900 hover:border-amber-500/20"
                        }`}
                      >
                        <div 
                          className="space-y-1.5 flex-1 cursor-pointer select-none"
                          onClick={() => handleThikrClick(idx)}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              thikr.category === "صباح" ? "bg-amber-500/15 text-amber-400" :
                              thikr.category === "مساء" ? "bg-indigo-500/15 text-indigo-400" : "bg-emerald-500/15 text-emerald-400"
                            }`}>
                              {thikr.category}
                            </span>
                            {isDone && (
                              <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-0.5">
                                <Check className="w-3 h-3" />
                                <span>تم الورد</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs md:text-sm font-bold text-stone-200 leading-relaxed">
                            {thikr.text}
                          </p>
                        </div>

                        {/* Decrement Counter Bubble */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleThikrClick(idx)}
                            disabled={isDone}
                            className={`w-12 h-12 rounded-full font-mono font-bold text-sm flex flex-col items-center justify-center transition-all cursor-pointer ${
                              isDone
                                ? "bg-stone-900 text-stone-600 border border-stone-850 cursor-not-allowed"
                                : "bg-gradient-to-r from-emerald-800 to-emerald-900 hover:opacity-95 text-emerald-100 border border-emerald-700/20 active:scale-95"
                            }`}
                          >
                            <span className="text-xs leading-none">{thikr.currentCount}</span>
                            <span className="text-[7px] text-emerald-400 leading-none mt-1">تكرار</span>
                          </button>

                          <button
                            onClick={() => handleResetThikr(idx)}
                            className="p-1.5 hover:bg-stone-900 rounded-lg text-stone-600 hover:text-stone-400 transition"
                            title="إعادة العداد"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Quick Add Form */}
                <div className="border-t border-stone-850 pt-5 space-y-3">
                  <h4 className="text-xs font-bold text-amber-400">أضف ذكراً أو دعاءً خاصاً بك للأوراد:</h4>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="مثال: سبحان الله وبحمده عدد خلقه ورضا نفسه..."
                      value={customThikrText}
                      onChange={(e) => setCustomThikrText(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none placeholder:text-stone-700 grow"
                    />
                    
                    <select
                      value={customThikrCategory}
                      onChange={(e: any) => setCustomThikrCategory(e.target.value)}
                      className="bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                    >
                      <option value="تذكير">تذكير</option>
                      <option value="أدعية">دعاء</option>
                    </select>

                    <button
                      onClick={handleAddThikr}
                      disabled={!customThikrText.trim()}
                      className="px-5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-stone-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة للورد</span>
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 5. USER PROFILE & STATISTICS TAB */}
          {activeTab === "profile" && (
            <motion.div
              key="profile-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              
              {/* User stats overview row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                <div className="bg-stone-900/40 border border-stone-850 rounded-2xl p-5 shadow-lg text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-2 h-2 bg-amber-500 rounded-full m-1" />
                  <span className="text-[10px] text-stone-500 font-bold block uppercase">سلسلة الالتزام الحالية</span>
                  <span className="text-2xl font-extrabold font-mono text-amber-400 mt-2 block">{streakCount} يوم</span>
                  <span className="text-[9px] text-stone-400 block mt-1">تحديث حي من الخادم</span>
                </div>

                <div className="bg-stone-900/40 border border-stone-850 rounded-2xl p-5 shadow-lg text-center">
                  <span className="text-[10px] text-stone-500 font-bold block uppercase">مجموع الاستغفار والتسبيح</span>
                  <span className="text-2xl font-extrabold font-mono text-amber-400 mt-2 block">{totalAthkarCount}</span>
                  <span className="text-[9px] text-stone-400 block mt-1">مسجلة بالسبحة الإلكترونية</span>
                </div>

                <div className="bg-stone-900/40 border border-stone-850 rounded-2xl p-5 shadow-lg text-center">
                  <span className="text-[10px] text-stone-500 font-bold block uppercase">نسبة ختم السور ومتابعة القراءة</span>
                  <span className="text-2xl font-extrabold font-mono text-emerald-400 mt-2 block">{readProgress}%</span>
                  <span className="text-[9px] text-stone-400 block mt-1">بناءً على العلامات المرجعية</span>
                </div>

                <div className="bg-stone-900/40 border border-stone-850 rounded-2xl p-5 shadow-lg text-center">
                  <span className="text-[10px] text-stone-500 font-bold block uppercase">الأوسمة والجوائز المفتوحة</span>
                  <span className="text-2xl font-extrabold font-mono text-amber-400 mt-2 block">
                    {BADGES.filter(b => streakCount >= b.unlockedAtStreak).length} / {BADGES.length}
                  </span>
                  <span className="text-[9px] text-stone-400 block mt-1">ترقي بالالتزام اليومي</span>
                </div>

              </div>

              {/* Achievement and Badges section */}
              <div className="bg-stone-900/40 border border-amber-500/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
                <div>
                  <h3 className="text-md font-bold text-stone-100 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-400" />
                    <span>أوسمة وجوائز الالتزام بالطاعات والذكر</span>
                  </h3>
                  <p className="text-xs text-stone-400 mt-1">كل يوم جديد تسجل فيه حضورك يقرّبك من فتح أوسمة مباركة جديدة لرفع همتك</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                  {BADGES.map((badge) => {
                    const isUnlocked = streakCount >= badge.unlockedAtStreak;
                    return (
                      <div
                        key={badge.id}
                        className={`p-4 rounded-2xl border text-center relative overflow-hidden transition duration-300 ${
                          isUnlocked
                            ? "bg-stone-950 border-amber-500/20 ring-1 ring-amber-500/10"
                            : "bg-stone-950/40 border-stone-900 opacity-40 select-none"
                        }`}
                      >
                        <span className="text-3xl block mb-2">{badge.icon}</span>
                        <h4 className="text-xs font-bold text-stone-200">{badge.title}</h4>
                        <p className="text-[9px] text-stone-500 mt-1 leading-relaxed">{badge.description}</p>
                        
                        <div className="mt-3">
                          {isUnlocked ? (
                            <span className="inline-block text-[8px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                              مفتوح 🔓
                            </span>
                          ) : (
                            <span className="inline-block text-[8px] bg-stone-900 text-stone-500 px-2 py-0.5 rounded-full font-bold">
                              يتطلب {badge.unlockedAtStreak} أيام 🔒
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Favorites Lists Section (verses + reminders) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Favorite Verses */}
                <div className="bg-stone-900/40 border border-stone-850 rounded-3xl p-6 shadow-xl space-y-4">
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>الآيات القرآنية المفضلة لديك</span>
                  </h4>

                  {favoriteVerses.length === 0 ? (
                    <div className="py-8 text-center text-stone-600 text-xs">
                      لا توجد آيات محفوظة في المفضلة بعد. انقر على قلب الآية لحفظها هنا!
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[250px] overflow-y-auto">
                      {favoriteVerses.map((v, i) => (
                        <div key={i} className="bg-stone-950 p-3 rounded-xl border border-stone-900 text-right space-y-1.5">
                          <p className="text-xs font-bold text-stone-200">" {v.text} "</p>
                          <span className="inline-block text-[9px] text-amber-500">سورة {v.surah} • {v.number}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Favorite Reminders */}
                <div className="bg-stone-900/40 border border-stone-850 rounded-3xl p-6 shadow-xl space-y-4">
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>المواعظ والحكم المفضلة</span>
                  </h4>

                  {favoriteReminders.length === 0 ? (
                    <div className="py-8 text-center text-stone-600 text-xs">
                      لا توجد مواعظ في المفضلة حالياً. احفظ مواعظك المفضلة لتظهر هنا.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[250px] overflow-y-auto">
                      {favoriteReminders.map((r, i) => (
                        <div key={i} className="bg-stone-950 p-3 rounded-xl border border-stone-900 text-right space-y-1.5">
                          <p className="text-xs font-bold text-stone-200 italic">" {r.text} "</p>
                          <span className="inline-block text-[9px] text-amber-500">— {r.author}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Modern Premium Footer */}
      <footer className="border-t border-stone-900 bg-stone-950/90 py-8 px-4 mt-12 text-center text-stone-500 space-y-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs leading-relaxed">
            جميع الحقوق محفوظة © {new Date().getFullYear()} منصة ومساعد <strong className="text-amber-400">الذَّاكِرُ</strong> الإسلامي الرقمي.
          </p>

          <p className="text-[10px] text-stone-600">
            تم تطوير هذا التطبيق بحرفية إسلامية مستوحاة من العمارة والزخرفة الإسلامية الأندلسية لتأمل وتدبر كتاب الله عز وجل.
          </p>
        </div>
      </footer>

    </div>
  );
}

import { useState, useRef, useEffect, useCallback } from "react";
import useLanguage from "../../Hooks/useLanguage";
import useTheme from "../../Hooks/useTheme";
import { usePageTitle } from "../../Hooks/pageName";
import PageTransition from "../../Hooks/PageTransition";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { FiRotateCcw, FiArrowRight, FiCheck } from "react-icons/fi";
import { formatLocaleNumber } from "../../Hooks/localeUtils";

const PRESETS = [
  { id: "subhanallah", en: "SubhanAllah", bn: "সুবহান-আল্লাহ", ar: "سُبْحَانَ اللّٰہِ", target: 33 },
  { id: "alhamdulillah", en: "Alhamdulillah", bn: "আল'হামদুলিল্লাহ", ar: "اَلْحَمْدُ لِلّٰہِ", target: 33 },
  { id: "allahuakbar", en: "Allahu Akbar", bn: "আল্লাহু আকবার", ar: "اَللّٰہُ اَکْبَرُ", target: 34 },
  { id: "astaghfirullah", en: "Astaghfirullah", bn: "আস্তাগফিরুল্লাহ", ar: "اَسْتَغْفِرُ اللّٰہَ", target: 100 },
  { id: "general", en: "General", bn: "সাধারণ", ar: "ذِکْرُ اللّٰہِ", target: Infinity },
];

const DAILY_TRACKER_KEY = "tasbeeh_daily_tracker";

const Tasbeeh = () => {
  usePageTitle("Tasbeeh", " | Dhikr Time");
  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/16"
    : "border-[var(--color-text-light)]/16";
  const surface = isDark ? "surface-dark" : "surface-light";
  const bgActive = isDark
    ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
    : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]";
  const strokeColor = isDark ? "#cfe6c8" : "#105a59";
  const trackColor = isDark
    ? "rgba(207, 230, 200, 0.14)"
    : "rgba(16, 90, 89, 0.14)";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const [activePreset, setActivePreset] = useState(PRESETS[0]);
  const [count, setCount] = useState(0);
  const [confirmResetStats, setConfirmResetStats] = useState(false);

  const completed =
    activePreset.target !== Infinity && count >= activePreset.target;

  const [dailyStats, setDailyStats] = useState(() => {
    const today = new Date().toLocaleDateString();
    try {
      const stored = localStorage.getItem(DAILY_TRACKER_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.date === today) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return { date: today, sessionsCompleted: 0, totalCount: 0 };
  });

  const containerRef = useRef(null);
  const tapBtnRef = useRef(null);
  const pulseRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(DAILY_TRACKER_KEY, JSON.stringify(dailyStats));
  }, [dailyStats]);

  const handlePresetSelect = (preset) => {
    setActivePreset(preset);
    setCount(0);
  };

  const handleResetOrNext = () => {
    if (completed && activePreset.target !== Infinity) {
      const currentIndex = PRESETS.findIndex((p) => p.id === activePreset.id);
      if (currentIndex === 3) {
        const today = new Date().toLocaleDateString();
        setDailyStats((prev) =>
          prev.date === today
            ? { ...prev, sessionsCompleted: prev.sessionsCompleted + 1 }
            : { date: today, sessionsCompleted: 1, totalCount: 0 }
        );
        setActivePreset(PRESETS[0]);
      } else if (currentIndex >= 0 && currentIndex < 3) {
        setActivePreset(PRESETS[currentIndex + 1]);
      }
    }
    setCount(0);
  };

  useEffect(() => {
    if (completed) {
      if (tapBtnRef.current) {
        gsap.fromTo(
          tapBtnRef.current,
          { scale: 1 },
          { scale: 1.04, yoyo: true, repeat: 1, duration: 0.18, ease: "power2.out" }
        );
      }
      if (pulseRef.current) {
        gsap.fromTo(
          pulseRef.current,
          { scale: 0.96, opacity: 0.4 },
          { scale: 1.22, opacity: 0, duration: 0.6, ease: "power3.out" }
        );
      }
      if (window.navigator?.vibrate) {
        window.navigator.vibrate([120, 60, 120]);
      }
    }
  }, [completed]);

  const handleTap = useCallback(() => {
    if (completed && activePreset.target !== Infinity) return;
    if (window.navigator?.vibrate) {
      window.navigator.vibrate(15);
    }
    if (tapBtnRef.current) {
      gsap.fromTo(
        tapBtnRef.current,
        { scale: 0.96 },
        { scale: 1, duration: 0.35, ease: "elastic.out(1.2, 0.5)" }
      );
    }
    const today = new Date().toLocaleDateString();
    setCount((prev) => prev + 1);
    setDailyStats((prev) =>
      prev.date === today
        ? { ...prev, totalCount: prev.totalCount + 1 }
        : { date: today, sessionsCompleted: 0, totalCount: 1 }
    );
  }, [completed, activePreset.target]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === "Space" && document.activeElement?.tagName !== "BUTTON") {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleTap]);

  useGSAP(
    () => {
      gsap.fromTo(
        containerRef.current,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" }
      );
    },
    { scope: containerRef }
  );

  const size = 250;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress =
    activePreset.target !== Infinity
      ? Math.min((count / activePreset.target) * 100, 100)
      : count % 100;
  const dashOffset = circumference - (circumference * progress) / 100;

  const currentCountText = formatLocaleNumber(count, language);
  const targetText =
    activePreset.target === Infinity
      ? "∞"
      : formatLocaleNumber(activePreset.target, language);

  const actionLabel = !completed
    ? language === "bn"
      ? "রিসেট"
      : "Reset"
    : activePreset.id === "astaghfirullah"
      ? language === "bn"
        ? "সেশন সম্পন্ন করুন"
        : "Complete Session"
      : language === "bn"
        ? "পরবর্তী জিকির"
        : "Next Dhikr";

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-5xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-20 ${fontClass} ${textMain}`}
      >
        <div className="pb-6 mb-8 border-b border-current/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-5xl font-bold font-amiri tracking-tight">
              {language === "en" ? "Tasbeeh" : "তাসবিহ"}
            </h1>
            <p className="text-sm opacity-75 mt-1.5">
              {language === "en"
                ? "Tap the counter or press Spacebar on your keyboard."
                : "গণনা করতে বৃত্তে ট্যাপ করুন অথবা স্পেসবার চাপুন।"}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const isActive = activePreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? bgActive
                      : `border ${borderCol} opacity-75 hover:opacity-100`
                  }`}
                >
                  {language === "en" ? preset.en : preset.bn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Counter Instrument */}
          <div className={`lg:col-span-7 rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center ${surface}`}>
            <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl mb-1">
              {activePreset.ar}
            </p>
            <h2 className="text-base sm:text-lg font-bold opacity-75 mb-7">
              {language === "en" ? activePreset.en : activePreset.bn}
            </h2>

            <div className="relative flex items-center justify-center w-[250px] h-[250px] mb-7">
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="-rotate-90"
              >
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={trackColor}
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  className="transition-all duration-300 ease-out"
                />
              </svg>

              <div
                ref={pulseRef}
                className="absolute inset-4 rounded-full pointer-events-none opacity-0"
                style={{ border: `2px solid ${strokeColor}` }}
              />

              <button
                ref={tapBtnRef}
                type="button"
                onClick={handleTap}
                disabled={completed}
                className={`absolute inset-4 rounded-full flex flex-col items-center justify-center cursor-pointer transition-colors select-none focus:outline-none disabled:cursor-default ${
                  isDark
                    ? "bg-[var(--color-text-dark)]/6 hover:bg-[var(--color-text-dark)]/10"
                    : "bg-[var(--color-text-light)]/6 hover:bg-[var(--color-text-light)]/10"
                }`}
                aria-label="Increment Tasbeeh count"
              >
                <span className="text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight">
                  {currentCountText}
                </span>
                <span className="text-sm font-semibold opacity-60 mt-1">
                  / {targetText}
                </span>
              </button>
            </div>

            {completed && (
              <div className="inline-flex items-center gap-1.5 text-sm font-bold mb-4">
                <FiCheck className="w-4 h-4" />
                <span>
                  {language === "en"
                    ? "Target reached — MashaAllah"
                    : "লক্ষ্য পূরণ হয়েছে — মাশাআল্লাহ্‌"}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleResetOrNext}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                completed ? bgActive : `border ${borderCol} hover:opacity-80`
              }`}
            >
              {completed ? (
                <FiArrowRight className="w-4 h-4" />
              ) : (
                <FiRotateCcw className="w-4 h-4" />
              )}
              <span>{actionLabel}</span>
            </button>
          </div>

          {/* Daily Summary Panel */}
          <div className={`lg:col-span-5 rounded-2xl p-6 sm:p-8 flex flex-col justify-between ${surface}`}>
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest opacity-60 mb-1">
                  {language === "en" ? "Daily Summary" : "দৈনিক সারসংক্ষেপ"}
                </p>
                <h3 className="text-2xl font-bold font-amiri">
                  {language === "en" ? "Today's Dhikr" : "আজকের জিকির"}
                </h3>
              </div>

              <div className={`p-5 rounded-xl border ${borderCol}`}>
                <span className="text-xs font-semibold uppercase tracking-wider opacity-60 block mb-1">
                  {language === "en" ? "Total Count" : "মোট গণনা"}
                </span>
                <span className="text-4xl font-extrabold tabular-nums">
                  {formatLocaleNumber(dailyStats.totalCount, language)}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-semibold mb-2">
                  <span className="opacity-75">
                    {language === "en" ? "Full Sessions" : "সম্পূর্ণ সেশন"}
                  </span>
                  <span>
                    {language === "en"
                      ? `${dailyStats.sessionsCompleted} / 5`
                      : `${formatLocaleNumber(dailyStats.sessionsCompleted, language)} / ৫`}
                  </span>
                </div>
                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: trackColor }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${Math.min((dailyStats.sessionsCompleted / 5) * 100, 100)}%`,
                      backgroundColor: strokeColor,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-current/10">
              {!confirmResetStats ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetStats(true)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold border ${borderCol} opacity-75 hover:opacity-100 cursor-pointer transition-opacity`}
                >
                  {language === "en" ? "Reset Today's Progress" : "আজকের হিসাব রিসেট করুন"}
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDailyStats({
                        date: new Date().toLocaleDateString(),
                        sessionsCompleted: 0,
                        totalCount: 0,
                      });
                      localStorage.removeItem(DAILY_TRACKER_KEY);
                      setConfirmResetStats(false);
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${bgActive}`}
                  >
                    {language === "en" ? "Confirm" : "নিশ্চিত"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetStats(false)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border ${borderCol} cursor-pointer`}
                  >
                    {language === "en" ? "Cancel" : "বাতিল"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Tasbeeh;

import { Link } from "react-router-dom";
import { useRef } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import "./Dua.css";
import { usePageTitle } from "../../Hooks/pageName";
import PageTransition from "../../Hooks/PageTransition";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";

/* ─────────────────────────────────────────────────────────────
   Bespoke Meaningful SVG Icons (currentColor — Light & Dark)
   ───────────────────────────────────────────────────────────── */
const MorningEveningIcon = () => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-16 h-16 transition-transform duration-500 group-hover:scale-105"
  >
    {/* Connecting celestial arc */}
    <path d="M18 54a30 30 0 0 1 60 0" strokeDasharray="3 4" opacity="0.45" />
    {/* Horizon */}
    <line x1="12" y1="66" x2="84" y2="66" />
    <line x1="22" y1="74" x2="74" y2="74" opacity="0.45" />
    {/* Rising Sun (Morning) */}
    <path d="M22 66a12 12 0 0 1 24 0" fill="currentColor" fillOpacity="0.12" />
    <line x1="34" y1="45" x2="34" y2="49" />
    <line x1="21" y1="51" x2="24" y2="54" />
    <line x1="47" y1="51" x2="44" y2="54" />
    {/* Crescent Moon & Star (Evening) */}
    <path
      d="M68 28a11 11 0 1 0 11 14 8.5 8.5 0 0 1-11-14z"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path d="M77 23v4M75 25h4" strokeWidth="2" />
  </svg>
);

const AfterSalahIcon = () => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-16 h-16 transition-transform duration-500 group-hover:scale-105"
  >
    {/* Mihrab / Mosque Arch */}
    <path
      d="M24 76V46c0-14 10-24 24-30 14 6 24 16 24 30v30"
      fill="currentColor"
      fillOpacity="0.06"
    />
    <path d="M32 76V48c0-10 7-17 16-22 9 5 16 12 16 22v28" opacity="0.45" />
    {/* Hanging Lantern (Fanous) */}
    <line x1="48" y1="16" x2="48" y2="30" />
    <path
      d="M42 34l6-4 6 4v12l-6 4-6-4V34z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <line x1="48" y1="50" x2="48" y2="54" />
    {/* Prayer Mat Base */}
    <line x1="16" y1="76" x2="80" y2="76" />
    <line x1="26" y1="82" x2="70" y2="82" opacity="0.4" />
  </svg>
);

const QuranSunnahIcon = () => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-16 h-16 transition-transform duration-500 group-hover:scale-105"
  >
    {/* Gentle radiance rays */}
    <line x1="48" y1="14" x2="48" y2="20" opacity="0.5" />
    <line x1="34" y1="18" x2="37" y2="23" opacity="0.4" />
    <line x1="62" y1="18" x2="59" y2="23" opacity="0.4" />
    {/* Open Mushaf Pages */}
    <path
      d="M48 34c-6-5-16-6-26-3v27c10-3 20-2 26 3 6-5 16-6 26-3V31c-10-3-20-2-26 3z"
      fill="currentColor"
      fillOpacity="0.1"
    />
    <line x1="48" y1="34" x2="48" y2="61" />
    {/* Text lines inside Mushaf */}
    <line x1="28" y1="40" x2="42" y2="41" opacity="0.55" />
    <line x1="28" y1="47" x2="42" y2="48" opacity="0.55" />
    <line x1="54" y1="41" x2="68" y2="40" opacity="0.55" />
    <line x1="54" y1="48" x2="68" y2="47" opacity="0.55" />
    {/* Rehal Stand */}
    <path d="M30 61l36 20M66 61L30 81" />
  </svg>
);

const IstighfarIcon = () => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-16 h-16 transition-transform duration-500 group-hover:scale-105"
  >
    {/* Tasbeeh Loop */}
    <circle cx="48" cy="44" r="24" strokeDasharray="1 7" strokeWidth="4.5" />
    <circle cx="48" cy="44" r="24" opacity="0.2" strokeWidth="1.5" />
    {/* Imam / Divider Bead & Tassel */}
    <rect
      x="45"
      y="67"
      width="6"
      height="9"
      rx="3"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <path d="M48 76v8M45 79l-3 5M51 79l3 5" />
    {/* Inner Crescent of Peace & Forgiveness */}
    <path
      d="M52 34a11 11 0 1 0 8 18 8.5 8.5 0 0 1-8-18z"
      fill="currentColor"
      fillOpacity="0.14"
    />
  </svg>
);

const IslamicStarOrnament = ({ className = "" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className={className}
  >
    <rect x="11" y="11" width="26" height="26" />
    <rect x="11" y="11" width="26" height="26" transform="rotate(45 24 24)" />
    <circle cx="24" cy="24" r="4" />
  </svg>
);

const Dua = () => {
  usePageTitle("Dua", " | Dhikr Time");
  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const cardSurface = isDark ? "card-interactive-dark" : "card-interactive-light";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/14"
    : "border-[var(--color-text-light)]/14";
  const surface = isDark ? "surface-dark" : "surface-light";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const containerRef = useRef(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const cards = containerRef.current.querySelectorAll(".dua-card");
      gsap.fromTo(
        ".dua-header",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" }
      );
      gsap.fromTo(
        cards,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef }
  );

  const cards = [
    {
      num: "01",
      to: `/dua/morning-evening?lang=${language}`,
      icon: <MorningEveningIcon />,
      arabicTitle: "أَذْکَارُ الصَّبَاحِ وَالْمَسَاءِ",
      labelEn: "Morning & Evening",
      labelBn: "সকাল এবং সন্ধ্যা",
      descEn: "Daily Adhkar for protection, tranquility, and barakah throughout the day and night.",
      descBn: "সকাল ও সন্ধ্যার সুরক্ষা, প্রশান্তি এবং বরকতের মাসনূন জিকিরসমূহ।",
    },
    {
      num: "02",
      to: `/dua/after-salah?lang=${language}`,
      icon: <AfterSalahIcon />,
      arabicTitle: "أَذْکَارُ بَعْدَ الصَّلَاۃِ",
      labelEn: "After Salah",
      labelBn: "সালাতের পরে",
      descEn: "Authentic tasbeeh and supplications recited after obligatory daily prayers.",
      descBn: "ফরজ সালাত আদায়ের পর পাঠ করার জন্য সুন্নাহ জিকির ও দু'আ।",
    },
    {
      num: "03",
      to: `/dua/quran-sunnah?lang=${language}`,
      icon: <QuranSunnahIcon />,
      arabicTitle: "أَدْعِیَۃٌ مِنَ الْقُرْآنِ وَالسُّنَّۃِ",
      labelEn: "Quran & Sunnah",
      labelBn: "কুরআন ও সুন্নাহ",
      descEn: "Comprehensive Rabbana and prophetic supplications for guidance and wellbeing.",
      descBn: "পবিত্র কুরআন ও সহীহ সুন্নাহ থেকে সংকলিত সর্বজনীন দু'আ।",
    },
    {
      num: "04",
      to: `/dua/istighfar?lang=${language}`,
      icon: <IstighfarIcon />,
      arabicTitle: "اَلْاِسْتِغْفَارُ وَالتَّوْبَۃُ",
      labelEn: "Istighfar",
      labelBn: "ইসতিগফার",
      descEn: "Sayyidul Istighfar and heartfelt prayers seeking Allah's mercy and forgiveness.",
      descBn: "সাইয়্যেদুল ইসতিগফার ও আল্লাহ্‌র ক্ষমা ও রহমত প্রার্থনার দু'আসমূহ।",
    },
  ];

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-7xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-20 ${fontClass} ${textMain}`}
      >
        {/* Decorated Editorial Header */}
        <div className="dua-header pb-8 mb-10 border-b border-current/12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-2">
              <IslamicStarOrnament className="w-6 h-6 opacity-70" />
              <span className="text-xs font-bold uppercase tracking-widest opacity-65">
                {language === "bn" ? "মাসনূন দু'আ সংকলন" : "Hisn al-Muslim · Adhkar"}
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold font-amiri tracking-tight">
              {language === "bn" ? "দু'আ ও জিকির" : "Dua & Adhkar"}
            </h1>
            <p className="text-sm sm:text-base opacity-75 mt-2">
              {language === "en"
                ? "Authentic daily supplications with clear Indo-Pak Arabic script, pronunciation, and translation."
                : "স্পষ্ট আরবি, বাংলা উচ্চারণ এবং অর্থসহ প্রতিদিনের মাসনূন দু'আসমূহ।"}
            </p>
          </div>

          <div className={`rounded-2xl px-5 py-4 ${surface} lg:text-right shrink-0`}>
            <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl leading-[1.8]">
              اَلَا بِذِکْرِ اللّٰہِ تَطْمَئِنُّ الْقُلُوْبُ
            </p>
            <p className="text-xs opacity-65 mt-1">
              {language === "bn"
                ? "জেনে রাখো, আল্লাহ্‌র জিকিরেই অন্তর প্রশান্ত হয় — ১৩:২৮"
                : "Surely in the remembrance of Allah do hearts find rest — 13:28"}
            </p>
          </div>
        </div>

        {/* Decorated 2x2 Architectural Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map(({ num, to, icon, arabicTitle, labelEn, labelBn, descEn, descBn }) => (
            <Link
              key={to}
              to={to}
              className={`dua-card group relative rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-6 overflow-hidden ${cardSurface} hover:-translate-y-1`}
            >
              {/* Subtle Corner Geometric Ornament */}
              <IslamicStarOrnament className="absolute -bottom-5 -right-5 w-28 h-28 opacity-[0.06] group-hover:opacity-[0.12] group-hover:rotate-12 transition-all duration-500 pointer-events-none" />

              {/* Framed Arch SVG Icon */}
              <div
                className={`relative w-24 h-28 sm:w-28 sm:h-32 shrink-0 rounded-t-full rounded-b-2xl border ${borderCol} flex items-center justify-center ${
                  isDark
                    ? "bg-[var(--color-text-dark)]/[0.06]"
                    : "bg-[var(--color-text-light)]/[0.06]"
                }`}
              >
                {icon}
              </div>

              {/* Card Body */}
              <div className="flex-1 min-w-0 relative z-10">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold tabular-nums opacity-50">
                    {num}
                  </span>
                  <FiArrowUpRight className="w-4 h-4 opacity-55 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                </div>

                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl sm:text-3xl leading-[1.7] text-right mb-1 opacity-90"
                >
                  {arabicTitle}
                </p>

                <h2 className="text-xl sm:text-2xl font-bold font-amiri tracking-tight">
                  {language === "bn" ? labelBn : labelEn}
                </h2>

                <p className="text-xs sm:text-sm opacity-75 leading-relaxed mt-1.5">
                  {language === "bn" ? descBn : descEn}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};

export default Dua;

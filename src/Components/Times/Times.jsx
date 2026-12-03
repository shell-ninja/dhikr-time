import { useRef, useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import useSWR from "swr";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { FiMapPin, FiCalendar } from "react-icons/fi";
import Loader from "../../Hooks/Loader";
import ErrorGPT from "../../Hooks/ErrorGPT";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";
import { formatLocaleNumber, toBengaliNumber } from "../../Hooks/localeUtils";

const fetcher = async (url) => {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error("Failed to fetch prayer times");
    error.status = res.status;
    throw error;
  }
  return res.json();
};

const PRAYER_NAMES = {
  en: {
    Fajr: "Fajr",
    Sunrise: "Sunrise",
    Dhuhr: "Dhuhr",
    Asr: "Asr",
    Maghrib: "Maghrib",
    Isha: "Isha",
    Tahajjud: "Tahajjud",
  },
  bn: {
    Fajr: "ফজর",
    Sunrise: "সূর্যোদয়",
    Dhuhr: "যুহর",
    Asr: "আসর",
    Maghrib: "মাগরিব",
    Isha: "ইশা",
    Tahajjud: "তাহাজ্জুদ",
  },
};

const Times = ({ formData: propFormData, embedded = false }) => {
  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/14"
    : "border-[var(--color-text-light)]/14";
  const surface = isDark ? "surface-dark" : "surface-light";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const resolvedFormData = useMemo(() => {
    if (propFormData) return propFormData;
    try {
      const saved = localStorage.getItem("prayerTimesFormData");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [propFormData]);

  const {
    City: city,
    Country: country,
    Latitude: lat,
    Longitude: lon,
    Method: selectedMethod = 1,
    Number: schoolNum = 1,
    School: schoolName,
  } = resolvedFormData || {};

  const now = new Date();
  const todayStr = `${String(now.getDate()).padStart(2, "0")}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}-${now.getFullYear()}`;
  const aladhanSchool = schoolName === "Hanafi" || schoolNum === 1 ? 1 : 0;
  const shouldFetch = Boolean(lat && lon);
  const API = shouldFetch
    ? `https://api.aladhan.com/v1/timings/${todayStr}?latitude=${lat}&longitude=${lon}&method=${selectedMethod}&school=${aladhanSchool}`
    : null;

  const { data, error, isLoading } = useSWR(API, fetcher);
  const [nextPrayerInfo, setNextPrayerInfo] = useState(null);
  const containerRef = useRef(null);

  useGSAP(
    () => {
      if (!data || !containerRef.current) return;
      const rows = containerRef.current.querySelectorAll(".prayer-row");
      gsap.fromTo(
        rows,
        { x: -12, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [data] }
  );

  useEffect(() => {
    const dataTimes = data?.data?.timings;
    if (!dataTimes) return;

    const calculateNextPrayer = () => {
      const current = new Date();
      const currentTotalSeconds =
        current.getHours() * 3600 + current.getMinutes() * 60 + current.getSeconds();

      let nextFound = null;
      let minDiffSeconds = Infinity;

      const pTimes = {
        Fajr: dataTimes.Fajr,
        Sunrise: dataTimes.Sunrise,
        Dhuhr: dataTimes.Dhuhr,
        Asr: dataTimes.Asr,
        Maghrib: dataTimes.Maghrib,
        Isha: dataTimes.Isha,
        Tahajjud: dataTimes.Lastthird,
      };

      Object.entries(pTimes).forEach(([pName, pTime]) => {
        if (!pTime) return;
        const cleanTime = pTime.split(" ")[0];
        const parts = cleanTime.split(":");
        if (parts.length < 2) return;
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10);
        let pTotalSeconds = h * 3600 + m * 60;

        if (pTotalSeconds <= currentTotalSeconds) {
          pTotalSeconds += 24 * 3600;
        }

        const diff = pTotalSeconds - currentTotalSeconds;
        if (diff > 0 && diff < minDiffSeconds) {
          minDiffSeconds = diff;
          nextFound = pName;
        }
      });

      if (nextFound && minDiffSeconds !== Infinity) {
        const hrs = Math.floor(minDiffSeconds / 3600);
        const mins = Math.floor((minDiffSeconds % 3600) / 60);
        const secs = minDiffSeconds % 60;

        const pad = (v) => String(v).padStart(2, "0");
        const formattedCountdown =
          language === "bn"
            ? `${toBengaliNumber(pad(hrs))}:${toBengaliNumber(pad(mins))}:${toBengaliNumber(pad(secs))}`
            : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;

        setNextPrayerInfo({
          key: nextFound,
          name: PRAYER_NAMES[language][nextFound],
          countdown: formattedCountdown,
        });
      }
    };

    calculateNextPrayer();
    const interval = setInterval(calculateNextPrayer, 1000);
    return () => clearInterval(interval);
  }, [data, language]);

  if (!resolvedFormData) {
    return (
      <div className={`min-h-[60vh] flex flex-col items-center justify-center px-6 py-24 text-center ${textMain} ${fontClass}`}>
        <p className="text-xl font-semibold mb-4">
          {language === "bn" ? "কোনো লোকেশন নির্বাচন করা হয়নি।" : "No location selected yet."}
        </p>
        <Link
          to="/"
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold ${
            isDark
              ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
              : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]"
          }`}
        >
          {language === "bn" ? "লোকেশন নির্বাচন করুন" : "Set Location"}
        </Link>
      </div>
    );
  }

  if (!shouldFetch) return <ErrorGPT />;
  if (isLoading) return <Loader />;
  if (error) return <ErrorGPT />;

  const date = data?.data?.date;
  const times = data?.data?.timings;

  if (!date || !times) return <ErrorGPT />;

  const prayerTimes = {
    Fajr: times.Fajr,
    Sunrise: times.Sunrise,
    Dhuhr: times.Dhuhr,
    Asr: times.Asr,
    Maghrib: times.Maghrib,
    Isha: times.Isha,
    Tahajjud: times.Lastthird,
  };

  const formatDate = (dateObj) => {
    if (language === "bn") {
      const monthsBn = [
        "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
        "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
      ];
      const parts = dateObj.readable.split(" ");
      const day = toBengaliNumber(parseInt(parts[0], 10));
      const monthIndex = new Date(Date.parse(`${parts[1]} 1, 2000`)).getMonth();
      const year = toBengaliNumber(parts[2].replace(",", ""));
      return `${day} ${monthsBn[monthIndex]}, ${year}`;
    }
    return dateObj.readable;
  };

  const formatHijri = (hijri) => {
    if (!hijri) return "";
    const day = formatLocaleNumber(hijri.day, language);
    const year = formatLocaleNumber(hijri.year, language);
    return `${day} ${hijri.month?.en || ""} ${year} AH`;
  };

  const formatTime = (time) => {
    const cleanTime = time.split(" ")[0];
    const [h, m] = cleanTime.split(":").map(Number);
    const hour = h % 12 || 12;
    const period = h >= 12 ? "PM" : "AM";
    if (language === "bn") {
      return `${toBengaliNumber(hour)}:${toBengaliNumber(
        m.toString().padStart(2, "0")
      )} ${period}`;
    }
    return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
  };

  return (
    <div
      ref={containerRef}
      className={`${!embedded ? "pt-28 pb-16 px-5 max-w-4xl mx-auto" : ""} ${fontClass} ${textMain}`}
    >
      <div className={`rounded-2xl overflow-hidden ${surface}`}>
        {/* Top Meta Header */}
        <div className={`p-5 sm:p-6 border-b ${borderCol} flex flex-col sm:flex-row sm:items-end justify-between gap-4`}>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-70">
              <FiMapPin className="w-3.5 h-3.5" />
              <span>
                {city}
                {country ? `, ${country}` : ""}
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold font-amiri tracking-tight">
              {formatDate(date)}
            </h3>
            {date.hijri && (
              <p className="inline-flex items-center gap-1.5 text-xs opacity-65 font-medium">
                <FiCalendar className="w-3 h-3" />
                <span>{formatHijri(date.hijri)}</span>
              </p>
            )}
          </div>

          {nextPrayerInfo && (
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-65">
                {language === "bn"
                  ? `পরবর্তী · ${nextPrayerInfo.name}`
                  : `Up Next · ${nextPrayerInfo.name}`}
              </p>
              <p className="text-2xl sm:text-3xl font-bold tabular-nums tracking-tight">
                {nextPrayerInfo.countdown}
              </p>
            </div>
          )}
        </div>

        {/* Clean Architectural Timetable Rows */}
        <div className={`divide-y ${borderCol}`}>
          {Object.entries(prayerTimes).map(([name, time]) => {
            const isNext = nextPrayerInfo?.key === name;
            const isTahajjud = name === "Tahajjud";

            return (
              <div
                key={name}
                className={`prayer-row px-5 sm:px-6 py-4 flex items-center justify-between gap-4 transition-colors ${
                  isNext
                    ? isDark
                      ? "bg-[var(--color-text-dark)]/10"
                      : "bg-[var(--color-text-light)]/8"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    role="img"
                    aria-label={name}
                    className="w-6 h-6 shrink-0 opacity-90 inline-block"
                    style={{
                      WebkitMaskImage: `url(/icons/light/${name}.svg)`,
                      maskImage: `url(/icons/light/${name}.svg)`,
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                      backgroundColor: "currentColor",
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-bold">
                        {PRAYER_NAMES[language][name]}
                      </span>
                      {isNext && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            isDark
                              ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
                              : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]"
                          }`}
                        >
                          {language === "bn" ? "পরবর্তী" : "Next"}
                        </span>
                      )}
                    </div>
                    {isTahajjud && (
                      <p className="text-xs opacity-60">
                        {language === "bn" ? "রাতের শেষ তৃতীয়াংশ" : "Last third of the night"}
                      </p>
                    )}
                  </div>
                </div>

                <span className="text-xl sm:text-2xl font-bold tabular-nums tracking-tight">
                  {formatTime(time)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Times;

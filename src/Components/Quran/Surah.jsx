import { useParams, Link, useLocation } from "react-router-dom";
import useSWR from "swr";
import { useEffect, useState, useRef, useMemo } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import PageTransition from "../../Hooks/PageTransition";
import {
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiArrowLeft,
  FiArrowUp,
  FiCopy,
  FiCheck,
  FiMinus,
  FiPlus,
} from "react-icons/fi";
import Loader from "../../Hooks/Loader";
import ErrorGPT from "../../Hooks/ErrorGPT";
import useLanguage from "../../Hooks/useLanguage";
import useTheme from "../../Hooks/useTheme";
import { usePageTitle } from "../../Hooks/pageName";
import surahsData from "../../Data/surahs.json";
import { formatLocaleNumber } from "../../Hooks/localeUtils";

const fetcher = async (urls) => {
  const responses = await Promise.all(urls.map((url) => fetch(url)));
  responses.forEach((res) => {
    if (!res.ok) throw new Error("Failed to fetch surah");
  });
  return Promise.all(responses.map((res) => res.json()));
};

const FONT_SIZES = [
  { id: "sm", className: "text-2xl sm:text-3xl leading-[2.3]" },
  { id: "md", className: "text-3xl sm:text-4xl leading-[2.35]" },
  { id: "lg", className: "text-4xl sm:text-5xl leading-[2.4]" },
  { id: "xl", className: "text-5xl sm:text-6xl leading-[2.4]" },
];

const Surah = () => {
  const { id } = useParams();
  const location = useLocation();
  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const metaSurah = surahsData.find((s) => s.number.toString() === id);
  usePageTitle(
    metaSurah ? metaSurah.englishName : `Surah ${id}`,
    " | Dhikr Time"
  );

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/14"
    : "border-[var(--color-text-light)]/14";
  const dropdownSurface = isDark
    ? "bg-[var(--color-bg-dark)] border border-[var(--color-text-dark)]/22 text-[var(--color-text-dark)]"
    : "bg-[var(--color-bg-light)] border border-[var(--color-text-light)]/22 text-[var(--color-text-light)]";
  const bgActive = isDark
    ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
    : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const translationEdition = language === "bn" ? 161 : 20;

  const { data, error, isLoading } = useSWR(
    [
      `https://api.quran.com/api/v4/quran/verses/indopak?chapter_number=${id}`,
      `https://api.quran.com/api/v4/quran/translations/${translationEdition}?chapter_number=${id}`,
    ],
    fetcher
  );

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(() =>
    location.state?.jumpToAyah
      ? Math.ceil(location.state.jumpToAyah / itemsPerPage)
      : 1
  );
  const containerRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [jumpTarget, setJumpTarget] = useState(
    () => location.state?.jumpToAyah || null
  );
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [copiedAyah, setCopiedAyah] = useState(null);
  const [fontIdx, setFontIdx] = useState(() => {
    const saved = Number(localStorage.getItem("quranFontIdx"));
    return saved >= 0 && saved < FONT_SIZES.length ? saved : 1;
  });

  useEffect(() => {
    localStorage.setItem("quranFontIdx", String(fontIdx));
  }, [fontIdx]);

  useEffect(() => {
    const handleScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!jumpTarget) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage, jumpTarget]);

  useEffect(() => {
    if (jumpTarget) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`ayah-${jumpTarget}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        setJumpTarget(null);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [currentPage, jumpTarget]);

  useGSAP(
    () => {
      if (!containerRef.current || isLoading) return;
      const ayahsEls = containerRef.current.querySelectorAll(".ayah-row");
      if (!ayahsEls.length) return;
      gsap.fromTo(
        ayahsEls,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [currentPage, isLoading, id] }
  );

  const arabicData = data?.[0];
  const translationData = data?.[1];

  const ayahs = useMemo(() => {
    return arabicData?.verses?.map((v) => ({
      ...v,
      numberInSurah: parseInt(v.verse_key.split(":")[1], 10),
      text: v.text_indopak.replace(/[\uE000-\uF8FF]/g, ""),
    }));
  }, [arabicData]);

  const translationAyahs = useMemo(() => {
    return translationData?.translations?.map((t, idx) => ({
      ...t,
      numberInSurah: idx + 1,
    }));
  }, [translationData]);

  const suggestions = useMemo(() => {
    if (searchTerm.trim().length > 1 && ayahs && translationAyahs) {
      const term = searchTerm.toLowerCase();
      return translationAyahs
        .map((tAyah, index) => ({
          transInfo: tAyah,
          arabicInfo: ayahs[index],
        }))
        .filter(
          (bundle) =>
            (bundle.transInfo.text &&
              bundle.transInfo.text.toLowerCase().includes(term)) ||
            (bundle.arabicInfo?.text && bundle.arabicInfo.text.includes(searchTerm))
        )
        .slice(0, 6);
    }
    return [];
  }, [searchTerm, ayahs, translationAyahs]);

  if (isLoading) return <Loader />;
  if (error) return <ErrorGPT />;
  if (!arabicData || !translationData || !ayahs) return null;

  const surahName =
    language === "en" ? metaSurah?.englishName : metaSurah?.bengaliName;
  const surahArabicName = metaSurah?.name || "";
  const revelationType = metaSurah?.revelationType || "";

  const totalPages = Math.ceil(ayahs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAyahs = ayahs.slice(startIndex, startIndex + itemsPerPage);
  const paginatedTranslationAyahs = translationAyahs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleJumpToAyah = (ayahNumber) => {
    const targetPage = Math.ceil(ayahNumber / itemsPerPage);
    setSearchTerm("");
    setJumpTarget(ayahNumber);
    if (currentPage !== targetPage) {
      setCurrentPage(targetPage);
    }
  };

  const handleCopyAyah = async (ayahNum, arabicText, transHtml) => {
    const plainTrans = transHtml.replace(/<[^>]+>/g, "");
    const payload = `${arabicText}\n\n${plainTrans}\n— ${surahName} (${id}:${ayahNum})`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedAyah(ayahNum);
      setTimeout(() => setCopiedAyah(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const delta = 1;

    const addPage = (pageNum) =>
      pages.push(
        <button
          key={pageNum}
          onClick={() => setCurrentPage(pageNum)}
          className={`w-9 h-9 rounded-lg font-semibold transition-all cursor-pointer text-sm ${
            currentPage === pageNum
              ? bgActive
              : `border ${borderCol} ${textMain} opacity-75 hover:opacity-100`
          }`}
        >
          {formatLocaleNumber(pageNum, language)}
        </button>
      );

    const addEllipsis = (key) =>
      pages.push(
        <span
          key={key}
          className={`w-7 h-9 flex items-center justify-center ${textMain} opacity-50 font-bold`}
        >
          …
        </span>
      );

    addPage(1);
    const leftBound = currentPage - delta;
    const rightBound = currentPage + delta;
    if (leftBound > 2) addEllipsis("left");
    for (
      let i = Math.max(2, leftBound);
      i <= Math.min(totalPages - 1, rightBound);
      i++
    ) {
      addPage(i);
    }
    if (rightBound < totalPages - 1) addEllipsis("right");
    if (totalPages > 1) addPage(totalPages);

    return pages;
  };

  const prevNextClass = (disabled) =>
    `flex items-center justify-center w-9 h-9 rounded-lg transition-all shrink-0 ${
      disabled
        ? `border ${borderCol} opacity-30 cursor-not-allowed`
        : `${bgActive} hover:opacity-90 cursor-pointer`
    }`;

  const surahNum = Number(id);

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-4xl mx-auto px-5 sm:px-8 pt-28 pb-20 ${fontClass} ${textMain}`}
      >
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to="/quran"
            className="inline-flex items-center gap-2 text-sm font-semibold opacity-70 hover:opacity-100 transition-opacity"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>{language === "bn" ? "সব সূরা" : "All Surahs"}</span>
          </Link>

          <div className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 border ${borderCol}`}>
            <span className="text-xs font-semibold opacity-65 px-2">
              {language === "bn" ? "আরবি ফন্ট" : "Text Size"}
            </span>
            <button
              type="button"
              onClick={() => setFontIdx((i) => Math.max(0, i - 1))}
              disabled={fontIdx === 0}
              className="p-1.5 rounded hover:opacity-75 disabled:opacity-30 cursor-pointer"
              aria-label="Decrease Arabic font size"
            >
              <FiMinus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFontIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1))}
              disabled={fontIdx === FONT_SIZES.length - 1}
              className="p-1.5 rounded hover:opacity-75 disabled:opacity-30 cursor-pointer"
              aria-label="Increase Arabic font size"
            >
              <FiPlus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mushaf Header */}
        <div className={`py-8 border-y ${borderCol} text-center mb-8`}>
          <h1 dir="rtl" lang="ar" className="font-arabic text-4xl sm:text-6xl mb-2">
            {surahArabicName}
          </h1>
          <h2 className="text-2xl sm:text-3xl font-bold font-amiri tracking-tight">
            {surahName}
          </h2>
          <p className="text-xs sm:text-sm font-semibold opacity-65 mt-1">
            {revelationType} · {formatLocaleNumber(ayahs.length, language)}{" "}
            {language === "en" ? "Verses" : "আয়াত"}
          </p>

          {id !== "9" && id !== "1" && (
            <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl mt-6 opacity-90">
              بِسۡمِ اللّٰہِ الرَّحۡمٰنِ الرَّحِیۡمِ
            </p>
          )}
        </div>

        {/* In-Surah Search */}
        <div className="w-full relative mb-6 z-20">
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
            <input
              type="text"
              placeholder={
                language === "en"
                  ? "Jump to verse by keyword..."
                  : "এই সূরায় অনুবাদ বা আরবি খুঁজুন..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full h-11 pl-10 pr-4 rounded-xl border ${borderCol} bg-transparent outline-none transition-colors text-sm font-medium ${
                isDark
                  ? "focus:border-[var(--color-text-dark)] placeholder:text-[var(--color-text-dark)]/40"
                  : "focus:border-[var(--color-text-light)] placeholder:text-[var(--color-text-light)]/40"
              }`}
            />
          </div>

          {suggestions.length > 0 && (
            <div
              className={`absolute top-full mt-2 w-full rounded-xl overflow-hidden shadow-2xl z-50 ${dropdownSurface}`}
            >
              {suggestions.map((s, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handleJumpToAyah(s.transInfo.numberInSurah)}
                  className={`w-full text-left px-4 py-3 cursor-pointer transition-colors border-b last:border-b-0 ${borderCol} flex items-center justify-between gap-4 ${
                    isDark
                      ? "hover:bg-[var(--color-text-dark)]/10"
                      : "hover:bg-[var(--color-text-light)]/8"
                  }`}
                >
                  <p
                    className="truncate text-sm opacity-90"
                    dangerouslySetInnerHTML={{ __html: s.transInfo.text }}
                  />
                  <span className="text-xs font-bold opacity-65 shrink-0">
                    {id}:{formatLocaleNumber(s.transInfo.numberInSurah, language)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Editorial Mushaf Reading Flow */}
        <div className={`divide-y ${borderCol}`}>
          {paginatedAyahs.map((ayah, index) => {
            const translationAyah = paginatedTranslationAyahs[index];
            const translationText =
              translationAyah?.text || "Translation unavailable";
            const isCopied = copiedAyah === ayah.numberInSurah;

            return (
              <article
                key={ayah.numberInSurah}
                id={`ayah-${ayah.numberInSurah}`}
                className="ayah-row py-8 sm:py-10 group"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold tabular-nums opacity-60">
                    {id}:{formatLocaleNumber(ayah.numberInSurah, language)}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyAyah(
                        ayah.numberInSurah,
                        ayah.text,
                        translationText
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-50 group-hover:opacity-90 transition-opacity cursor-pointer"
                    aria-label="Copy Ayah"
                  >
                    {isCopied ? (
                      <>
                        <FiCheck className="w-3.5 h-3.5" />
                        <span>{language === "bn" ? "কপি হয়েছে" : "Copied"}</span>
                      </>
                    ) : (
                      <>
                        <FiCopy className="w-3.5 h-3.5" />
                        <span>{language === "bn" ? "কপি" : "Copy"}</span>
                      </>
                    )}
                  </button>
                </div>

                <p
                  dir="rtl"
                  lang="ar"
                  className={`font-arabic ${FONT_SIZES[fontIdx].className} text-right mb-5`}
                >
                  {ayah.text}
                </p>

                <div
                  className={`text-base sm:text-lg leading-relaxed opacity-85 ${
                    language === "bn" ? "font-balooDa" : "font-amiri sm:text-xl"
                  }`}
                  dangerouslySetInnerHTML={{ __html: translationText }}
                />
              </article>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-1.5 mt-10 flex-wrap">
            <button
              onClick={() => currentPage > 1 && setCurrentPage((p) => p - 1)}
              disabled={currentPage === 1}
              className={prevNextClass(currentPage === 1)}
              aria-label="Previous page"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">{renderPageNumbers()}</div>

            <button
              onClick={() =>
                currentPage < totalPages && setCurrentPage((p) => p + 1)
              }
              disabled={currentPage === totalPages}
              className={prevNextClass(currentPage === totalPages)}
              aria-label="Next page"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Prev / Next Surah */}
        <div className={`flex items-center justify-between gap-4 mt-10 pt-8 border-t ${borderCol}`}>
          {surahNum > 1 ? (
            <Link
              to={`/quran/${surahNum - 1}`}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${borderCol} text-sm font-semibold hover:opacity-80 transition-opacity`}
            >
              <FiChevronLeft className="w-4 h-4" />
              <span>{language === "bn" ? "পূর্ববর্তী সূরা" : "Previous Surah"}</span>
            </Link>
          ) : (
            <div />
          )}

          {surahNum < 114 && (
            <Link
              to={`/quran/${surahNum + 1}`}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90 ${bgActive}`}
            >
              <span>{language === "bn" ? "পরবর্তী সূরা" : "Next Surah"}</span>
              <FiChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Scroll to Top */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={`fixed bottom-6 right-6 z-40 p-3 rounded-xl shadow-lg transition-all duration-300 cursor-pointer ${bgActive} ${
            showTopBtn
              ? "opacity-100 translate-y-0 visible"
              : "opacity-0 translate-y-6 invisible"
          }`}
          aria-label="Go to top"
        >
          <FiArrowUp className="w-4 h-4" />
        </button>
      </div>
    </PageTransition>
  );
};

export default Surah;

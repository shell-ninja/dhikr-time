import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import PageTransition from "../../Hooks/PageTransition";
import useLanguage from "../../Hooks/useLanguage";
import useTheme from "../../Hooks/useTheme";
import { usePageTitle } from "../../Hooks/pageName";
import { FiChevronLeft, FiChevronRight, FiSearch, FiLoader, FiX } from "react-icons/fi";
import surahsData from "../../Data/surahs.json";
import { formatLocaleNumber } from "../../Hooks/localeUtils";

const Quran = () => {
  usePageTitle("The Noble Quran", " | Dhikr Time");

  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/18"
    : "border-[var(--color-text-light)]/18";
  const cardSurface = isDark ? "card-interactive-dark" : "card-interactive-light";
  const dropdownSurface = isDark
    ? "bg-[var(--color-bg-dark)] border border-[var(--color-text-dark)]/22 text-[var(--color-text-dark)]"
    : "bg-[var(--color-bg-light)] border border-[var(--color-text-light)]/22 text-[var(--color-text-light)]";
  const bgActive = isDark
    ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
    : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [wordResults, setWordResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchRef = useRef(null);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const itemsPerPage = 12;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setNameSuggestions([]);
      setWordResults([]);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    const lower = q.toLowerCase();
    const nameMatched = surahsData
      .filter(
        (s) =>
          String(s.number) === lower ||
          s.englishName.toLowerCase().includes(lower) ||
          s.bengaliName.includes(q) ||
          s.englishNameTranslation.toLowerCase().includes(lower) ||
          (s.bengaliNameTranslation && s.bengaliNameTranslation.includes(q))
      )
      .slice(0, 4);
    setNameSuggestions(nameMatched);
    setShowDropdown(true);

    if (q.length >= 3) {
      clearTimeout(debounceRef.current);
      setIsSearching(true);
      debounceRef.current = setTimeout(async () => {
        try {
          const langParam = language === "en" ? "en" : "bn";
          const res = await fetch(
            `https://api.quran.com/api/v4/search?q=${encodeURIComponent(
              q
            )}&size=8&language=${langParam}`
          );
          const json = await res.json();

          if (json.search?.results) {
            const mappedResults = json.search.results.map((match) => {
              const [surahNum, ayahNum] = match.verse_key.split(":");
              return {
                surah: { number: parseInt(surahNum, 10) },
                numberInSurah: parseInt(ayahNum, 10),
                text: match.translations?.[0]?.text || match.text,
              };
            });
            setWordResults(mappedResults);
          } else {
            setWordResults([]);
          }
        } catch {
          setWordResults([]);
        } finally {
          setIsSearching(false);
        }
      }, 450);
    } else {
      setWordResults([]);
      setIsSearching(false);
    }
  }, [searchQuery, language]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const cards = containerRef.current.querySelectorAll(".quran-card");
      gsap.fromTo(
        cards,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.03,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [currentPage] }
  );

  const handleSelectSurah = (surahNumber) => {
    setSearchQuery("");
    setShowDropdown(false);
    navigate(`/quran/${surahNumber}`);
  };

  const handleSelectAyah = (surahNumber, ayahNumber) => {
    setSearchQuery("");
    setShowDropdown(false);
    navigate(`/quran/${surahNumber}`, { state: { jumpToAyah: ayahNumber } });
  };

  const totalPages = Math.ceil(surahsData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedSurahs = surahsData.slice(startIndex, startIndex + itemsPerPage);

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

  const hasDropdownContent =
    nameSuggestions.length > 0 || wordResults.length > 0 || isSearching;

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-7xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-20 ${fontClass} ${textMain}`}
      >
        {/* Editorial Header + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-10 border-b border-current/12">
          <div>
            <h1 className="text-3xl sm:text-5xl font-bold font-amiri tracking-tight">
              {language === "bn" ? "আল কুরআন" : "The Noble Quran"}
            </h1>
            <p className="text-sm sm:text-base opacity-75 mt-2 max-w-xl">
              {language === "en"
                ? "Read in crisp Indo-Pak script and search across all 114 Surahs."
                : "স্পষ্ট ইন্দো-পাক হরফে পড়ুন এবং ১১৪টি সূরা জুড়ে অনুসন্ধান করুন।"}
            </p>
          </div>

          <div ref={searchRef} className="w-full md:w-96 relative z-40">
            <div className="relative">
              <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                {isSearching ? (
                  <FiLoader className="w-4 h-4 animate-spin opacity-75" />
                ) : (
                  <FiSearch className="w-4 h-4 opacity-50" />
                )}
              </div>
              <input
                type="text"
                placeholder={
                  language === "en"
                    ? "Search Surah or Ayah keyword..."
                    : "সূরা বা আয়াতের শব্দ খুঁজুন..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => hasDropdownContent && setShowDropdown(true)}
                className={`w-full h-11 pl-10 pr-9 rounded-xl border ${borderCol} bg-transparent outline-none transition-colors text-sm font-medium ${
                  isDark
                    ? "focus:border-[var(--color-text-dark)] placeholder:text-[var(--color-text-dark)]/40"
                    : "focus:border-[var(--color-text-light)] placeholder:text-[var(--color-text-light)]/40"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setShowDropdown(false);
                  }}
                  className="absolute inset-y-0 right-3 flex items-center opacity-60 hover:opacity-100 cursor-pointer"
                  aria-label="Clear search"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>

            {showDropdown && searchQuery.trim().length > 0 && (
              <div
                className={`absolute top-full mt-2 w-full rounded-xl overflow-hidden shadow-2xl z-50 max-h-[60vh] overflow-y-auto text-left ${dropdownSurface}`}
              >
                {nameSuggestions.length > 0 && (
                  <div>
                    <div
                      className={`px-4 py-2 text-[11px] font-bold uppercase tracking-widest opacity-60 border-b ${borderCol}`}
                    >
                      {language === "en" ? "Surahs" : "সূরাসমূহ"}
                    </div>
                    {nameSuggestions.map((s) => (
                      <button
                        type="button"
                        key={`name-${s.number}`}
                        onClick={() => handleSelectSurah(s.number)}
                        className={`w-full px-4 py-3 cursor-pointer transition-colors border-b ${borderCol} flex items-center gap-3 text-left ${
                          isDark
                            ? "hover:bg-[var(--color-text-dark)]/10"
                            : "hover:bg-[var(--color-text-light)]/8"
                        }`}
                      >
                        <span className="text-xs font-bold tabular-nums opacity-60 w-6">
                          {formatLocaleNumber(s.number, language)}
                        </span>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="font-bold text-sm truncate">
                            {language === "en" ? s.englishName : s.bengaliName}
                          </span>
                          <span className="text-xs opacity-60 truncate">
                            {language === "en"
                              ? s.englishNameTranslation
                              : s.bengaliNameTranslation}
                          </span>
                        </div>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-2xl shrink-0"
                        >
                          {s.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {isSearching && wordResults.length === 0 && (
                  <div className="px-4 py-4 flex items-center gap-3 opacity-70 text-sm">
                    <FiLoader className="animate-spin" />
                    <span>
                      {language === "en" ? "Searching..." : "অনুসন্ধান করা হচ্ছে..."}
                    </span>
                  </div>
                )}

                {!isSearching && wordResults.length > 0 && (
                  <div>
                    <div
                      className={`px-4 py-2 text-[11px] font-bold uppercase tracking-widest opacity-60 border-b ${borderCol}`}
                    >
                      {language === "en"
                        ? `Ayahs matching "${searchQuery}"`
                        : `"${searchQuery}" সম্বলিত আয়াত`}
                    </div>
                    {wordResults.map((match, idx) => {
                      const localSurah = surahsData.find(
                        (s) => s.number === match.surah.number
                      );
                      const displayName =
                        language === "en"
                          ? localSurah?.englishName || match.surah.englishName
                          : localSurah?.bengaliName || match.surah.englishName;
                      return (
                        <button
                          type="button"
                          key={`word-${idx}`}
                          onClick={() =>
                            handleSelectAyah(
                              match.surah.number,
                              match.numberInSurah
                            )
                          }
                          className={`w-full text-left px-4 py-3 cursor-pointer transition-colors border-b last:border-b-0 ${borderCol} ${
                            isDark
                              ? "hover:bg-[var(--color-text-dark)]/10"
                              : "hover:bg-[var(--color-text-light)]/8"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold">{displayName}</span>
                            <span className="text-xs opacity-60 font-semibold">
                              {match.surah.number}:{match.numberInSurah}
                            </span>
                          </div>
                          <p
                            className="text-xs sm:text-sm leading-relaxed opacity-80 line-clamp-2"
                            dangerouslySetInnerHTML={{ __html: match.text }}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {!isSearching &&
                  nameSuggestions.length === 0 &&
                  wordResults.length === 0 && (
                    <div className="px-4 py-5 text-center opacity-60 text-sm">
                      {language === "en" ? "No results found." : "কোনো ফলাফল পাওয়া যায়নি।"}
                    </div>
                  )}
              </div>
            )}
          </div>
        </div>

        {/* Surahs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedSurahs.map((surah) => (
            <Link
              key={surah.number}
              to={`/quran/${surah.number}`}
              className={`quran-card rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 ${cardSurface} hover:-translate-y-0.5`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="text-xs font-bold tabular-nums opacity-55 mt-1 w-6 shrink-0">
                  {formatLocaleNumber(String(surah.number).padStart(2, "0"), language)}
                </span>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold truncate">
                    {language === "en" ? surah.englishName : surah.bengaliName}
                  </h2>
                  <p className="text-xs opacity-65 truncate mt-0.5">
                    {language === "en"
                      ? surah.englishNameTranslation
                      : surah.bengaliNameTranslation}
                  </p>
                  <p className="text-[11px] font-semibold opacity-55 mt-2">
                    {surah.revelationType} · {formatLocaleNumber(surah.numberOfAyahs, language)}{" "}
                    {language === "en" ? "Ayahs" : "আয়াত"}
                  </p>
                </div>
              </div>

              <h3
                dir="rtl"
                lang="ar"
                className="font-arabic text-3xl sm:text-4xl leading-normal shrink-0"
              >
                {surah.name}
              </h3>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-1.5 mt-12 flex-wrap">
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
      </div>
    </PageTransition>
  );
};

export default Quran;

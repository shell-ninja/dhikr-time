import { useState, useRef, useMemo } from "react";
import { FiSearch, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import Card from "./Card";
import PageTransition from "../../Hooks/PageTransition";
import { usePageTitle } from "../../Hooks/pageName";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";
import asmaData from "../../Data/asmaUlHusna.json";
import { formatLocaleNumber } from "../../Hooks/localeUtils";

const ITEMS_PER_PAGE = 9;

const AsmaUlHusna = () => {
  usePageTitle("Asma Ul Husna", " | Dhikr Time");

  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/18"
    : "border-[var(--color-text-light)]/18";
  const bgActive = isDark
    ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
    : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  const namesList = useMemo(() => {
    const raw = asmaData?.[language] || asmaData?.en || [];
    const q = query.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (item) =>
        String(item.number) === q ||
        item.name?.includes(query.trim()) ||
        item.transliteration?.toLowerCase().includes(q) ||
        item.translation?.toLowerCase().includes(q) ||
        item.meaning?.toLowerCase().includes(q)
    );
  }, [language, query]);

  const totalPages = Math.max(1, Math.ceil(namesList.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedData = namesList.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  useGSAP(
    () => {
      if (!containerRef.current) return;
      gsap.fromTo(
        ".asma-header",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" }
      );
    },
    { scope: containerRef, dependencies: [language] }
  );

  const goToPage = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderPageNumbers = () => {
    const pages = [];
    const delta = 1;

    const addPage = (pageNum) =>
      pages.push(
        <button
          key={pageNum}
          onClick={() => goToPage(pageNum)}
          className={`w-9 h-9 rounded-lg font-semibold transition-all cursor-pointer text-sm ${
            safePage === pageNum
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
    const leftBound = safePage - delta;
    const rightBound = safePage + delta;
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

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-7xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-20 ${fontClass} ${textMain}`}
      >
        {/* Editorial Header */}
        <div className="asma-header flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-10 border-b border-current/12">
          <div>
            <h1 className="text-3xl sm:text-5xl font-bold font-amiri tracking-tight">
              {language === "en" ? "Asma Ul Husna" : "আসমা উল হুসনা"}
            </h1>
            <p className="text-sm sm:text-base opacity-75 mt-2 max-w-xl">
              {language === "en"
                ? "The 99 Beautiful Names of Allah. Select any card to read its deeper meaning."
                : "আল্লাহ্‌র ৯৯টি সুন্দর নাম। বিস্তারিত অর্থ জানতে যেকোনো নামে ট্যাপ করুন।"}
            </p>
          </div>

          <div className="w-full md:w-80">
            <div className="relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  language === "en" ? "Filter names..." : "নাম বা অর্থ খুঁজুন..."
                }
                className={`w-full h-11 pl-10 pr-9 rounded-xl border ${borderCol} bg-transparent text-sm font-medium outline-none transition-colors ${
                  isDark
                    ? "focus:border-[var(--color-text-dark)] placeholder:text-[var(--color-text-dark)]/40"
                    : "focus:border-[var(--color-text-light)] placeholder:text-[var(--color-text-light)]/40"
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 opacity-60 hover:opacity-100 cursor-pointer"
                  aria-label="Clear search"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-xs opacity-60 mt-2 md:text-right">
              {language === "bn"
                ? `${formatLocaleNumber(namesList.length, language)}টি নাম · পৃষ্ঠা ${formatLocaleNumber(safePage, language)} / ${formatLocaleNumber(totalPages, language)}`
                : `${namesList.length} names · Page ${safePage} of ${totalPages}`}
            </p>
          </div>
        </div>

        {/* Cards */}
        {paginatedData.length > 0 ? (
          <Card cardData={paginatedData} />
        ) : (
          <div className="text-center py-20 opacity-65 text-base">
            {language === "bn" ? "কোনো নাম পাওয়া যায়নি।" : "No matching names found."}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-12 flex-wrap">
            <button
              onClick={() => goToPage(safePage - 1)}
              disabled={safePage === 1}
              className={prevNextClass(safePage === 1)}
              aria-label="Previous page"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">{renderPageNumbers()}</div>

            <button
              onClick={() => goToPage(safePage + 1)}
              disabled={safePage === totalPages}
              className={prevNextClass(safePage === totalPages)}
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

export default AsmaUlHusna;

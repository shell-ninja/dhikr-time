import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import useSWR from "swr";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  FiArrowLeft,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiBookOpen,
  FiCopy,
  FiCheck,
  FiRepeat,
} from "react-icons/fi";
import PageTransition from "../../Hooks/PageTransition";
import { usePageTitle } from "../../Hooks/pageName";
import Loader from "../../Hooks/Loader";
import ErrorGPT from "../../Hooks/ErrorGPT";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";
import { formatLocaleNumber } from "../../Hooks/localeUtils";

const fetcher = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch duas");
  return res.json();
};

const DuaCategoryPage = ({
  endpoint,
  pageTitle,
  fallbackTitleEn,
  fallbackTitleBn,
  bismillahIds = [],
  showInlineTimes = false,
}) => {
  usePageTitle(pageTitle, " | Dhikr Time");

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
  const bgActive = isDark
    ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
    : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const containerRef = useRef(null);
  const [expandedCard, setExpandedCard] = useState(null);
  const [expandedTranslation, setExpandedTranslation] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedId, setCopiedId] = useState(null);
  const itemsPerPage = 6;

  const url = `https://dua-and-dhikr.vercel.app/${language}/${endpoint}`;
  const { data, error, isLoading } = useSWR(url, fetcher);

  useGSAP(
    () => {
      if (!containerRef.current || isLoading) return;
      const rows = containerRef.current.querySelectorAll(".dua-row");
      if (!rows.length) return;
      gsap.fromTo(
        rows,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [currentPage, isLoading, language] }
  );

  if (isLoading) return <Loader />;
  if (error) return <ErrorGPT />;
  if (!data?.duas?.length) {
    return (
      <div className={`min-h-[60vh] flex flex-col items-center justify-center px-6 ${textMain} ${fontClass}`}>
        <p className="text-lg font-semibold mb-4">
          {language === "bn" ? "কোনো দু'আ পাওয়া যায়নি।" : "No duas found."}
        </p>
        <Link to="/dua" className="underline text-sm font-semibold">
          {language === "bn" ? "ফিরে যান" : "Back to Dua"}
        </Link>
      </div>
    );
  }

  const totalPages = Math.ceil(data.duas.length / itemsPerPage);
  const currentDuas = data.duas.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleCard = (id) => {
    setExpandedCard((prev) => {
      const next = prev === id ? null : id;
      if (next !== id) setExpandedTranslation(null);
      return next;
    });
  };

  const toggleTranslation = (id) =>
    setExpandedTranslation((prev) => (prev === id ? null : id));

  const goToPage = (page) => {
    setCurrentPage(page);
    setExpandedCard(null);
    setExpandedTranslation(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopy = async (dua) => {
    const parts = [dua.name, dua.dua, dua.pronunciation, dua.translation].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join("\n\n"));
      setCopiedId(dua.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const delta = 1;
    const addPage = (p) =>
      pages.push(
        <button
          key={p}
          onClick={() => goToPage(p)}
          className={`w-9 h-9 rounded-lg font-semibold transition-all cursor-pointer text-sm ${
            currentPage === p
              ? bgActive
              : `border ${borderCol} ${textMain} opacity-75 hover:opacity-100`
          }`}
        >
          {formatLocaleNumber(p, language)}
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
    const left = currentPage - delta;
    const right = currentPage + delta;
    if (left > 2) addEllipsis("left");
    for (let i = Math.max(2, left); i <= Math.min(totalPages - 1, right); i++) {
      addPage(i);
    }
    if (right < totalPages - 1) addEllipsis("right");
    if (totalPages > 1) addPage(totalPages);
    return pages;
  };

  const prevNextClass = (disabled) =>
    `flex items-center justify-center w-9 h-9 rounded-lg transition-all shrink-0 ${
      disabled
        ? `border ${borderCol} opacity-30 cursor-not-allowed`
        : `${bgActive} hover:opacity-90 cursor-pointer`
    }`;

  const timesSuffix = (times) => {
    if (language === "bn") return "বার";
    return times === "1" || times === 1 ? "time" : "times";
  };

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-4xl mx-auto px-5 sm:px-8 pt-28 pb-20 ${fontClass} ${textMain}`}
      >
        <Link
          to="/dua"
          className="inline-flex items-center gap-2 text-sm font-semibold opacity-70 hover:opacity-100 mb-6 transition-opacity"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>{language === "bn" ? "সব দু'আ বিভাগ" : "Back to Dua"}</span>
        </Link>

        <div className="pb-6 mb-8 border-b border-current/12 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <h1 className="text-3xl sm:text-5xl font-bold font-amiri tracking-tight">
            {data?.name || (language === "bn" ? fallbackTitleBn : fallbackTitleEn)}
          </h1>
          <p className="text-xs sm:text-sm opacity-60 font-medium shrink-0">
            {language === "bn"
              ? `পৃষ্ঠা ${formatLocaleNumber(currentPage, language)} / ${formatLocaleNumber(totalPages, language)}`
              : `Page ${currentPage} of ${totalPages}`}
          </p>
        </div>

        {/* Clean Accordion List */}
        <div className={`rounded-2xl overflow-hidden ${surface} divide-y ${borderCol}`}>
          {currentDuas.map((dua) => {
            const isOpen = expandedCard === dua.id;
            const isTransOpen = expandedTranslation === dua.id;
            const isCopied = copiedId === dua.id;

            return (
              <div key={dua.id} className="dua-row">
                <button
                  type="button"
                  onClick={() => toggleCard(dua.id)}
                  className="w-full px-5 sm:px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-current/[0.03] transition-colors"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="text-xs font-bold tabular-nums opacity-55 w-6 shrink-0">
                      {formatLocaleNumber(String(dua.id).padStart(2, "0"), language)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold leading-snug">
                        {dua.name}
                      </h3>
                      {showInlineTimes && dua.times && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium opacity-65 mt-0.5">
                          <FiRepeat className="w-3 h-3" />
                          {dua.times} {timesSuffix(dua.times)}
                        </span>
                      )}
                    </div>
                  </div>

                  <FiChevronDown
                    className={`w-4 h-4 shrink-0 opacity-60 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className={`px-5 sm:px-7 pb-6 pt-5 border-t ${borderCol} space-y-5`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider opacity-55">
                          {language === "bn" ? "আরবি দু'আ" : "Arabic"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(dua)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-65 hover:opacity-100 cursor-pointer"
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

                      {bismillahIds.includes(dua.id) && (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-2xl sm:text-3xl text-center opacity-85"
                        >
                          بِسۡمِ اللّٰہِ الرَّحۡمٰنِ الرَّحِیۡمِ
                        </p>
                      )}

                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-3xl sm:text-4xl md:text-[2.65rem] leading-[2.3] text-right"
                      >
                        {dua.dua}
                      </p>

                      {dua.note && (
                        <div className={`p-4 rounded-xl border ${borderCol} text-sm leading-relaxed opacity-85`}>
                          <span className="text-[11px] font-bold uppercase tracking-wider opacity-60 block mb-1">
                            {language === "bn" ? "নোট" : "Note"}
                          </span>
                          <div dangerouslySetInnerHTML={{ __html: dua.note }} />
                        </div>
                      )}

                      {dua.pronunciation && (
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider opacity-55 block mb-1">
                            {language === "bn" ? "উচ্চারণ" : "Pronunciation"}
                          </span>
                          <p className="text-base sm:text-lg leading-relaxed opacity-90">
                            {dua.pronunciation}
                          </p>
                        </div>
                      )}

                      {dua.translation && (
                        <div>
                          <button
                            type="button"
                            onClick={() => toggleTranslation(dua.id)}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border ${borderCol} text-xs sm:text-sm font-semibold cursor-pointer hover:opacity-80 transition-opacity`}
                          >
                            <FiBookOpen className="w-3.5 h-3.5" />
                            <span>{language === "bn" ? "অনুবাদ" : "Translation"}</span>
                            <FiChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                isTransOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          <div
                            className={`grid transition-all duration-300 ease-out ${
                              isTransOpen
                                ? "grid-rows-[1fr] opacity-100 mt-3"
                                : "grid-rows-[0fr] opacity-0"
                            }`}
                          >
                            <div className="overflow-hidden">
                              <p className="text-base sm:text-lg leading-relaxed opacity-90">
                                {dua.translation}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {(dua.times || dua.reference) && (
                        <div
                          className={`grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t ${borderCol} text-sm`}
                        >
                          {dua.times && (
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wider opacity-55 block mb-0.5">
                                {language === "bn" ? "তিলাওয়াত" : "Recite"}
                              </span>
                              <p className="font-bold">
                                {dua.times} {timesSuffix(dua.times)}
                              </p>
                            </div>
                          )}
                          {dua.reference && (
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wider opacity-55 block mb-0.5">
                                {language === "bn" ? "রেফারেন্স" : "Reference"}
                              </span>
                              <p className="opacity-75 italic">{dua.reference}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-10 flex-wrap">
            <button
              onClick={() => currentPage > 1 && goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={prevNextClass(currentPage === 1)}
              aria-label="Previous page"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5">{renderPageNumbers()}</div>
            <button
              onClick={() => currentPage < totalPages && goToPage(currentPage + 1)}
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

export default DuaCategoryPage;

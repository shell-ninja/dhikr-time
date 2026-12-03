import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import PageTransition from "../../Hooks/PageTransition";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";
import { usePageTitle } from "../../Hooks/pageName";
import { methodsList } from "../../Data/methods";

const Methods = () => {
  usePageTitle("Calculation Methods", " | Dhikr Time");
  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const cardSurface = isDark ? "card-interactive-dark" : "card-interactive-light";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const [selectedId, setSelectedId] = useState(
    () => Number(localStorage.getItem("prayerMethod")) || 1
  );

  const containerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const cards = containerRef.current.querySelectorAll(".method-card");
      gsap.fromTo(
        cards,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.025,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef }
  );

  const handleSelectMethod = (id) => {
    setSelectedId(id);
    localStorage.setItem("prayerMethod", String(id));
  };

  return (
    <PageTransition>
      <div
        ref={containerRef}
        className={`min-h-screen max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-20 ${fontClass} ${textMain}`}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold opacity-70 hover:opacity-100 mb-6 transition-opacity"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>{language === "bn" ? "সালাতের সময়ে ফিরে যান" : "Back to Prayer Times"}</span>
        </Link>

        <div className="mb-10 max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-bold font-amiri tracking-tight">
            {language === "en" ? "Calculation Methods" : "গণনা পদ্ধতিসমূহ"}
          </h1>
          <p className="text-sm sm:text-base opacity-75 mt-2">
            {language === "en"
              ? "Select the calculation convention used in your region to set it as your default."
              : "আপনার অঞ্চলের জন্য প্রচলিত গণনা পদ্ধতি নির্বাচন করুন।"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {methodsList.map((method) => {
            const isActive = selectedId === method.id;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => handleSelectMethod(method.id)}
                className={`method-card text-left rounded-xl p-5 flex flex-col justify-between gap-4 cursor-pointer ${cardSurface} ${
                  isActive
                    ? isDark
                      ? "!border-[var(--color-text-dark)]"
                      : "!border-[var(--color-text-light)]"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold tabular-nums opacity-60">
                    #{String(method.id).padStart(2, "0")}
                  </span>

                  {isActive && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider">
                      <FiCheck className="w-3.5 h-3.5" />
                      {language === "bn" ? "সক্রিয়" : "Active"}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold leading-snug mb-1">
                    {method.name}
                  </h2>
                  <p className="text-xs opacity-65">{method.region}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
};

export default Methods;

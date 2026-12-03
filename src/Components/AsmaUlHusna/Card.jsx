import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { FiChevronDown } from "react-icons/fi";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";
import { formatLocaleNumber } from "../../Hooks/localeUtils";

const Card = ({ cardData }) => {
  const gridRef = useRef(null);

  useGSAP(
    () => {
      if (!gridRef.current) return;
      const cards = gridRef.current.querySelectorAll(".asma-card");
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { y: 16, opacity: 0 },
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
    { scope: gridRef, dependencies: [cardData] }
  );

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-start"
    >
      {cardData.map((info) => (
        <CardItem key={info.number} info={info} />
      ))}
    </div>
  );
};

const CardItem = ({ info }) => {
  const [isOpen, setIsOpen] = useState(false);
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
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  return (
    <div className={`asma-card rounded-2xl overflow-hidden ${cardSurface} ${textMain} ${fontClass}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full p-5 sm:p-6 text-left cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-start justify-between gap-4">
          <span className="text-xs font-bold tabular-nums opacity-55">
            {formatLocaleNumber(String(info.number).padStart(2, "0"), language)}
          </span>
          <h2
            dir="rtl"
            lang="ar"
            className="font-arabic text-4xl sm:text-[2.65rem] leading-[1.6] text-right"
          >
            {info.name}
          </h2>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base sm:text-lg font-bold truncate">
              {info.transliteration}
            </p>
            <p className="text-sm opacity-75 truncate mt-0.5">
              {info.translation}
            </p>
          </div>

          <FiChevronDown
            className={`w-4 h-4 shrink-0 opacity-60 transition-transform duration-300 mb-1 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      <div
        className={`grid transition-all duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className={`px-5 sm:px-6 pb-5 pt-4 border-t ${borderCol}`}>
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-55 block mb-1">
              {language === "bn" ? "বিস্তারিত অর্থ" : "Meaning"}
            </span>
            <p className="text-sm opacity-85 leading-relaxed">
              {info.meaning}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowDown } from "react-icons/fi";
import Form from "../Form/Form";
import PageTransition from "../../Hooks/PageTransition";
import { usePageTitle } from "../../Hooks/pageName";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
  usePageTitle("Home", " | Dhikr Time");
  const heroRef = useRef(null);
  const bgRef = useRef(null);
  const contentRef = useRef(null);
  const ayahRef = useRef(null);
  const translationRef = useRef(null);
  const chapterRef = useRef(null);
  const scrollCueRef = useRef(null);
  const formSectionRef = useRef(null);

  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useGSAP(
    () => {
      const isMobile = window.innerWidth < 768;

      if (!isMobile && bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.07 },
          { scale: 1, duration: 2.2, ease: "power2.out" }
        );
      }

      const tl = gsap.timeline({ delay: 0.15, defaults: { ease: "power3.out" } });
      tl.fromTo(
        ayahRef.current,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, clearProps: "transform" }
      )
        .fromTo(
          translationRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, clearProps: "transform" },
          "-=0.55"
        )
        .fromTo(
          [chapterRef.current, scrollCueRef.current],
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.1, clearProps: "transform" },
          "-=0.45"
        );

      if (!isMobile && heroRef.current && contentRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        gsap.to(contentRef.current, {
          y: -48,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "15% top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    },
    { scope: heroRef }
  );

  return (
    <PageTransition>
      <div className="overflow-x-hidden">
        {/* ================= EDITORIAL HERO ================= */}
        <section
          ref={heroRef}
          className="relative min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 pt-24 pb-16 overflow-hidden"
        >
          {/* Full-bleed custom background illustration */}
          <div
            ref={bgRef}
            className="absolute inset-0 bg-no-repeat bg-cover bg-center will-change-transform pointer-events-none"
            style={{
              backgroundImage: "url('/images/BG-light.png')",
              opacity: isDark ? 0.24 : 0.65,
              filter: isDark ? "invert(1) hue-rotate(160deg) saturate(0.75)" : "none",
            }}
          />

          {/* Seamless edge fade into page canvas */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isDark
                ? "linear-gradient(180deg, rgba(7,22,21,0.58) 0%, rgba(7,22,21,0.45) 45%, rgba(7,22,21,0.92) 88%, #071615 100%)"
                : "linear-gradient(180deg, rgba(228,246,217,0.48) 0%, rgba(228,246,217,0.38) 45%, rgba(228,246,217,0.9) 88%, #e4f6d9 100%)",
            }}
          />

          {/* Verse Content */}
          <div
            ref={contentRef}
            className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center"
          >
            <p
              ref={ayahRef}
              dir="rtl"
              lang="ar"
              className={`font-arabic text-3xl sm:text-5xl md:text-[3.5rem] leading-[2.2] font-normal ${textMain}`}
            >
              یٰۤاَیُّہَا الَّذِیۡنَ اٰمَنُوا اسۡتَعِیۡنُوۡا بِالصَّبۡرِ وَ الصَّلٰوۃِ ؕ اِنَّ اللّٰہَ مَعَ الصّٰبِرِیۡنَ
            </p>

            <p
              ref={translationRef}
              className={`mt-6 text-xl sm:text-2xl md:text-[1.7rem] max-w-2xl leading-relaxed font-medium ${textMain} ${
                language === "bn" ? "font-balooDa" : "font-amiri"
              }`}
            >
              {language === "en"
                ? "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient."
                : "হে ঈমানদারগণ! তোমরা সাহায্য চাও সবর ও সালাতের মাধ্যমে। নিশ্চয়ই আল্লাহ্‌ সবরকারীদের সাথে আছেন।"}
            </p>

            <p
              ref={chapterRef}
              className={`mt-4 text-sm sm:text-base tracking-wide opacity-75 font-medium ${textMain} ${
                language === "bn" ? "font-balooDa" : "font-sans"
              }`}
            >
              {language === "en" ? "Al-Baqarah 2:153" : "আল-বাকারা ২:১৫৩"}
            </p>
          </div>

          {/* Subtle Bottom Scroll Cue */}
          <button
            ref={scrollCueRef}
            type="button"
            onClick={scrollToForm}
            className={`absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-xs font-semibold uppercase tracking-widest opacity-70 hover:opacity-100 transition-opacity cursor-pointer ${textMain} ${
              language === "bn" ? "font-balooDa" : "font-sans"
            }`}
          >
            <span>{language === "bn" ? "সালাতের সময়" : "Prayer Times"}</span>
            <FiArrowDown className="w-4 h-4 animate-bounce" />
          </button>
        </section>

        {/* ================= SPLIT PRAYER WORKSPACE ================= */}
        <section
          ref={formSectionRef}
          className="relative py-16 sm:py-24 scroll-mt-16"
        >
          <Form />
        </section>
      </div>
    </PageTransition>
  );
};

export default Home;

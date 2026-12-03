import { Link, useLocation } from "react-router-dom";
import { useRef, useState, useEffect, useCallback } from "react";
import { FiMenu, FiX, FiSun, FiMoon } from "react-icons/fi";
import "./Header.css";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import logoDT from "../../assets/dhikr-time.svg";
import useLanguage from "../../Hooks/useLanguage";

const Header = () => {
  const location = useLocation();
  const language = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [isBn, setIsBn] = useState(() => localStorage.getItem("language") === "bn");

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
    window.dispatchEvent(new Event("themeChange"));
  }, [isDark]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleThemeToggle = useCallback(() => setIsDark((prev) => !prev), []);

  const handleLanguageToggle = useCallback(() => {
    setIsBn((prev) => {
      const next = !prev;
      localStorage.setItem("language", next ? "bn" : "en");
      window.dispatchEvent(new Event("languageChange"));
      return next;
    });
  }, []);

  const headerRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        headerRef.current,
        { y: -18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", clearProps: "transform" }
      );
    },
    { scope: headerRef }
  );

  useGSAP(
    () => {
      if (!isOpen || !mobileMenuRef.current) return;
      const items = mobileMenuRef.current.querySelectorAll(".mobile-nav-link");
      gsap.fromTo(
        items,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.05,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: mobileMenuRef, dependencies: [isOpen] }
  );

  const navItems = [
    { to: "/", labelEn: "Prayer Times", labelBn: "সালাতের সময়" },
    { to: "/quran", labelEn: "Quran", labelBn: "কুরআন" },
    { to: "/dua", labelEn: "Dua", labelBn: "দু'আ" },
    { to: "/asma-ul-husna", labelEn: "Asma Ul Husna", labelBn: "আসমা উল হুসনা" },
    { to: "/tasbeeh", labelEn: "Tasbeeh", labelBn: "তাসবিহ" },
  ];

  const isActivePath = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const logoMaskStyle = {
    WebkitMaskImage: `url(${logoDT})`,
    maskImage: `url(${logoDT})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    backgroundColor: "currentColor",
  };

  const navText = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderHairline = isDark
    ? "border-[var(--color-text-dark)]/15"
    : "border-[var(--color-text-light)]/15";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        scrolled
          ? isDark
            ? "bg-[var(--color-bg-dark)]/88 border-b border-[var(--color-text-dark)]/14 backdrop-blur-md"
            : "bg-[var(--color-bg-light)]/88 border-b border-[var(--color-text-light)]/14 backdrop-blur-md"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 sm:h-20 flex items-center justify-between gap-6">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setIsOpen(false)}
          className={`flex items-center gap-2.5 font-amiri font-bold text-xl sm:text-2xl tracking-tight ${navText} shrink-0`}
        >
          <span
            role="img"
            aria-label="Dhikr Time logo"
            className="inline-block h-8 w-8 sm:h-9 sm:w-9 shrink-0"
            style={logoMaskStyle}
          />
          <span>Dhikr Time</span>
        </Link>

        {/* Desktop Nav */}
        <nav className={`hidden lg:flex items-center gap-7 ${fontClass}`}>
          {navItems.map((item) => {
            const active = isActivePath(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-item text-sm font-semibold tracking-wide transition-opacity duration-200 ${navText} ${
                  active ? "is-active opacity-100" : "opacity-75 hover:opacity-100"
                }`}
              >
                {language === "bn" ? item.labelBn : item.labelEn}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Controls */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleLanguageToggle}
            className={`px-3 py-1.5 rounded-lg border ${borderHairline} text-xs font-bold tracking-wider uppercase cursor-pointer transition-colors ${navText} ${
              isDark
                ? "hover:bg-[var(--color-text-dark)]/10"
                : "hover:bg-[var(--color-text-light)]/10"
            }`}
            aria-label={`Switch to ${isBn ? "English" : "Bengali"}`}
          >
            {isBn ? "EN" : "বাং"}
          </button>

          <button
            type="button"
            onClick={handleThemeToggle}
            className={`w-9 h-9 rounded-lg border ${borderHairline} flex items-center justify-center cursor-pointer transition-colors ${navText} ${
              isDark
                ? "hover:bg-[var(--color-text-dark)]/10"
                : "hover:bg-[var(--color-text-light)]/10"
            }`}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={handleLanguageToggle}
            className={`px-2.5 py-1.5 rounded-lg border ${borderHairline} text-xs font-bold ${navText}`}
            aria-label="Toggle language"
          >
            {isBn ? "EN" : "বাং"}
          </button>
          <button
            type="button"
            onClick={handleThemeToggle}
            className={`w-9 h-9 rounded-lg border ${borderHairline} flex items-center justify-center ${navText}`}
            aria-label="Toggle theme"
          >
            {isDark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center ${navText}`}
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          ref={mobileMenuRef}
          className={`lg:hidden border-b ${borderHairline} backdrop-blur-xl ${
            isDark
              ? "bg-[var(--color-bg-dark)]/95"
              : "bg-[var(--color-bg-light)]/95"
          }`}
        >
          <nav className={`max-w-7xl mx-auto px-5 py-5 flex flex-col gap-1 ${fontClass}`}>
            {navItems.map((item) => {
              const active = isActivePath(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className={`mobile-nav-link px-3 py-3 rounded-xl text-base font-semibold transition-colors ${navText} ${
                    active
                      ? isDark
                        ? "bg-[var(--color-text-dark)]/12"
                        : "bg-[var(--color-text-light)]/12"
                      : "opacity-80"
                  }`}
                >
                  {language === "bn" ? item.labelBn : item.labelEn}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;

import { FaFacebook, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";

const Footer = () => {
  const theme = useTheme();
  const language = useLanguage();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/14"
    : "border-[var(--color-text-light)]/14";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  return (
    <footer className={`border-t ${borderCol} mt-auto ${textMain} ${fontClass}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-60">
              {language === "bn" ? "সাদাকাহ জারিয়াহ" : "A Sadaqah E Jariyah"}
            </p>
            <h2 className="font-amiri font-bold text-2xl tracking-tight">
              Dhikr Time
            </h2>
            <p className="text-sm opacity-75">
              {language === "bn" ? "তৈরি করেছেন" : "By"}{" "}
              <a
                href="https://github.com/shell-ninja"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4 hover:opacity-80"
              >
                Shell Ninja
              </a>
            </p>
          </div>

          <div className="flex flex-wrap gap-x-7 gap-y-2 text-sm font-medium opacity-80">
            <Link to="/" className="hover:opacity-100 transition-opacity">
              {language === "bn" ? "সালাতের সময়" : "Prayer Times"}
            </Link>
            <Link to="/quran" className="hover:opacity-100 transition-opacity">
              {language === "bn" ? "কুরআন" : "Quran"}
            </Link>
            <Link to="/dua" className="hover:opacity-100 transition-opacity">
              {language === "bn" ? "দু'আ" : "Dua"}
            </Link>
            <Link to="/asma-ul-husna" className="hover:opacity-100 transition-opacity">
              {language === "bn" ? "আসমা উল হুসনা" : "Asma Ul Husna"}
            </Link>
            <Link to="/tasbeeh" className="hover:opacity-100 transition-opacity">
              {language === "bn" ? "তাসবিহ" : "Tasbeeh"}
            </Link>
            <Link to="/methods" className="hover:opacity-100 transition-opacity">
              {language === "bn" ? "পদ্ধতিসমূহ" : "Methods"}
            </Link>
          </div>

          <div className="flex items-center gap-3 text-lg">
            {[
              { href: "https://github.com/shell-ninja", icon: <FaGithub />, label: "GitHub" },
              { href: "https://www.facebook.com/mahin.bhau", icon: <FaFacebook />, label: "Facebook" },
              { href: "https://www.instagram.com/mahin_bhau/", icon: <FaInstagram />, label: "Instagram" },
              { href: "https://www.linkedin.com/in/shell-ninja/", icon: <FaLinkedin />, label: "LinkedIn" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="p-2 opacity-70 hover:opacity-100 hover:-translate-y-0.5 transition-all"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        <div
          className={`mt-8 pt-6 border-t ${borderCol} flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-65`}
        >
          <p>
            {language === "bn" ? "এপিআই:" : "Data via"}{" "}
            <a
              className="font-semibold hover:underline"
              href="https://aladhan.com/prayer-times-api"
              target="_blank"
              rel="noreferrer"
            >
              Aladhan
            </a>
            {" · "}
            <a
              className="font-semibold hover:underline"
              href="https://quran.com"
              target="_blank"
              rel="noreferrer"
            >
              Quran.com
            </a>
          </p>

          <a
            className="font-semibold flex items-center gap-1.5 hover:underline"
            href="https://github.com/shell-ninja/dhikr-time"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub />
            <span>
              {language === "bn" ? "ওপেন সোর্স প্রজেক্ট" : "Open Source on GitHub"}
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

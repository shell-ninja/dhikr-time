import { FiRefreshCw, FiWifiOff } from "react-icons/fi";
import useTheme from "./useTheme";
import useLanguage from "./useLanguage";

const ErrorGPT = ({ onRetry }) => {
  const theme = useTheme();
  const language = useLanguage();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const surface = isDark ? "surface-dark" : "surface-light";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  return (
    <section className={`min-h-[55vh] flex items-center justify-center px-6 py-16 ${fontClass}`}>
      <div className={`max-w-lg w-full text-center rounded-2xl p-8 sm:p-10 ${surface} ${textMain}`}>
        <div
          className={`w-14 h-14 mx-auto mb-5 rounded-xl flex items-center justify-center ${
            isDark
              ? "bg-[var(--color-text-dark)]/10"
              : "bg-[var(--color-text-light)]/10"
          }`}
        >
          <FiWifiOff className="w-6 h-6" />
        </div>

        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-3xl sm:text-4xl leading-loose mb-4"
        >
          حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ
        </p>

        <h2 className="text-xl sm:text-2xl font-bold mb-2">
          {language === "bn"
            ? "সার্ভার থেকে তথ্য লোড করা যায়নি"
            : "Could not load data from the server"}
        </h2>

        <p className="text-sm opacity-75 mb-6 leading-relaxed">
          {language === "bn"
            ? "অনুগ্রহ করে আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন এবং কিছুক্ষণ পর আবার চেষ্টা করুন।"
            : "Please check your internet connection or try again in a moment."}
        </p>

        <button
          onClick={onRetry || (() => window.location.reload())}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity cursor-pointer hover:opacity-90 ${
            isDark
              ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
              : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]"
          }`}
        >
          <FiRefreshCw className="w-4 h-4" />
          <span>{language === "bn" ? "আবার চেষ্টা করুন" : "Try Again"}</span>
        </button>
      </div>
    </section>
  );
};

export default ErrorGPT;

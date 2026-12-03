import { useEffect, useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";
import useTheme from "./useTheme";

const CustomAlert = ({ message, type = "error", onClose }) => {
  const [isVisible, setIsVisible] = useState(true);
  const theme = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

  const Icon =
    type === "success" ? FiCheckCircle : type === "info" ? FiInfo : FiAlertCircle;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99999] w-[92%] max-w-md animate-slideDown">
      <div
        className={`rounded-2xl px-5 py-4 flex items-center justify-between gap-4 backdrop-blur-xl shadow-2xl border ${
          isDark
            ? "bg-[var(--color-bg-dark)]/95 border-[var(--color-text-dark)]/35 text-[var(--color-text-dark)]"
            : "bg-[var(--color-bg-light)]/95 border-[var(--color-text-light)]/35 text-[var(--color-text-light)]"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon className="w-5 h-5 shrink-0" />
          <p className="font-sans font-semibold text-sm sm:text-base leading-snug">
            {message}
          </p>
        </div>
        <button
          onClick={handleClose}
          className="p-1.5 rounded-lg hover:opacity-70 transition-opacity shrink-0 cursor-pointer"
          aria-label="Close alert"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default CustomAlert;

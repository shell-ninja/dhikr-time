import useTheme from "./useTheme";

const Loader = () => {
  const theme = useTheme();
  const isDark = theme === "dark";
  const ringColor = isDark
    ? "border-[var(--color-text-dark)]"
    : "border-[var(--color-text-light)]";

  return (
    <div className="flex flex-col justify-center items-center min-h-[60vh] gap-4 py-20">
      <div className="relative w-14 h-14 flex items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full border-2 ${ringColor} opacity-20`}
        />
        <div
          className={`absolute inset-0 rounded-full border-2 border-t-transparent ${ringColor} animate-spin`}
        />
        <div
          className={`w-3 h-3 rounded-full animate-pulse ${
            isDark ? "bg-[var(--color-text-dark)]" : "bg-[var(--color-text-light)]"
          }`}
        />
      </div>
    </div>
  );
};

export default Loader;

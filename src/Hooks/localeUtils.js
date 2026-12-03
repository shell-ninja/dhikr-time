const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const toBengaliNumber = (num) => {
  if (num === null || num === undefined) return "";
  return num
    .toString()
    .split("")
    .map((ch) => (BN_DIGITS[parseInt(ch, 10)] !== undefined ? BN_DIGITS[parseInt(ch, 10)] : ch))
    .join("");
};

export const formatLocaleNumber = (num, language) =>
  language === "bn" ? toBengaliNumber(num) : String(num);

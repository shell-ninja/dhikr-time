import { useState, useRef, useEffect } from "react";
import "./Form.css";
import { Link } from "react-router-dom";
import { FiNavigation, FiSearch, FiChevronDown, FiArrowUpRight } from "react-icons/fi";
import Times from "../Times/Times";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Loader from "../../Hooks/Loader";
import { countries } from "../../Hooks/CountriesArray";
import { methodsList } from "../../Data/methods";
import useAlert from "../../Hooks/useAllert";
import useTheme from "../../Hooks/useTheme";
import useLanguage from "../../Hooks/useLanguage";

gsap.registerPlugin(ScrollTrigger);

const schools = ["Hanafi", "Shafie"];
const STORAGE_KEY = "prayerTimesFormData";

const Form = () => {
  const language = useLanguage();
  const theme = useTheme();
  const isDark = theme === "dark";

  const textMain = isDark
    ? "text-[var(--color-text-dark)]"
    : "text-[var(--color-text-light)]";
  const borderCol = isDark
    ? "border-[var(--color-text-dark)]/18"
    : "border-[var(--color-text-light)]/18";
  const surface = isDark ? "surface-dark" : "surface-light";
  const dropdownSurface = isDark
    ? "bg-[var(--color-bg-dark)] border border-[var(--color-text-dark)]/22 text-[var(--color-text-dark)]"
    : "bg-[var(--color-bg-light)] border border-[var(--color-text-light)]/22 text-[var(--color-text-light)]";
  const fontClass = language === "bn" ? "font-balooDa" : "font-sans";

  const [selectedSchool, setSelectedSchool] = useState(
    () => localStorage.getItem("prayerSchool") || schools[0]
  );
  const [selectedMethod, setSelectedMethod] = useState(
    () => Number(localStorage.getItem("prayerMethod")) || methodsList[0].id
  );
  const [methodOpen, setMethodOpen] = useState(false);

  const [city, setCity] = useState(() => localStorage.getItem("prayerCity") || "");
  const [country, setCountry] = useState(
    () => localStorage.getItem("prayerCountry") || ""
  );

  const [countrySuggestions, setCountrySuggestions] = useState([]);
  const [showCountrySuggestions, setShowCountrySuggestions] = useState(false);
  const [selectedCountryIndex, setSelectedCountryIndex] = useState(-1);

  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const { showAlert } = useAlert();

  const shouldScrollMobile = useRef(false);
  const sectionRef = useRef(null);
  const resultsRef = useRef(null);
  const countryBoxRef = useRef(null);
  const countryListRef = useRef(null);
  const methodBoxRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("prayerCity", city);
  }, [city]);
  useEffect(() => {
    localStorage.setItem("prayerCountry", country);
  }, [country]);
  useEffect(() => {
    localStorage.setItem("prayerSchool", selectedSchool);
  }, [selectedSchool]);
  useEffect(() => {
    localStorage.setItem("prayerMethod", String(selectedMethod));
  }, [selectedMethod]);

  useEffect(() => {
    if (country.trim() === "") {
      setCountrySuggestions([]);
      setShowCountrySuggestions(false);
      return;
    }
    const filtered = countries.filter((c) =>
      c.toLowerCase().includes(country.toLowerCase())
    );
    setCountrySuggestions(filtered);
    setSelectedCountryIndex(-1);
  }, [country]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (countryBoxRef.current && !countryBoxRef.current.contains(e.target)) {
        setShowCountrySuggestions(false);
      }
      if (methodBoxRef.current && !methodBoxRef.current.contains(e.target)) {
        setMethodOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (formData && shouldScrollMobile.current && window.innerWidth < 1024) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
      shouldScrollMobile.current = false;
    }
  }, [formData]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      gsap.fromTo(
        sectionRef.current.querySelectorAll(".workspace-reveal"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  const handleCountrySelect = (selected) => {
    setCountry(selected);
    setShowCountrySuggestions(false);
    setCountrySuggestions([]);
  };

  const handleCountryKeyDown = (e) => {
    if (!showCountrySuggestions) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedCountryIndex((prev) =>
        prev < countrySuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedCountryIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Enter" && selectedCountryIndex >= 0) {
      e.preventDefault();
      handleCountrySelect(countrySuggestions[selectedCountryIndex]);
    } else if (e.key === "Escape") {
      setShowCountrySuggestions(false);
    }
  };

  useEffect(() => {
    if (selectedCountryIndex >= 0 && countryListRef.current) {
      countryListRef.current.children[selectedCountryIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedCountryIndex]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showAlert(
        language === "bn"
          ? "আপনার ব্রাউজারে লোকেশন সাপোর্ট নেই।"
          : "Geolocation is not supported by your browser."
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
            { headers: { "User-Agent": "dhikr-time-app" } }
          );
          const data = await res.json();
          const addr = data?.address || {};
          const detectedCity =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.state_district ||
            addr.state ||
            "Current Location";
          const detectedCountry = addr.country || "";

          setCity(detectedCity);
          setCountry(detectedCountry);
          setShowCountrySuggestions(false);

          const schoolNum = selectedSchool === "Hanafi" ? 1 : 0;
          const newFormData = {
            City: detectedCity,
            Country: detectedCountry,
            School: selectedSchool,
            Number: schoolNum,
            Method: selectedMethod,
            Latitude: latitude,
            Longitude: longitude,
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(newFormData));
          shouldScrollMobile.current = true;
          setFormData(newFormData);
        } catch (err) {
          console.error("Reverse geocoding error:", err);
          showAlert(
            language === "bn"
              ? "লোকেশন শনাক্ত করতে সমস্যা হয়েছে।"
              : "Could not resolve your location name. Please enter manually."
          );
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        setIsLocating(false);
        showAlert(
          language === "bn"
            ? "লোকেশন অ্যাক্সেস অনুমতি দেওয়া হয়নি।"
            : "Location access was denied. Please enter city and country manually."
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city.trim() || !country.trim()) {
      showAlert(
        language === "bn"
          ? "অনুগ্রহ করে শহর ও দেশের নাম লিখুন।"
          : "Please enter both city and country."
      );
      return;
    }

    const schoolNum = selectedSchool === "Hanafi" ? 1 : 0;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      `${city}, ${country}`
    )}&format=json&limit=5&addressdetails=1`;

    setIsLoading(true);
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "dhikr-time-app" },
      });
      const data = await res.json();
      if (!data.length) {
        showAlert(
          language === "bn"
            ? "লোকেশনটি পাওয়া যায়নি। দয়া করে শহর ও দেশের নাম সঠিকভাবে লিখুন।"
            : "Location not found. Please check your city and country names."
        );
        setIsLoading(false);
        return;
      }

      const countryLower = country.toLowerCase().trim();
      const matchingResult =
        data.find((result) => {
          const address = result.address || {};
          const resultCountry = (address.country || "").toLowerCase();
          const displayName = (result.display_name || "").toLowerCase();
          return (
            resultCountry === countryLower ||
            resultCountry.includes(countryLower) ||
            displayName.endsWith(countryLower)
          );
        }) || data[0];

      const newFormData = {
        City: city.trim(),
        Country: country.trim(),
        School: selectedSchool,
        Number: schoolNum,
        Method: selectedMethod,
        Latitude: matchingResult.lat,
        Longitude: matchingResult.lon,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newFormData));
      shouldScrollMobile.current = true;
      setFormData(newFormData);
    } catch (err) {
      console.error("Geocoding error:", err);
      showAlert(
        language === "bn"
          ? "একটি ত্রুটি ঘটেছে। আবার চেষ্টা করুন।"
          : "An error occurred. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const activeMethodObj =
    methodsList.find((m) => m.id === selectedMethod) || methodsList[0];

  const inputBaseClass = `w-full h-12 px-4 rounded-xl border ${borderCol} bg-transparent ${textMain} text-sm sm:text-base font-medium outline-none transition-colors duration-200 ${
    isDark
      ? "focus:border-[var(--color-text-dark)] placeholder:text-[var(--color-text-dark)]/40"
      : "focus:border-[var(--color-text-light)] placeholder:text-[var(--color-text-light)]/40"
  } ${language === "bn" ? "input-bn" : "input-en"}`;

  return (
    <div ref={sectionRef} className={`max-w-7xl mx-auto px-5 sm:px-8 ${fontClass} ${textMain}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Location & Settings Form */}
        <div className="lg:col-span-5 workspace-reveal">
          <div className="mb-6">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight font-amiri">
              {language === "en" ? "Prayer Times" : "সালাতের সময়"}
            </h2>
            <p className="text-sm opacity-75 mt-1.5 leading-relaxed">
              {language === "en"
                ? "Accurate daily timings tailored to your city, juristic school, and calculation method."
                : "আপনার শহর, মাজহাব এবং গণনা পদ্ধতি অনুযায়ী প্রতিদিনের সঠিক সালাতের সময়।"}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`relative z-30 rounded-2xl p-5 sm:p-6 ${surface} space-y-4`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-current/10">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-65">
                {language === "bn" ? "অবস্থান" : "Location"}
              </span>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={isLocating}
                className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-80 hover:opacity-100 underline underline-offset-4 cursor-pointer disabled:opacity-50"
              >
                <FiNavigation className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
                <span>
                  {isLocating
                    ? language === "bn"
                      ? "শনাক্ত হচ্ছে..."
                      : "Detecting..."
                    : language === "bn"
                      ? "বর্তমান লোকেশন"
                      : "Detect GPS"}
                </span>
              </button>
            </div>

            {/* City */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold opacity-75">
                {language === "en" ? "City" : "শহর"}
              </label>
              <input
                type="text"
                className={inputBaseClass}
                placeholder={language === "en" ? "e.g. Dhaka, Kolkata, Karachi" : "যেমন: ঢাকা, কলকাতা, করাচি"}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            {/* Country */}
            <div ref={countryBoxRef} className="relative flex flex-col gap-1.5 z-40">
              <label className="text-xs font-semibold opacity-75">
                {language === "en" ? "Country" : "দেশ"}
              </label>
              <input
                type="text"
                className={inputBaseClass}
                placeholder={language === "en" ? "e.g. Bangladesh, India, Pakistan" : "যেমন: বাংলাদেশ, ভারত, পাকিস্তান"}
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setShowCountrySuggestions(true);
                }}
                onKeyDown={handleCountryKeyDown}
                onFocus={() => country && setShowCountrySuggestions(true)}
                required
              />

              {showCountrySuggestions && country.trim() !== "" && (
                <div
                  className={`absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden shadow-xl z-50 ${dropdownSurface}`}
                >
                  {countrySuggestions.length > 0 ? (
                    <ul
                      ref={countryListRef}
                      className="max-h-48 overflow-y-auto dropdown-scroll py-1"
                    >
                      {countrySuggestions.map((c, index) => (
                        <li
                          key={c}
                          onClick={() => handleCountrySelect(c)}
                          className={`px-4 py-2 text-sm font-medium cursor-pointer transition-colors ${
                            index === selectedCountryIndex
                              ? isDark
                                ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
                                : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]"
                              : isDark
                                ? "hover:bg-[var(--color-text-dark)]/10"
                                : "hover:bg-[var(--color-text-light)]/10"
                          }`}
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-3 text-xs text-center opacity-70">
                      {language === "en" ? "No matching country" : "কোন দেশ পাওয়া যায়নি"}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* School */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold opacity-75">
                {language === "en" ? "Juristic School (Asr)" : "মাজহাব (আসর)"}
              </label>
              <div className={`grid grid-cols-2 p-1 rounded-xl border ${borderCol} h-11`}>
                {schools.map((school) => {
                  const active = selectedSchool === school;
                  return (
                    <button
                      key={school}
                      type="button"
                      onClick={() => setSelectedSchool(school)}
                      className={`rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? isDark
                            ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
                            : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]"
                          : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      {school}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Method */}
            <div ref={methodBoxRef} className="relative flex flex-col gap-1.5 z-30">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold opacity-75">
                  {language === "en" ? "Calculation Method" : "গণনা পদ্ধতি"}
                </label>
                <Link
                  to="/methods"
                  className="inline-flex items-center gap-0.5 text-xs font-semibold opacity-70 hover:opacity-100 hover:underline"
                >
                  <span>{language === "en" ? "See all" : "সব দেখুন"}</span>
                  <FiArrowUpRight className="w-3 h-3" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setMethodOpen((prev) => !prev)}
                className={`w-full h-12 px-4 rounded-xl border ${borderCol} bg-transparent flex items-center justify-between gap-2 text-left text-sm font-medium cursor-pointer transition-colors`}
              >
                <span className="truncate">
                  <span className="font-bold mr-1.5">#{activeMethodObj.id}</span>
                  {activeMethodObj.name}
                </span>
                <FiChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    methodOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {methodOpen && (
                <div
                  className={`absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden shadow-xl z-50 ${dropdownSurface}`}
                >
                  <div className="max-h-52 overflow-y-auto dropdown-scroll py-1">
                    {methodsList.map((method) => {
                      const active = method.id === selectedMethod;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => {
                            setSelectedMethod(method.id);
                            setMethodOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            active
                              ? isDark
                                ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)] font-semibold"
                                : "bg-[var(--color-text-light)] text-[var(--color-bg-light)] font-semibold"
                              : isDark
                                ? "hover:bg-[var(--color-text-dark)]/10"
                                : "hover:bg-[var(--color-text-light)]/10"
                          }`}
                        >
                          <span className="truncate">
                            <span className="font-bold mr-1.5">#{method.id}</span>
                            {method.name}
                          </span>
                          <span className="text-[11px] opacity-60 shrink-0 hidden sm:inline">
                            {method.region}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full h-12 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-opacity cursor-pointer hover:opacity-90 disabled:opacity-60 ${
                isDark
                  ? "bg-[var(--color-text-dark)] text-[var(--color-bg-dark)]"
                  : "bg-[var(--color-text-light)] text-[var(--color-bg-light)]"
              }`}
            >
              <FiSearch className="w-4 h-4" />
              <span>{language === "en" ? "Find Prayer Times" : "সালাতের সময় খুঁজুন"}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Timetable Results */}
        <div ref={resultsRef} className="lg:col-span-7 workspace-reveal scroll-mt-24">
          {isLoading ? (
            <Loader />
          ) : formData ? (
            <Times formData={formData} embedded />
          ) : (
            <div className={`rounded-2xl p-8 sm:p-12 ${surface} flex flex-col items-start justify-center min-h-[380px]`}>
              <p className="text-xs font-semibold uppercase tracking-widest opacity-55 mb-3">
                {language === "bn" ? "অপেক্ষমান" : "Awaiting Location"}
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold font-amiri mb-3">
                {language === "bn"
                  ? "আপনার শহরের নাম দিন অথবা জিপিএস ব্যবহার করুন"
                  : "Enter your city or detect your location"}
              </h3>
              <p className="text-sm opacity-75 max-w-md leading-relaxed mb-6">
                {language === "bn"
                  ? "ফজর থেকে ইশা এবং তাহাজ্জুদ পর্যন্ত প্রতিদিনের নামাজের সময়সূচী এবং পরবর্তী ওয়াক্তের কাউন্টডাউন এখানে প্রদর্শিত হবে।"
                  : "Your complete daily schedule from Fajr to Tahajjud, Hijri date, and live countdown to the next prayer will appear here."}
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  { c: "Dhaka", co: "Bangladesh" },
                  { c: "Kolkata", co: "India" },
                  { c: "Lahore", co: "Pakistan" },
                ].map((sample) => (
                  <button
                    key={sample.c}
                    type="button"
                    onClick={() => {
                      setCity(sample.c);
                      setCountry(sample.co);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg border ${borderCol} text-xs font-semibold cursor-pointer transition-colors ${
                      isDark
                        ? "hover:bg-[var(--color-text-dark)]/10"
                        : "hover:bg-[var(--color-text-light)]/10"
                    }`}
                  >
                    {sample.c}, {sample.co}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Form;

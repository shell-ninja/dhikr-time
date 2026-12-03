import { RouterProvider } from "react-router-dom";
import { useState, useEffect } from "react";
import "./App.css";
import { routes } from "./Routes/Routes";
import CustomAlert from "./Hooks/CustomAlert";
import { AlertContext } from "./Hooks/AlertContext";

function App() {
  const [alert, setAlert] = useState(null);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    const handleThemeChange = () => {
      const next = localStorage.getItem("theme") || "light";
      setTheme(next);
      document.documentElement.classList.toggle("dark", next === "dark");
    };
    window.addEventListener("storage", handleThemeChange);
    window.addEventListener("themeChange", handleThemeChange);
    return () => {
      window.removeEventListener("storage", handleThemeChange);
      window.removeEventListener("themeChange", handleThemeChange);
    };
  }, [theme]);

  const showAlert = (message, type = "error") => {
    setAlert({ message, type });
  };

  const hideAlert = () => {
    setAlert(null);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        theme === "dark"
          ? "bg-[var(--color-bg-dark)] text-[var(--color-text-dark)]"
          : "bg-[var(--color-bg-light)] text-[var(--color-text-light)]"
      }`}
    >
      <AlertContext.Provider value={{ alert, showAlert, hideAlert }}>
        {alert && (
          <CustomAlert
            message={alert.message}
            type={alert.type}
            onClose={hideAlert}
          />
        )}

        <div
          className={`transition-all duration-300 ${
            alert ? "blur-sm pointer-events-none select-none" : ""
          }`}
        >
          <RouterProvider router={routes} />
        </div>
      </AlertContext.Provider>
    </div>
  );
}

export default App;

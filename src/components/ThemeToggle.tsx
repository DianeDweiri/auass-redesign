"use client";

import { useLayoutEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const locale = useLocale();
  const [light, setLight] = useState(false);

  // Re-apply the saved theme on load and after every language switch
  useLayoutEffect(() => {
    let saved = "dark";
    try { saved = localStorage.getItem("theme") || "dark"; } catch {}
    document.documentElement.setAttribute("data-theme", saved);
    setLight(saved === "light");
  }, [locale]);

  const toggle = () => {
    const next = light ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch {}
    setLight(!light);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      title={light ? "Dark mode" : "Light mode"}
      className="flex items-center justify-center w-9 h-9 rounded-full border border-white/10 bg-white/5 text-gray-300 hover:text-white hover:bg-blue-500/10 hover:border-blue-500/30 transition-all duration-200"
    >
      {light ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
    </button>
  );
}

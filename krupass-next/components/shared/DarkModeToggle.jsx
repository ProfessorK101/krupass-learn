"use client";

import { useState } from "react";
import { getDarkMode, setDarkMode } from "@/lib/utils/darkMode";

export default function DarkModeToggle() {
  const [isDark, setIsDark] = useState(() => getDarkMode());

  const toggle = () => {
    const newState = !isDark;
    setIsDark(newState);
    setDarkMode(newState);
  };

  return (
    <button
      className="dark-mode-toggle"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );
}

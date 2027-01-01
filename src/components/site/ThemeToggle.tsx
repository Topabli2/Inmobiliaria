"use client";

import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }

  return (
    <button type="button" onClick={toggle} aria-label="Cambiar entre modo día y noche" className="cursor-pointer p-2">
      <Moon className="h-5 w-5 dark:hidden" strokeWidth={1.5} />
      <Sun className="hidden h-5 w-5 dark:block" strokeWidth={1.5} />
    </button>
  );
}

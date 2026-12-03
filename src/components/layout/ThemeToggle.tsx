"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useOptionalLocale } from "@/components/providers/LocaleContext";
import {
  COLOR_SCHEME_EVENT,
  COLOR_SCHEME_STORAGE_KEY,
  getStoredColorScheme,
  syncColorSchemeMeta,
  toggleColorScheme,
} from "@/lib/theme";

export function ThemeToggle() {
  const localeCtx = useOptionalLocale();
  const theme = localeCtx?.messages.theme ?? {
    toggleTitle: "Toggle light/dark theme",
    switchToDark: "Switch to dark theme",
    switchToLight: "Switch to light theme",
  };
  useEffect(() => {
    syncColorSchemeMeta(getStoredColorScheme());

    const handleStorage = (e: StorageEvent) => {
      if (e.key === COLOR_SCHEME_STORAGE_KEY || e.key === null) {
        syncColorSchemeMeta(getStoredColorScheme());
        window.dispatchEvent(new Event(COLOR_SCHEME_EVENT));
      }
    };

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = () => {
      // Only notify listeners; never erase an explicit stored override
      window.dispatchEvent(new Event(COLOR_SCHEME_EVENT));
    };

    window.addEventListener("storage", handleStorage);
    mql.addEventListener("change", handleSystemChange);
    return () => {
      window.removeEventListener("storage", handleStorage);
      mql.removeEventListener("change", handleSystemChange);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => toggleColorScheme()}
      title={theme.toggleTitle}
      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
    >
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
      <span className="sr-only dark:hidden">{theme.switchToDark}</span>
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
      <span className="sr-only hidden dark:inline">{theme.switchToLight}</span>
    </button>
  );
}

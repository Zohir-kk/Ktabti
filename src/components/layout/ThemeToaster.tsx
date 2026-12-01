"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import {
  COLOR_SCHEME_EVENT,
  getEffectiveColorScheme,
  type ColorSchemePreference,
} from "@/lib/theme";

export function ThemeToaster() {
  const [theme, setTheme] = useState<ColorSchemePreference>("light");

  useEffect(() => {
    const sync = () => setTheme(getEffectiveColorScheme());
    sync();

    window.addEventListener(COLOR_SCHEME_EVENT, sync);
    return () => window.removeEventListener(COLOR_SCHEME_EVENT, sync);
  }, []);

  return <Toaster position="bottom-right" theme={theme} richColors closeButton />;
}

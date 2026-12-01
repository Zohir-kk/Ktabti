export type ColorSchemePreference = "light" | "dark";
export const COLOR_SCHEME_STORAGE_KEY = "color-scheme";
export const COLOR_SCHEME_EVENT = "qalamai-color-scheme-change";

export function getSystemColorScheme(): ColorSchemePreference {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function getStoredColorScheme(): ColorSchemePreference | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

export function getEffectiveColorScheme(): ColorSchemePreference {
  return getStoredColorScheme() ?? getSystemColorScheme();
}

export function syncColorSchemeMeta(stored: ColorSchemePreference | null): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = stored ?? "light dark";
  }
}

/**
 * Two-state toggle: switches the currently rendered theme to its opposite.
 * Persists only when overriding the OS preference; removes storage when
 * returning to match the system default so OS auto-switching resumes.
 */
export function toggleColorScheme(): ColorSchemePreference {
  const system = getSystemColorScheme();
  const current = getEffectiveColorScheme();
  const target: ColorSchemePreference = current === "dark" ? "light" : "dark";

  const nextStored: ColorSchemePreference | null =
    target === system ? null : target;

  try {
    if (nextStored) {
      window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, nextStored);
    } else {
      window.localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    }
  } catch {
    // Still apply to the current document even if storage is blocked
  }

  syncColorSchemeMeta(nextStored);
  window.dispatchEvent(new Event(COLOR_SCHEME_EVENT));
  return target;
}

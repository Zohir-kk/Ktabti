"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import type { Locale, Messages } from "@/i18n/types";
import type { StudyBranch, StudyYear } from "@/schemas/evaluation";

interface LocaleContextValue {
  locale: Locale;
  messages: Messages;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    return () => {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
    };
  }, [locale]);

  return (
    <LocaleContext.Provider value={{ locale, messages }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useOptionalLocale(): LocaleContextValue | null {
  return useContext(LocaleContext);
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider.");
  }
  return ctx;
}

export function formatMessage(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in vars ? String(vars[key]) : match
  );
}

export function getLocalizedBranchLabel(
  messages: Messages,
  branch: StudyBranch,
  year: StudyYear
): string {
  const cfg = messages.branches[branch];
  if (year === "1AS" && cfg.firstYearLabel) {
    return cfg.firstYearLabel;
  }
  return cfg.label;
}

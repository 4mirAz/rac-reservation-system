"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { Locale, Dictionary } from "@/lib/i18n";
import ms from "@/lib/i18n/ms.json";
import en from "@/lib/i18n/en.json";

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, fallback?: string) => string;
  dict: Dictionary;
}

const dictionaries: Record<Locale, Dictionary> = { ms, en };

const I18nContext = createContext<I18nContextType>({
  locale: "ms",
  setLocale: () => {},
  t: (key: string, fallback?: string) => fallback || key,
  dict: ms,
});

export function I18nProvider({
  children,
  initialLocale = "ms",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    // Baca daripada cookie atau localStorage jika ada
    const saved = localStorage.getItem("rac_lang") as Locale | null;
    if (saved && (saved === "ms" || saved === "en")) {
      setLocaleState(saved);
      document.cookie = `lang=${saved}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("rac_lang", newLocale);
    document.cookie = `lang=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const t = (key: string, fallback?: string): string => {
    const dict = dictionaries[locale] || ms;
    const parts = key.split(".");
    let current: any = dict;

    for (const part of parts) {
      if (current && typeof current === "object" && part in current) {
        current = current[part];
      } else {
        return fallback || key;
      }
    }

    return typeof current === "string" ? current : fallback || key;
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t,
        dict: dictionaries[locale] || ms,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

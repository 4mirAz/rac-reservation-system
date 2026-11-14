import ms from "./ms.json";
import en from "./en.json";

export type Locale = "ms" | "en";
export type Dictionary = typeof ms;

const dictionaries: Record<Locale, Dictionary> = {
  ms,
  en,
};

/**
 * Dapatkan fail kamus mengikut bahasa yang dipilih (default: 'ms')
 */
export function getDictionary(locale: Locale = "ms"): Dictionary {
  return dictionaries[locale] || dictionaries.ms;
}

/**
 * Helper untuk mengambil nilai bertingkat (nested) dari kamus
 * Contoh: t('auth.loginTitle')
 */
export function translate(dict: Dictionary, key: string, fallback?: string): string {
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
}

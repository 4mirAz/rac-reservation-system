import type { Locale } from "@/lib/i18n";

/**
 * Menterjemah nama sumber daripada pangkalan data supaya selari dengan mod bahasa BM / EN.
 */
export function localizeResourceName(name: string | null | undefined, locale: Locale): string {
  if (!name) return "";
  if (locale === "ms") return name;

  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();

  if (lower === "kamera") return "Camera";
  if (lower.includes("lampu") || lower.includes("lighting")) return "Lighting Kit";
  if (lower === "bilik mesyuarat 10 / dewan") return "Meeting Room 10 / Hall";

  const roomMatch = trimmed.match(/^Bilik Mesyuarat\s+(\d+)(.*)$/i);
  if (roomMatch) {
    return `Meeting Room ${roomMatch[1]}${roomMatch[2]}`;
  }

  return trimmed;
}

export function localizeResourceLocation(location: string | null | undefined, locale: Locale): string {
  if (!location) return "";
  if (locale === "ms") return location;

  return location
    .replace(/Kaunter IT Aras\s+(\d+)/gi, "IT Counter Level $1")
    .replace(/Bilik IT Media Aras\s+(\d+)/gi, "IT Media Room Level $1")
    .replace(/Aras\s+(\d+)/gi, "Level $1")
    .replace(/Sayap Barat/gi, "West Wing")
    .replace(/Sayap Timur/gi, "East Wing");
}

export function localizeResourceFacilities(facilities: string | null | undefined, locale: Locale): string {
  if (!facilities) return "";
  if (locale === "ms") return facilities;

  return facilities.replace(/dengan stand/gi, "with stands");
}

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Locale } from "@/lib/i18n/config";

export function cmsDataRoot() {
  if (process.env.CMS_DATA_ROOT) return path.resolve(process.env.CMS_DATA_ROOT);
  if (process.platform === "win32") return path.resolve(process.cwd(), "..", "ofoghzamin-data");
  return "/var/lib/ofoghzamin";
}

function localePart(locale: Locale) {
  return ["fa", "en", "ar"].includes(locale) ? locale : "fa";
}

export function readCmsRecords(kind: "products" | "mags" | "pages" | "categories", locale: Locale) {
  const dir = path.join(cmsDataRoot(), "content", localePart(locale), kind);
  if (!existsSync(dir)) return null;
  let names: string[];
  try {
    names = readdirSync(dir).filter((name) => name.endsWith(".json"));
  } catch {
    return null;
  }
  if (!names.length) return null;
  return names.map((name) => {
    try {
      return JSON.parse(readFileSync(path.join(dir, name), "utf8")) as Record<string, any>;
    } catch {
      return null;
    }
  }).filter((record): record is Record<string, any> => record !== null && record.status !== "deleted");
}

export function localized(record: Record<string, any>, field: string, locale: Locale, fallbackLocale: Locale = "en") {
  const translations = record?.translations || {};
  const localeValue = translations[locale]?.[field];
  if (typeof localeValue === "string") return localeValue;
  const directLocaleValue = record[field]?.[locale];
  if (typeof directLocaleValue === "string") return directLocaleValue;
  const direct = record[field];
  if (typeof direct === "string") return direct;
  if (typeof translations[fallbackLocale]?.[field] === "string") return translations[fallbackLocale][field];
  if (typeof record[field]?.[fallbackLocale] === "string") return record[field][fallbackLocale];
  return "";
}

export function localizedText(record: Record<string, any>, field: string, locales: Locale[] = ["fa", "en", "ar"]) {
  const value: Partial<Record<Locale, string>> = {};
  for (const locale of locales) value[locale] = localized(record, field, locale);
  return value as Record<Locale, string>;
}

export function readCmsSettings(locale: Locale): Record<string, any> | null {
  const file = path.join(cmsDataRoot(), "content", localePart(locale), "settings", "site.json");
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

export function readCmsPage(locale: Locale, slug: string) {
  const records = readCmsRecords("pages", locale);
  return records?.find((record) => (record.slug || record.id) === slug) || null;
}

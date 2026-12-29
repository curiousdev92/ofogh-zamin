// Public API for the catalogue. Import from "@/lib/products".
// Pure, synchronous lookups over the static data in ./data — safe in Server
// Components and in generateStaticParams / generateMetadata.

import type { Locale } from "@/lib/i18n/config";
import { defaultLocale } from "@/lib/i18n/config";
import { categories as staticCategories, products as staticProducts } from "./data";
import { localized, localizedText, readCmsRecords } from "@/lib/cms/public";
import type { Category, LocalizedText, Product } from "./types";

export type { Category, LocalizedText, Product, Spec } from "./types";

const locales: Locale[] = ["fa", "en", "ar"];

function cmsCategories(): Category[] | null {
  const byId = new Map<string, Record<string, any>>();
  for (const locale of locales) {
    for (const record of readCmsRecords("categories", locale) || []) byId.set(record.id || record.slug, record);
  }
  if (!byId.size) return null;
  return [...byId.values()].map((record) => {
    const slug = record.slug || record.id;
    const localeRecords = Object.fromEntries(locales.map((locale) => [
      locale,
      (readCmsRecords("categories", locale) || []).find((item) => (item.id || item.slug) === slug),
    ]));
    const text = (field: string) => Object.fromEntries(locales.map((locale) => [
      locale,
      localeRecords[locale] ? localized(localeRecords[locale], field, locale) : localized(record, field, locale),
    ])) as LocalizedText;
    return {
      slug,
      name: text("name"),
      tagline: text("tagline"),
      description: text("description"),
      featured: Boolean(record.featured),
      image: record.image || "/images/placeholder.svg",
    };
  });
}

function cmsProducts(): Product[] | null {
  const byId = new Map<string, Record<string, any>>();
  for (const locale of locales) {
    for (const record of readCmsRecords("products", locale) || []) byId.set(record.id || record.slug, record);
  }
  if (!byId.size) return null;
  return [...byId.values()].filter((record) => record.status !== "draft" && record.published !== false).map((record) => {
    const slug = record.slug || record.id;
    const localeRecords = Object.fromEntries(locales.map((locale) => [
      locale,
      (readCmsRecords("products", locale) || []).find((item) => (item.id || item.slug) === slug),
    ]));
    const text = (field: string, fallbackField?: string) => Object.fromEntries(locales.map((locale) => [
      locale,
      (localeRecords[locale]
        ? localized(localeRecords[locale], field, locale) || (fallbackField ? localized(localeRecords[locale], fallbackField, locale) : "")
        : localized(record, field, locale))
        || localized(record, fallbackField || field, locale),
    ])) as LocalizedText;
    const specs = Array.isArray(record.specs) ? record.specs.map((spec: any) => ({
      label: Object.fromEntries(locales.map((locale) => [
        locale,
        spec.label?.[locale] || spec.translations?.[locale]?.label || spec.label?.translations?.[locale] || "",
      ])) as LocalizedText,
      value: String(spec.value || ""),
    })) : [];
    return {
      slug,
      categorySlug: record.categorySlug || record.category || "",
      image: record.image,
      images: Array.isArray(record.images) ? record.images : [],
      name: text("name", "title"),
      summary: text("summary"),
      material: text("material"),
      specs,
      featured: Boolean(record.featured),
      draft: false,
    };
  });
}

const categories = cmsCategories() || staticCategories;
const products = cmsProducts() || staticProducts;

/** Resolve a localized string for `locale`, falling back to the default locale. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale] || text[defaultLocale];
}

// ── Categories ──────────────────────────────────────────────────────────────

export function getCategories(): Category[] {
  return categories;
}

export function getFeaturedCategories(): Category[] {
  return categories.filter((c) => c.featured);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

// ── Products ──────────────────────────────────────────────────────────────

export function getProducts(): Product[] {
  return products;
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.categorySlug === categorySlug);
}

export function getProductBySlug(categorySlug: string, slug: string): Product | undefined {
  return products.find((p) => p.categorySlug === categorySlug && p.slug === slug);
}

/** Count of products in a category — used for card meta. */
export function countProductsInCategory(categorySlug: string): number {
  return products.reduce((n, p) => (p.categorySlug === categorySlug ? n + 1 : n), 0);
}

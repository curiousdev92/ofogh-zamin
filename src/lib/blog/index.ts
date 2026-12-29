// Public API for the blog. Import from "@/lib/blog".
// Pure, synchronous lookups over the static data in ./data — safe in Server
// Components and in generateStaticParams / generateMetadata.

import { defaultLocale, type Locale, localeConfig } from "@/lib/i18n/config";
import { posts as staticPosts } from "./data";
import { localized, readCmsRecords } from "@/lib/cms/public";
import type { LocalizedText, Post } from "./types";

export type { LocalizedText, Post } from "./types";

const locales: Locale[] = ["fa", "en", "ar"];

function cmsPosts(): Post[] | null {
  const byId = new Map<string, Record<string, any>>();
  for (const locale of locales) {
    for (const record of readCmsRecords("mags", locale) || []) byId.set(record.id || record.slug, record);
  }
  if (!byId.size) return null;
  return [...byId.values()].filter((record) => record.status !== "draft" && record.published !== false).map((record) => {
    const slug = record.slug || record.id;
    const localeRecords = Object.fromEntries(locales.map((locale) => [
      locale,
      (readCmsRecords("mags", locale) || []).find((item) => (item.id || item.slug) === slug),
    ]));
    const text = (field: string) => Object.fromEntries(locales.map((locale) => [
      locale,
      localeRecords[locale] ? localized(localeRecords[locale], field, locale) : localized(record, field, locale),
    ])) as LocalizedText;
    const bodyValues = Object.fromEntries(locales.map((locale) => {
      const source = localeRecords[locale] || record;
      const bodyValue = source?.body ?? source?.content;
      if (typeof bodyValue === "string") return [locale, [bodyValue]];
      if (Array.isArray(bodyValue)) return [locale, bodyValue.map((block: any) => {
        if (typeof block === "string") return block;
        return block[locale] || block.text?.[locale] || block.text || "";
      })];
      return [locale, []];
    })) as Record<Locale, string[]>;
    const bodyLength = Math.max(...locales.map((locale) => bodyValues[locale].length), 0);
    const body = Array.from({ length: bodyLength }, (_, index) => Object.fromEntries(
      locales.map((locale) => [locale, bodyValues[locale][index] || ""]),
    ) as LocalizedText);
    return {
      slug,
      title: text("title"),
      excerpt: text("excerpt"),
      date: record.date || record.publishedAt || record.publicationDate || new Date().toISOString().slice(0, 10),
      body,
    };
  });
}

const posts = cmsPosts() || staticPosts;

/** Resolve a localized string for `locale`, falling back to the default locale. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale] || text[defaultLocale];
}

/** All posts, newest first. */
export function getPosts(): Post[] {
  return [...posts].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

/**
 * Format an ISO date for display. Uses the locale's language and digits but a
 * fixed Gregorian calendar, so dates stay predictable across en / fa / ar.
 */
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(localeConfig[locale].intlLocale, {
    dateStyle: "long",
    calendar: "gregory",
  }).format(new Date(iso));
}

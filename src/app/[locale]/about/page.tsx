import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buttonVariants, Container, Section } from "@/components/ui";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeHref } from "@/lib/i18n/href";
import type { AboutMessages } from "@/lib/i18n/messages";
import { breadcrumbJsonLd, buildLocalizedMetadata } from "@/lib/i18n/seo";
import { readCmsSettings } from "@/lib/cms/public";

type Props = { params: Promise<{ locale: string }> };

async function loadCopy(l: Locale) {
  return (await getDictionary(l, "about")) as unknown as AboutMessages;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = await loadCopy(l);
  return buildLocalizedMetadata({
    locale: l,
    pathname: "/about",
    title: t.meta.title,
    description: t.meta.description,
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const l = locale as Locale;
  const t = await loadCopy(l);
  const settings = readCmsSettings(l);
  const override = settings?.pages?.about;
  const localized = (value: any, fallback: string) => {
    if (!value) return fallback;
    if (typeof value === "string") return value;
    return value[l] || value.en || fallback;
  };
  const heroEyebrow = localized(override?.hero?.eyebrow, t.hero.eyebrow);
  const heroTitle = localized(override?.hero?.title, t.hero.title);
  const heroSubtitle = localized(override?.hero?.subtitle, t.hero.subtitle);
  const storyTitle = localized(override?.story?.title, t.story.title);
  const storyBody = Array.isArray(override?.story?.body)
    ? override.story.body.map((paragraph: any) => localized(paragraph, "")).filter(Boolean)
    : t.story.body;
  const valuesTitle = localized(override?.values?.title, t.values.title);
  const valuesItems = Array.isArray(override?.values?.items)
    ? override.values.items.map((item: any, index: number) => ({
        title: localized(item.title, t.values.items[index]?.title || ""),
        body: localized(item.body, t.values.items[index]?.body || ""),
      }))
    : t.values.items;
  const cta = {
    title: localized(override?.cta?.title, t.cta.title),
    subtitle: localized(override?.cta?.subtitle, t.cta.subtitle),
    primary: localized(override?.cta?.primary, t.cta.primary),
    secondary: localized(override?.cta?.secondary, t.cta.secondary),
  };

  const breadcrumb = breadcrumbJsonLd(l, [
    { name: t.breadcrumb.home, pathname: "/" },
    { name: t.breadcrumb.about, pathname: "/about" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumb} />

      {/* Hero */}
      <Section spacing="lg" className="border-b border-border">
        <Container>
          <Breadcrumbs
            locale={l}
            items={[{ label: t.breadcrumb.home, pathname: "/" }, { label: t.breadcrumb.about }]}
          />
          <div className="mt-6 max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-700">
              {heroEyebrow}
            </span>
            <h1 className="mt-2 text-4xl  uppercase tracking-tight sm:text-5xl">{heroTitle}</h1>
            <p className="mt-6 text-lg leading-relaxed text-steel-600">{heroSubtitle}</p>
          </div>
        </Container>
      </Section>

      {/* Story */}
      <Section spacing="lg">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-2xl  uppercase tracking-tight sm:text-3xl">{storyTitle}</h2>
            <div className="mt-6 space-y-6 text-base leading-relaxed text-steel-700">
              {storyBody.map((para: string, i: number) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* Values */}
      <Section spacing="lg" className="bg-surface-muted">
        <Container>
          <h2 className="text-2xl  uppercase tracking-tight sm:text-3xl">{valuesTitle}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valuesItems.map((item: { title: string; body: string }, i: number) => (
              <div key={i} className="border border-border bg-surface p-6">
                <div className="mb-4 h-8 w-8 border border-border-strong bg-navy-900 text-center text-lg font-bold leading-8 text-gold-400">
                  {i + 1}
                </div>
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-steel-600">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* CTA band */}
      <Section spacing="lg" className="bg-navy-900">
        <Container>
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl  uppercase tracking-tight text-white sm:text-3xl">
                {cta.title}
              </h2>
              <p className="mt-3 text-steel-300">{cta.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                href={localeHref(l, "/products")}
                className={buttonVariants({
                  variant: "accent",
                  size: "lg",
                  className: "whitespace-nowrap",
                })}
              >
                {cta.primary}
              </Link>
              <Link
                href={localeHref(l, "/contact")}
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "whitespace-nowrap border-white text-white hover:bg-white hover:text-navy-900",
                })}
              >
                {cta.secondary}
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

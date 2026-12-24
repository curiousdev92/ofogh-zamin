import heroImageDesktop from "@/../public/images/hero-desktop.png";
import HeroImageMobile from "@/../public/images/hero-mobile.png";
import { buttonVariants, Container } from "@/components/ui";
import type { Locale } from "@/lib/i18n/config";
import { localeHref } from "@/lib/i18n/href";
import type { HomeMessages } from "@/lib/i18n/messages";
import Image from "next/image";
import Link from "next/link";

type Props = {
  locale: Locale;
  copy: HomeMessages["hero"];
};

export function HeroSection({ locale, copy }: Props) {
  return (
    <section aria-label="Hero" className="relative h-[90svh] overflow-hidden md:h-[82svh]">
      {/* ── Background photo ─────────────────────────────── */}
      <Image
        src={heroImageDesktop}
        alt="Ofogh Zamin factory exterior"
        priority
        placeholder="blur"
        className="hidden md:block min-h-full min-w-full object-center object-cover"
      />
      <Image
        src={HeroImageMobile}
        alt="Ofogh Zamin factory exterior"
        priority
        placeholder="blur"
        className="md:hidden min-h-full min-w-full object-center object-cover"
      />

      {/* ── Content ──────────────────────────────────────── */}
      <Container className="absolute top-0 right-0 z-10 bg-linear-to-t md:bg-linear-to-l from-navy-900 via-navy-900/70 py-8 bottom-0 flex items-end">
        <div className="max-w-2xl p-4 ps-11 max-sm:p-0 mb-20">
          {/* Headline */}
          <h1 className="mt-6 text-3xl uppercase tracking-tight text-white sm:text-5xl lg:text-6xl">
            {copy.title}
          </h1>

          {/* Subtitle */}
          <p className="mt-5 max-w-xl text-base leading-relaxed text-steel-200 sm:text-lg">
            {copy.subtitle}
          </p>

          {/* CTAs */}
          <div className="sm:mt-10 mt-2 flex md:flex-wrap gap-4">
            <Link
              href={localeHref(locale, "/products")}
              className={buttonVariants({
                variant: "accent",
                size: "lg",
                className: "border border-navy-900 shadow-lg flex-1 max-sm:px-4",
              })}
            >
              {copy.primaryCta}
            </Link>
            <Link
              href={localeHref(locale, "/contact")}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "border-white/70 text-white hover:bg-white hover:text-navy-900! flex-1 max-sm:px-4",
              })}
            >
              {copy.secondaryCta}
            </Link>
          </div>
        </div>
      </Container>

      {/*  */}
    </section>
  );
}

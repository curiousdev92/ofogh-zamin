import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/ContactForm";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, Section } from "@/components/ui";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import type { ContactMessages } from "@/lib/i18n/messages";
import { breadcrumbJsonLd, buildLocalizedMetadata } from "@/lib/i18n/seo";
import { SITE } from "@/lib/site";
import { localizeDigits } from "@/lib/utils/digits";
import { readCmsSettings } from "@/lib/cms/public";

type Props = { params: Promise<{ locale: string }> };

async function loadCopy(l: Locale) {
  return (await getDictionary(l, "contact")) as unknown as ContactMessages;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = await loadCopy(l);
  return buildLocalizedMetadata({
    locale: l,
    pathname: "/contact",
    title: t.meta.title,
    description: t.meta.description,
  });
}

/** A single contact detail row: quiet label + LTR-locked value. */
function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-foreground">{children}</dd>
    </div>
  );
}

/** A tel: link whose visible number is localised, but whose href stays E.164. */
function PhoneLink({ tel, display, locale }: { tel: string; display: string; locale: Locale }) {
  return (
    <a href={`tel:${tel}`} dir="ltr" className="inline-block hover:text-gold-700">
      {localizeDigits(display, locale)}
    </a>
  );
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const l = locale as Locale;
  const t = await loadCopy(l);

  const { landline, mobile, whatsapp } = SITE.phones;
  const settings = readCmsSettings(l);
  const override = settings?.pages?.contact;
  const localized = (value: any, fallback: string) => {
    if (!value) return fallback;
    if (typeof value === "string") return value;
    return value[l] || value.en || fallback;
  };
  const heroEyebrow = localized(override?.hero?.eyebrow, t.hero.eyebrow);
  const heroTitle = localized(override?.hero?.title, t.hero.title);
  const heroSubtitle = localized(override?.hero?.subtitle, t.hero.subtitle);
  const cmsEmail = settings?.footer?.email;
  const cmsPhones = Array.isArray(settings?.footer?.phones) ? settings.footer.phones : null;
  const cmsLandline = cmsPhones?.filter((phone: any) => phone.type === "landline") || landline;
  const cmsMobile = cmsPhones?.filter((phone: any) => phone.type === "mobile") || mobile;
  const cmsWhatsapp = settings?.footer?.whatsapp || whatsapp;

  const breadcrumb = breadcrumbJsonLd(l, [
    { name: t.breadcrumb.home, pathname: "/" },
    { name: t.breadcrumb.contact, pathname: "/contact" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumb} />

      {/* Header */}
      <Section spacing="lg" className="border-b border-border">
        <Container>
          <Breadcrumbs
            locale={l}
            items={[{ label: t.breadcrumb.home, pathname: "/" }, { label: t.breadcrumb.contact }]}
          />
          <div className="mt-6 max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-700">
              {heroEyebrow}
            </span>
            <h1 className="mt-2 text-4xl uppercase tracking-tight sm:text-5xl">{heroTitle}</h1>
            <p className="mt-6 text-lg leading-relaxed text-steel-600">{heroSubtitle}</p>
          </div>
        </Container>
      </Section>

      {/* Details + form */}
      <Section spacing="lg">
        <Container>
          <div className="grid gap-10 lg:grid-cols-5 lg:gap-16">
            {/* Contact details */}
            <div className="lg:col-span-2">
              <h2 className="text-lg font-semibold uppercase tracking-tight">{t.details.title}</h2>
              <dl className="mt-6 divide-y divide-border border-border">
                <DetailRow label={t.details.emailLabel}>
                  <a
                    href={`mailto:${cmsEmail || SITE.email}`}
                    dir="ltr"
                    className="inline-block break-all hover:text-gold-700"
                  >
                    {cmsEmail || SITE.email}
                  </a>
                </DetailRow>
                <DetailRow label={t.details.phoneLabel}>
                  <div className="flex flex-col gap-1">
                    {(cmsLandline as typeof landline).map((p) => (
                      <PhoneLink key={p.tel} tel={p.tel} display={p.display} locale={l} />
                    ))}
                  </div>
                </DetailRow>
                <DetailRow label={t.details.mobileLabel}>
                  <div className="flex flex-col gap-1">
                    {(cmsMobile as typeof mobile).map((p) => (
                      <PhoneLink key={p.tel} tel={p.tel} display={p.display} locale={l} />
                    ))}
                  </div>
                </DetailRow>
                <DetailRow label={t.details.whatsappLabel}>
                  <a
                    href={cmsWhatsapp.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-block hover:text-gold-700"
                  >
                    {localizeDigits(cmsWhatsapp.display, l)}
                  </a>
                  <p className="mt-1 text-xs text-muted-foreground">{t.details.messagingNote}</p>
                </DetailRow>
                <DetailRow label={t.details.hoursLabel}>{t.details.hours}</DetailRow>
                <DetailRow label={t.details.addressLabel}>
                  {SITE.address[l]}
                  <br />
                  {l === "fa" ? (
                    <iframe
                      title="map-iframe"
                      className="mt-4 rounded-2xl overflow-hidden"
                      src="https://neshan.org/maps/iframe/places/9b468704a48eb9259d7a1634a188b1c2#c35.536-51.620-15z-0p/35.536156999999996/51.61429"
                      width="100%"
                      height="450"
                      allowFullScreen
                      loading="lazy"
                    ></iframe>
                  ) : (
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d202.90864628943459!2d51.6145932!3d35.5404046!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3f91e90004aef295%3A0xce50910b959008b5!2z2qnYp9ix2K7Yp9mG2Ycg2KrZiNmE24zYr9in2Kog2LTbjNix2KLZhNin2Kog2Ygg2KfYqti12KfZhNin2Kog2KjYsdmG2KzbjCDYp9mB2YIg2LLZhduM2YYo2b7YsdmI2LHYr9mHKQ!5e0!3m2!1sen!2s!4v1798094297737!5m2!1sen!2s"
                      width="100%"
                      height="450"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                    ></iframe>
                  )}
                </DetailRow>
              </dl>
            </div>

            {/* Enquiry form */}
            <div className="lg:col-span-3">
              <h2 className="text-lg font-semibold uppercase tracking-tight">{t.form.title}</h2>
              <div className="mt-6">
                <ContactForm labels={t.form} errors={t.validation} success={t.success} />
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

import { readCmsPage, localized } from "@/lib/cms/public";
import { Container, Section } from "@/components/ui";
import type { Locale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ locale: string; slug: string }> };

export default async function CmsPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const page = readCmsPage(locale, slug);
  if (!page || page.status === "draft" || page.published === false) notFound();
  const title = localized(page, "title", locale);
  const content = localized(page, "body", locale) || localized(page, "content", locale);
  return (
    <Section spacing="lg">
      <Container>
        <article className="prose max-w-3xl">
          <h1>{title}</h1>
          {Array.isArray(page.blocks) ? page.blocks.map((block: any, index: number) => (
            <section key={index}>
              {block.heading && <h2>{block.heading?.[locale] || block.heading}</h2>}
              {block.text && <p>{block.text?.[locale] || block.text}</p>}
            </section>
          )) : <div className="whitespace-pre-wrap">{content}</div>}
        </article>
      </Container>
    </Section>
  );
}

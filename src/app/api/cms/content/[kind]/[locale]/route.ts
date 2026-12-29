import { requireApiSession } from "@/lib/cms/auth";
import {
  CMS_LOCALES,
  listContent,
  validateKind,
  validateLocale,
  writeJson,
  contentFile,
  type CmsKind,
  type CmsLocale,
} from "@/lib/cms/storage";
import { NextResponse } from "next/server";
import { categories as staticCategories, products as staticProducts } from "@/lib/products/data";

type Params = { kind: string; locale: string };

export async function GET(request: Request, { params }: { params: Promise<Params> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { kind, locale } = await params;
  try {
    validateKind(kind);
    validateLocale(locale);
    const stored = await listContent(kind as CmsKind, locale as CmsLocale);
    if (stored.length) return NextResponse.json(stored);

    if (kind === "products") {
      return NextResponse.json(staticProducts.map((product) => ({
        id: product.slug,
        slug: product.slug,
        categorySlug: product.categorySlug,
        image: product.image,
        images: product.images,
        featured: Boolean(product.featured),
        draft: Boolean(product.draft),
        status: product.draft ? "draft" : "published",
        published: !product.draft,
        specs: product.specs,
        translations: {
          fa: { title: product.name.fa, name: product.name.fa, summary: product.summary.fa, material: product.material.fa },
          en: { title: product.name.en, name: product.name.en, summary: product.summary.en, material: product.material.en },
          ar: { title: product.name.ar, name: product.name.ar, summary: product.summary.ar, material: product.material.ar },
        },
      })));
    }
    if (kind === "categories") {
      return NextResponse.json(staticCategories.map((category) => ({
        id: category.slug,
        slug: category.slug,
        image: category.image,
        featured: Boolean(category.featured),
        status: "published",
        published: true,
        translations: {
          fa: { title: category.name.fa, name: category.name.fa, tagline: category.tagline.fa, description: category.description.fa },
          en: { title: category.name.en, name: category.name.en, tagline: category.tagline.en, description: category.description.en },
          ar: { title: category.name.ar, name: category.name.ar, tagline: category.tagline.ar, description: category.description.ar },
        },
      })));
    }
    return NextResponse.json(stored);
  } catch {
    return NextResponse.json({ error: "Invalid kind or locale" }, { status: 400 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<Params> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { kind, locale } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "JSON object required" }, { status: 400 });
  }
  try {
    validateKind(kind);
    validateLocale(locale);
  } catch {
    return NextResponse.json({ error: "Invalid kind or locale" }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id)) {
    return NextResponse.json({ error: "id must contain 1-120 letters, numbers, underscores or hyphens" }, { status: 400 });
  }
  const translations = body.translations;
  if (translations && typeof translations !== "object") {
    return NextResponse.json({ error: "translations must be an object" }, { status: 400 });
  }
  await writeJson(contentFile(kind as CmsKind, locale as CmsLocale, id), { ...body, id });
  return NextResponse.json({ ok: true, id });
}

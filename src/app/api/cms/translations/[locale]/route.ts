import { requireApiSession } from "@/lib/cms/auth";
import { readJson, translationsFile, validateLocale, writeJson, type CmsLocale } from "@/lib/cms/storage";
import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

function flatten(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return prefix ? [prefix] : [];
  return Object.entries(value).flatMap(([key, child]) => {
    const next = prefix ? `${prefix}.${key}` : key;
    return typeof child === "object" && child !== null && !Array.isArray(child) ? flatten(child, next) : [next];
  });
}

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { locale } = await params;
  try { validateLocale(locale); } catch { return NextResponse.json({ error: "Invalid locale" }, { status: 400 }); }
  const values = await readJson(translationsFile(locale as CmsLocale), {});
  const sourceDir = path.join(process.cwd(), "src", "messages", locale);
  const sourceKeys = new Set<string>();
  try {
    for (const name of await fs.readdir(sourceDir)) {
      if (!name.endsWith(".json")) continue;
      const source = JSON.parse(await fs.readFile(path.join(sourceDir, name), "utf8"));
      flatten(source).forEach((key) => sourceKeys.add(`${name.replace(/\.json$/, "")}.${key}`));
    }
  } catch {}
  const externalKeys = new Set(flatten(values));
  return NextResponse.json({ values, missing: [...sourceKeys].filter((key) => !externalKeys.has(key)).sort() });
}

export async function PUT(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { locale } = await params;
  const body = await request.json().catch(() => null);
  const values = body?.values && typeof body.values === "object" ? body.values : body;
  if (!values || typeof values !== "object" || Array.isArray(values)) return NextResponse.json({ error: "JSON object required" }, { status: 400 });
  try { validateLocale(locale); } catch { return NextResponse.json({ error: "Invalid locale" }, { status: 400 }); }
  await writeJson(translationsFile(locale as CmsLocale), values);
  return NextResponse.json({ ok: true });
}

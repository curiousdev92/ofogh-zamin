import { requireApiSession } from "@/lib/cms/auth";
import { readJson, settingsFile, validateLocale, writeJson, type CmsLocale } from "@/lib/cms/storage";
import { NextResponse } from "next/server";

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { locale } = await params;
  try { validateLocale(locale); } catch { return NextResponse.json({ error: "Invalid locale" }, { status: 400 }); }
  return NextResponse.json(await readJson(settingsFile(locale as CmsLocale), {}));
}

export async function PUT(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { locale } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "JSON object required" }, { status: 400 });
  try { validateLocale(locale); } catch { return NextResponse.json({ error: "Invalid locale" }, { status: 400 }); }
  await writeJson(settingsFile(locale as CmsLocale), body);
  return NextResponse.json({ ok: true });
}

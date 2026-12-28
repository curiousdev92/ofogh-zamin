import { requireApiSession } from "@/lib/cms/auth";
import { contentFile, deleteJson, validateKind, validateLocale, writeJson, type CmsKind, type CmsLocale } from "@/lib/cms/storage";
import { NextResponse } from "next/server";

type Params = { kind: string; locale: string; id: string };

export async function PUT(request: Request, { params }: { params: Promise<Params> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { kind, locale, id } = await params;
  const body = await request.json().catch(() => null);
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "JSON object required" }, { status: 400 });
  try {
    validateKind(kind);
    validateLocale(locale);
  } catch {
    return NextResponse.json({ error: "Invalid kind or locale" }, { status: 400 });
  }
  await writeJson(contentFile(kind as CmsKind, locale as CmsLocale, id), { ...body, id });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<Params> }) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { kind, locale, id } = await params;
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  try {
    validateKind(kind);
    validateLocale(locale);
  } catch {
    return NextResponse.json({ error: "Invalid kind or locale" }, { status: 400 });
  }
  await deleteJson(contentFile(kind as CmsKind, locale as CmsLocale, id));
  return NextResponse.json({ ok: true });
}

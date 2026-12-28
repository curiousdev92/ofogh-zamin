import { safeUnder, uploadsRoot } from "@/lib/cms/storage";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const types: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  try {
    const file = safeUnder(uploadsRoot(), segments.join("/"));
    const data = await fs.readFile(file);
    return new NextResponse(data, { headers: { "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "public, max-age=3600" } });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

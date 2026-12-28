import { requireApiSession } from "@/lib/cms/auth";
import { dataRoot, ensureDir, safeUnder, uploadsRoot } from "@/lib/cms/storage";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];

async function walk(dir: string, base: string): Promise<any[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const result: any[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const relative = path.relative(base, full).replace(/\\/g, "/");
    if (entry.isDirectory()) result.push(...await walk(full, base));
    else result.push({ path: relative, url: `/cms-media/${relative}`, size: (await fs.stat(full)).size });
  }
  return result;
}

export async function GET(request: Request) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureDir(uploadsRoot());
  return NextResponse.json(await walk(uploadsRoot(), uploadsRoot()));
}

export async function POST(request: Request) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") || "general").replace(/[^a-zA-Z0-9_-]/g, "-");
  const replacePath = form.get("replacePath");
  if (!(file instanceof File)) return NextResponse.json({ error: "file is required" }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Image exceeds 10 MB" }, { status: 400 });
  let destination: string;
  if (typeof replacePath === "string" && replacePath) {
    destination = safeUnder(uploadsRoot(), replacePath);
    await ensureDir(path.dirname(destination));
    try {
      const existing = await fs.readFile(destination);
      const backupDir = safeUnder(dataRoot(), "backups/media");
      await ensureDir(backupDir);
      await fs.writeFile(path.join(backupDir, `${path.basename(destination)}.${Date.now()}.bak`), existing);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  } else {
    const original = file.name.replace(/[^a-zA-Z0-9_.-]/g, "-").replace(/^\.+/, "");
    const destinationDir = safeUnder(uploadsRoot(), folder);
    await ensureDir(destinationDir);
    let name = original;
    if (await fs.stat(path.join(destinationDir, name)).then(() => true).catch(() => false)) name = `${Date.now()}-${original}`;
    destination = safeUnder(destinationDir, name);
  }
  await fs.writeFile(destination, Buffer.from(await file.arrayBuffer()));
  const relative = path.relative(uploadsRoot(), destination).replace(/\\/g, "/");
  return NextResponse.json({ ok: true, path: relative, url: `/cms-media/${relative}` });
}

export async function DELETE(request: Request) {
  if (!(await requireApiSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.path !== "string") return NextResponse.json({ error: "path is required" }, { status: 400 });
  const file = safeUnder(uploadsRoot(), body.path);
  try {
    const existing = await fs.readFile(file);
    const backupDir = safeUnder(dataRoot(), "backups/media");
    await ensureDir(backupDir);
    await fs.writeFile(path.join(backupDir, `${path.basename(file)}.${Date.now()}.bak`), existing);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  await fs.unlink(file).catch((error) => {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  });
  return NextResponse.json({ ok: true });
}

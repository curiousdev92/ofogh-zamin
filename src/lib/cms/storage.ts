import { promises as fs } from "node:fs";
import path from "node:path";

export const CMS_LOCALES = ["fa", "en", "ar"] as const;
export type CmsLocale = (typeof CMS_LOCALES)[number];
export type CmsKind = "products" | "mags" | "pages" | "categories";

const queues = new Map<string, Promise<unknown>>();

export function dataRoot() {
  if (process.env.CMS_DATA_ROOT) return path.resolve(process.env.CMS_DATA_ROOT);
  if (process.platform === "win32") return path.resolve(process.cwd(), "..", "ofoghzamin-data");
  return "/var/lib/ofoghzamin";
}

export function uploadsRoot() {
  return process.env.CMS_UPLOADS_ROOT
    ? path.resolve(process.env.CMS_UPLOADS_ROOT)
    : path.join(dataRoot(), "uploads");
}

function safeSegment(value: string) {
  if (!value || value.includes("\0") || value.includes("/") || value.includes("\\") || value === "." || value === "..") {
    throw new Error("Invalid path segment");
  }
  return value;
}

function isWithin(root: string, candidate: string) {
  const relative = path.relative(path.resolve(root), path.resolve(candidate));
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

export function safeUnder(root: string, relativePath: string) {
  const candidate = path.resolve(root, relativePath);
  if (!isWithin(root, candidate)) throw new Error("Path traversal is not allowed");
  return candidate;
}

export async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

export async function readJson(filePath: string, fallback: unknown = null) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw error;
  }
}

async function withQueue<T>(key: string, operation: () => Promise<T>): Promise<T> {
  const previous = queues.get(key) || Promise.resolve();
  const result = previous.catch(() => undefined).then(operation);
  queues.set(key, result);
  try {
    return await result;
  } finally {
    if (queues.get(key) === result) queues.delete(key);
  }
}

export async function writeJson(filePath: string, value: unknown) {
  return withQueue(filePath, async () => {
    await ensureDir(path.dirname(filePath));
    try {
      const existing = await fs.readFile(filePath);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const backupDir = path.join(dataRoot(), "backups", "json");
      await ensureDir(backupDir);
      await fs.writeFile(path.join(backupDir, `${path.basename(filePath)}.${stamp}.bak`), existing);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    const temporary = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    await fs.rename(temporary, filePath);
  });
}

export function validateLocale(locale: string): asserts locale is CmsLocale {
  if (!CMS_LOCALES.includes(locale as CmsLocale)) throw new Error("Invalid locale");
}

export function validateKind(kind: string): asserts kind is CmsKind {
  if (!["products", "mags", "pages", "categories"].includes(kind)) throw new Error("Invalid content kind");
}

export function contentFile(kind: CmsKind, locale: CmsLocale, id: string) {
  safeSegment(kind);
  safeSegment(locale);
  safeSegment(id);
  return path.join(dataRoot(), "content", locale, kind, `${id}.json`);
}

export function contentDir(kind: CmsKind, locale: CmsLocale) {
  return path.join(dataRoot(), "content", locale, kind);
}

export function settingsFile(locale: CmsLocale) {
  safeSegment(locale);
  return path.join(dataRoot(), "content", locale, "settings", "site.json");
}

export function translationsFile(locale: CmsLocale) {
  safeSegment(locale);
  return path.join(dataRoot(), "content", locale, "translations.json");
}

export async function listContent(kind: CmsKind, locale: CmsLocale) {
  const dir = contentDir(kind, locale);
  await ensureDir(dir);
  const files = (await fs.readdir(dir)).filter((name) => name.endsWith(".json"));
  return (await Promise.all(files.map(async (name) => readJson(path.join(dir, name))))).filter(Boolean);
}

export async function deleteJson(filePath: string) {
  await withQueue(filePath, async () => {
    try {
      const existing = await fs.readFile(filePath);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const backupDir = path.join(dataRoot(), "backups", "deleted");
      await ensureDir(backupDir);
      await fs.writeFile(path.join(backupDir, `${path.basename(filePath)}.${stamp}.bak`), existing);
      await fs.unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  });
}

export { safeSegment };

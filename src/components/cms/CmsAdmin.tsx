"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, CardBody, Input, Label, Textarea } from "@/components/ui";

type RecordData = Record<string, unknown> & { id: string };
type Tab = "dashboard" | "products" | "categories" | "mags" | "pages" | "media" | "translations" | "settings";

const tabs: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "داشبورد" },
  { id: "products", label: "محصولات" },
  { id: "categories", label: "دسته‌بندی‌ها" },
  { id: "mags", label: "مقالات" },
  { id: "pages", label: "صفحات" },
  { id: "media", label: "کتابخانه رسانه" },
  { id: "translations", label: "ترجمه‌ها" },
  { id: "settings", label: "تنظیمات سایت" },
];

export default function CmsAdmin() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [locale, setLocale] = useState("fa");
  const [counts, setCounts] = useState({ products: 0, mags: 0, pages: 0 });
  const [items, setItems] = useState<RecordData[]>([]);
  const [selected, setSelected] = useState<RecordData | null>(null);
  const [json, setJson] = useState("{}");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [media, setMedia] = useState<{ path: string; url: string; size: number }[]>([]);
  const [missingKeys, setMissingKeys] = useState<string[]>([]);
  const [form, setForm] = useState({
    faTitle: "", enTitle: "", arTitle: "",
    faSummary: "", enSummary: "", arSummary: "",
    faBody: "", enBody: "", arBody: "",
    slug: "", status: "draft", published: false, categorySlug: "", image: "", featured: false,
  });

  async function request(url: string, options?: RequestInit) {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error((await response.json().catch(() => null))?.error || "درخواست ناموفق بود");
    return response.status === 204 ? null : response.json();
  }

  async function loadCounts() {
    const kinds = ["products", "mags", "pages", "categories"] as const;
    const values = await Promise.all(kinds.map(async (kind) => {
      try { return (await request(`/api/cms/content/${kind}/${locale}`)).length; } catch { return 0; }
    }));
    setCounts({ products: values[0], mags: values[1], pages: values[2] });
  }

  async function loadContent(kind: "products" | "mags" | "pages" | "categories") {
    setError("");
    try { setItems(await request(`/api/cms/content/${kind}/${locale}`)); } catch (e) { setError((e as Error).message); }
  }

  async function loadJsonResource(resource: "settings" | "translations") {
    setError("");
    try {
      const value = await request(`/api/cms/${resource}/${locale}`);
      if (resource === "translations" && value.values) {
        setJson(JSON.stringify(value.values, null, 2));
        setMissingKeys(value.missing || []);
      } else {
        setJson(JSON.stringify(value, null, 2));
        setMissingKeys([]);
      }
    } catch (e) { setError((e as Error).message); }
  }

  async function loadMedia() {
    setError("");
    try { setMedia(await request("/api/cms/media")); } catch (e) { setError((e as Error).message); }
  }

  useEffect(() => {
    loadCounts();
  }, [locale]);

  useEffect(() => {
    setSelected(null);
    setPage(1);
    setQuery("");
    if (tab === "products" || tab === "categories" || tab === "mags" || tab === "pages") loadContent(tab);
    if (tab === "settings" || tab === "translations") loadJsonResource(tab);
    if (tab === "media") loadMedia();
  }, [tab, locale]);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    return items.filter((item) => JSON.stringify(item).toLowerCase().includes(needle));
  }, [items, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const visible = filtered.slice((page - 1) * 10, page * 10);

  function selectItem(item: RecordData) {
    setSelected(item);
    setJson(JSON.stringify(item, null, 2));
    const translations = (item.translations || {}) as Record<string, any>;
    const field = (localeValue: string, fallback: string) => {
      const direct = (item as any)[fallback];
      const localeData = translations[localeValue] || {};
      return localeData[fallback] || direct?.[localeValue] || (typeof direct === "string" ? direct : "") || "";
    };
    setForm({
      faTitle: field("fa", "title"), enTitle: field("en", "title"), arTitle: field("ar", "title"),
      faSummary: field("fa", "summary"), enSummary: field("en", "summary"), arSummary: field("ar", "summary"),
      faBody: field("fa", "body"), enBody: field("en", "body"), arBody: field("ar", "body"),
      slug: String(item.slug || item.id || ""),
      status: String(item.status || "draft"),
      published: item.published !== false,
      categorySlug: String(item.categorySlug || item.category || ""),
      image: String(item.image || ""),
      featured: Boolean(item.featured),
    });
  }

  function updateForm(key: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function structuredDocument(kind: "products" | "categories" | "mags" | "pages") {
    const existing = selected ? JSON.parse(json) : {};
    const translations: Record<string, Record<string, string>> = {};
    for (const [localeCode, titleKey, summaryKey, bodyKey] of [
      ["fa", "faTitle", "faSummary", "faBody"],
      ["en", "enTitle", "enSummary", "enBody"],
      ["ar", "arTitle", "arSummary", "arBody"],
    ] as const) {
      translations[localeCode] = {
        title: form[titleKey],
        name: form[titleKey],
        summary: form[summaryKey],
        excerpt: form[summaryKey],
        body: form[bodyKey],
      };
    }
    return {
      ...existing,
      id: String(existing.id || form.slug),
      slug: form.slug,
      status: form.status,
      published: form.published,
      translations,
      featured: form.featured,
      ...(kind === "products" ? { categorySlug: form.categorySlug, image: form.image } : {}),
      ...(kind === "categories" ? { image: form.image } : {}),
    };
  }

  async function saveStructured(kind: "products" | "categories" | "mags" | "pages") {
    setError("");
    try {
      const data = structuredDocument(kind);
      if (!data.slug) throw new Error("شناسه الزامی است");
      await request(`/api/cms/content/${kind}/${locale}/${encodeURIComponent(data.id || data.slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      await loadContent(kind);
      setSelected(null);
    } catch (e) { setError((e as Error).message); }
  }

  async function saveContent(kind: "products" | "mags" | "pages" | "categories") {
    setError("");
    try {
      const data = JSON.parse(json);
      if (!data.id) throw new Error("JSON باید شامل id باشد");
      await request(`/api/cms/content/${kind}/${locale}/${encodeURIComponent(data.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      await loadContent(kind);
      setSelected(null);
    } catch (e) { setError((e as Error).message); }
  }

  async function createContent(kind: "products" | "mags" | "pages" | "categories") {
    const id = window.prompt("شناسه مورد (حروف، عدد، خط تیره یا زیرخط)");
    if (!id) return;
    try {
      await request(`/api/cms/content/${kind}/${locale}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, title: "", status: "draft", translations: {} }),
      });
      await loadContent(kind);
    } catch (e) { setError((e as Error).message); }
  }

  async function deleteContent(kind: "products" | "mags" | "pages" | "categories", id: string) {
    if (!window.confirm(`«${id}» حذف شود؟`)) return;
    await request(`/api/cms/content/${kind}/${locale}/${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadContent(kind);
  }

  async function saveJson(resource: "settings" | "translations") {
    setError("");
    try {
      const data = JSON.parse(json);
      await request(`/api/cms/${resource}/${locale}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    } catch (e) { setError((e as Error).message); }
  }

  async function upload(file: File) {
    const form = new FormData();
    form.set("file", file);
    form.set("folder", "general");
    setError("");
    try { await request("/api/cms/media", { method: "POST", body: form }); await loadMedia(); } catch (e) { setError((e as Error).message); }
  }

  async function deleteMedia(path: string) {
    if (!window.confirm(`«${path}» حذف شود؟`)) return;
    await request("/api/cms/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path }) });
    await loadMedia();
  }

  async function replaceMedia(path: string, file: File) {
    const form = new FormData();
    form.set("file", file);
    form.set("replacePath", path);
    setError("");
    try { await request("/api/cms/media", { method: "POST", body: form }); await loadMedia(); } catch (e) { setError((e as Error).message); }
  }

  async function logout() {
    await fetch("/api/cms/auth/logout", { method: "POST" });
    location.href = "/admin/login";
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="fixed inset-y-0 right-0 w-64 bg-navy-950 p-5 text-white">
        <h1 className="text-xl font-bold">مدیریت افق زمین</h1>
        <nav className="mt-8 space-y-1">
          {tabs.map((entry) => (
            <button key={entry.id} onClick={() => setTab(entry.id)} className={`block w-full px-3 py-2 text-right ${tab === entry.id ? "bg-gold-500 text-navy-950" : "hover:bg-navy-800"}`}>{entry.label}</button>
          ))}
        </nav>
        <Button onClick={logout} variant="outline" className="absolute bottom-5 right-5 left-5 border-white text-white hover:bg-white hover:text-navy-950">خروج</Button>
      </aside>
      <main className="mr-64 p-8">
        <header className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{tabs.find((entry) => entry.id === tab)?.label}</h2>
          <select value={locale} onChange={(event) => setLocale(event.target.value)} className="border border-border bg-surface px-3 py-2">
            <option value="fa">فارسی (fa)</option><option value="en">English (en)</option><option value="ar">Arabic (ar)</option>
          </select>
        </header>
        {error && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>}

        {tab === "dashboard" && (
          <section className="grid gap-4 md:grid-cols-3">
            {(["products", "mags", "pages"] as const).map((kind) => (
              <Card key={kind} interactive>
                <button onClick={() => setTab(kind)} className="w-full p-6 text-right">
                  <div className="text-sm text-muted-foreground">{kind === "products" ? "محصولات" : kind === "mags" ? "مقالات" : "صفحات"}</div>
                  <div className="mt-2 text-4xl font-bold">{counts[kind]}</div>
                </button>
              </Card>
            ))}
          </section>
        )}

        {(tab === "products" || tab === "categories" || tab === "mags" || tab === "pages") && (
          <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <Card>
              <CardBody>
              <div className="flex gap-3"><Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="جستجو…" className="flex-1" /><Button onClick={() => createContent(tab)} variant="accent">ایجاد</Button></div>
              <div className="mt-4 divide-y">
                {visible.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-3"><button onClick={() => selectItem(item)} className="text-right"><b>{String(item.title || (item.translations as any)?.[locale]?.title || (item.translations as any)?.[locale]?.name || item.id)}</b><span className="block text-xs text-muted-foreground">{item.id} · {String(item.status || "draft")}</span></button><Button onClick={() => deleteContent(tab, item.id)} variant="ghost" className="text-danger">حذف</Button></div>
                ))}
                {!visible.length && <p className="py-8 text-center text-muted-foreground">محتوایی یافت نشد.</p>}
              </div>
              <div className="mt-4 flex justify-end gap-2"><Button disabled={page <= 1} onClick={() => setPage(page - 1)} variant="outline" size="sm">قبلی</Button><span className="px-2 py-1">{page}/{pageCount}</span><Button disabled={page >= pageCount} onClick={() => setPage(page + 1)} variant="outline" size="sm">بعدی</Button></div>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
              <h3 className="font-semibold">{selected ? `ویرایش ${selected.id}` : "یک مورد را انتخاب کنید"}</h3>
              {selected && (
                <>
                  <div className="mt-4 space-y-3">
                    <Label className="block text-xs">شناسه/Slug</Label><Input value={form.slug} onChange={(e) => updateForm("slug", e.target.value)} />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs">وضعیت<select value={form.status} onChange={(e) => updateForm("status", e.target.value)} className="mt-1 w-full border border-border px-2 py-1.5"><option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option></select></label>
                      <label className="flex items-end gap-2 pb-2 text-xs"><input type="checkbox" checked={form.published} onChange={(e) => updateForm("published", e.target.checked)} />منتشر شود</label>
                    </div>
                    {(tab === "products" || tab === "categories") && <><Label className="text-xs">مسیر تصویر</Label><Input value={form.image} onChange={(e) => updateForm("image", e.target.value)} /><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.featured} onChange={(e) => updateForm("featured", e.target.checked)} />ویژه</label></>}
                    {tab === "products" && <><Label className="text-xs">شناسه دسته‌بندی</Label><Input value={form.categorySlug} onChange={(e) => updateForm("categorySlug", e.target.value)} /></>}
                    {(["fa", "en", "ar"] as const).map((code) => {
                      const titleKey = `${code}Title` as "faTitle" | "enTitle" | "arTitle";
                      const summaryKey = `${code}Summary` as "faSummary" | "enSummary" | "arSummary";
                      const bodyKey = `${code}Body` as "faBody" | "enBody" | "arBody";
                      return (
                        <fieldset key={code} className="rounded border p-3">
                          <legend className="px-1 text-xs font-semibold uppercase">{code}</legend>
                          <Label className="text-xs">عنوان</Label><Input value={form[titleKey]} onChange={(e) => updateForm(titleKey, e.target.value)} />
                          <Label className="mt-2 text-xs">خلاصه</Label><Textarea value={form[summaryKey]} onChange={(e) => updateForm(summaryKey, e.target.value)} className="h-16" />
                          {(tab === "mags" || tab === "pages") && <><Label className="mt-2 text-xs">متن غنی / HTML</Label><Textarea value={form[bodyKey]} onChange={(e) => updateForm(bodyKey, e.target.value)} className="h-28 font-mono" /></>}
                        </fieldset>
                      );
                    })}
                  </div>
                  <Button onClick={() => saveStructured(tab)} variant="accent" className="mt-3 w-full">ذخیره محتوا</Button>
                  <details className="mt-3"><summary className="cursor-pointer text-xs text-muted-foreground">JSON پیشرفته</summary><Textarea value={json} onChange={(e) => setJson(e.target.value)} className="mt-2 h-72 font-mono text-xs" /><Button onClick={() => saveContent(tab)} variant="outline" className="mt-2 w-full">ذخیره JSON</Button></details>
                </>
              )}
              </CardBody>
            </Card>
          </section>
        )}

        {(tab === "settings" || tab === "translations") && (
          <Card><CardBody>
            <p className="mb-3 text-sm text-muted-foreground">{tab === "settings" ? "تنظیمات سایت، هدر، ناوبری، فوتر، سئو و اطلاعات تماس را در قالب JSON ویرایش کنید." : "مقادیر ترجمه را ویرایش کنید. کلیدهای موجود در فایل‌های برنامه که در اینجا نباشند نمایش داده می‌شوند."}</p>
            {tab === "translations" && missingKeys.length > 0 && <div className="mb-3 border border-gold-300 bg-gold-50 p-3 text-sm text-gold-800">کلیدهای مفقود: {missingKeys.join("، ")}</div>}
            <Textarea value={json} onChange={(e) => setJson(e.target.value)} className="h-[620px] font-mono text-sm" />
            <Button onClick={() => saveJson(tab)} variant="accent" className="mt-4">ذخیره</Button>
          </CardBody></Card>
        )}

        {tab === "media" && (
          <Card><CardBody>
            <label className="inline-block cursor-pointer bg-navy-900 px-4 py-2 text-white">بارگذاری تصویر<input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {media.map((item) => (
                <article key={item.path} className="overflow-hidden border border-border"><img src={item.url} alt="" className="h-36 w-full object-cover" /><div className="p-3"><p className="truncate text-xs">{item.path}</p><div className="mt-2 flex gap-3"><label className="cursor-pointer text-xs text-navy-700">جایگزینی<input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && replaceMedia(item.path, e.target.files[0])} /></label><button onClick={() => deleteMedia(item.path)} className="text-xs text-danger">حذف</button></div></div></article>
              ))}
            </div>
          </CardBody></Card>
        )}
      </main>
    </div>
  );
}

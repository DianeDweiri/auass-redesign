import "server-only";
import { supabase } from "./supabase";

export type TickerItem = { kind: string; title: string; href: string; date: number };

export async function getTickerItems(locale: string, limit = 12): Promise<TickerItem[]> {
  const ar = locale === "ar";
  const pick = (a: string | null, e: string | null) => (ar ? a : e || a) || a || "";
  const ts = (v: string | null) => (v ? Date.parse(v) || 0 : 0);

  const [news, arts, events, pubs, lib] = await Promise.all([
    supabase.from("news").select("id,title_ar,title_en,created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("articles").select("id,title_ar,title_en,created_at").eq("published", true).order("created_at", { ascending: false }).limit(5),
    supabase.from("events").select("id,title_ar,title_en,event_date").not("event_date", "is", null).order("event_date", { ascending: false }).limit(4),
    supabase.from("publications").select("id,title_ar,title_en,created_at").order("created_at", { ascending: false }).limit(3),
    supabase.from("library_items").select("id,title_ar,title_en,created_at,category").order("created_at", { ascending: false }).limit(3),
  ]);

  const L = (a: string, e: string) => (ar ? a : e);
  const items: TickerItem[] = [
    ...(news.data ?? []).map((r) => ({ kind: L("خبر", "News"), title: pick(r.title_ar, r.title_en), href: `/${locale}/news/${r.id}`, date: ts(r.created_at) })),
    ...(arts.data ?? []).map((r) => ({ kind: L("مقال", "Article"), title: pick(r.title_ar, r.title_en), href: `/${locale}/articles/${r.id}`, date: ts(r.created_at) })),
    ...(events.data ?? []).map((r) => ({ kind: L("فعالية", "Event"), title: pick(r.title_ar, r.title_en), href: `/${locale}/media-center/events/${r.id}`, date: ts(r.event_date) })),
    ...(pubs.data ?? []).map((r) => ({ kind: L("إصدار", "Publication"), title: pick(r.title_ar, r.title_en), href: `/${locale}/library/publications`, date: ts(r.created_at) })),
    ...(lib.data ?? []).map((r) => r.category === "magazine"
      ? { kind: L("مجلة", "Magazine"), title: pick(r.title_ar, r.title_en), href: `/${locale}/library/magazines`, date: ts(r.created_at) }
      : { kind: L("إصدار", "Publication"), title: pick(r.title_ar, r.title_en), href: `/${locale}/library/publications`, date: ts(r.created_at) }),
  ];
  return items.filter((i) => i.title).sort((a, b) => b.date - a.date).slice(0, limit);
}

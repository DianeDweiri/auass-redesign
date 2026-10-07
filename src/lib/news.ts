import "server-only";
import { supabase } from "./supabase";
import type { NewsRow } from "./supabase";

export async function getLatestNews(limit?: number): Promise<NewsRow[]> {
  let query = supabase
    .from("news")
    .select("*")
    .order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching news:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getNewsItem(id: string): Promise<NewsRow | null> {
  const { data, error } = await supabase.from("news").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("Error fetching news item:", error.message);
    return null;
  }
  return data;
}

export async function getNewsPage(page: number, size = 12): Promise<{ items: NewsRow[]; total: number }> {
  const from = (page - 1) * size;
  const { data, error, count } = await supabase
    .from("news")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + size - 1);
  if (error) {
    console.error("Error fetching news page:", error.message);
    return { items: [], total: 0 };
  }
  return { items: data ?? [], total: count ?? 0 };
}

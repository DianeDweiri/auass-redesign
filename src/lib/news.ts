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

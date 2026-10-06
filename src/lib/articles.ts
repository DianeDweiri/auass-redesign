import "server-only";
import { supabase } from "./supabase";

export type ArticleRow = {
  id: string;
  title_ar: string;
  title_en: string | null;
  content_ar: string | null;
  content_en: string | null;
  author: string | null;
  image_url: string | null;
  created_at: string;
};

export async function getLatestArticles(limit?: number): Promise<ArticleRow[]> {
  let q = supabase
    .from("articles")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) {
    console.error("Error fetching articles:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getArticle(id: string): Promise<ArticleRow | null> {
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    console.error("Error fetching article:", error.message);
    return null;
  }
  return data;
}

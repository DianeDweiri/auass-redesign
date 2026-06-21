import { supabase } from "./supabase";

export type Publication = {
  id: number;
  created_at: string;
  title_ar: string;
  title_en: string;
  cover_image_url: string | null;
  file_url: string;
};

export async function getAllPublications(): Promise<Publication[]> {
  const { data, error } = await supabase
    .from("publications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching publications:", error.message);
    return [];
  }
  return data ?? [];
}

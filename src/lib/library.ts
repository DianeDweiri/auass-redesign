import { supabase } from "./supabase";

export type LibraryCategory = "magazine" | "publication";

export type LibraryItem = {
  id: number;
  created_at: string;
  category: LibraryCategory;
  title_ar: string;
  title_en: string;
  file_url: string;
};

export async function getLibraryItemsByCategory(category: LibraryCategory): Promise<LibraryItem[]> {
  const { data, error } = await supabase
    .from("library_items")
    .select("*")
    .eq("category", category)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching library items:", error.message);
    return [];
  }
  return data ?? [];
}

import "server-only";
import { supabase } from "./supabase";

export type ReferenceItem = {
  id: number;
  title_ar: string;
  title_en: string | null;
  sort_order: number;
};
export type ReferenceRow = ReferenceItem & {
  content_ar: string | null;
  content_en: string | null;
};

export async function getReferenceList(): Promise<ReferenceItem[]> {
  const { data, error } = await supabase
    .from("reference_pages")
    .select("id,title_ar,title_en,sort_order")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("Error fetching reference pages:", error.message);
    return [];
  }
  return (data ?? []) as ReferenceItem[];
}

export async function getReference(id: string): Promise<ReferenceRow | null> {
  if (!/^\d+$/.test(id)) return null;
  const { data, error } = await supabase.from("reference_pages").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("Error fetching reference page:", error.message);
    return null;
  }
  return data as ReferenceRow | null;
}

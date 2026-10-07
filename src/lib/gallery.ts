import "server-only";
import { supabase } from "./supabase";

export type AlbumRow = {
  id: number;
  title_ar: string;
  title_en: string | null;
  cover_url: string | null;
  photo_count: number;
  created_at: string;
};
export type PhotoRow = { id: number; url: string };

export async function getAlbumsPage(page: number, size = 12): Promise<{ items: AlbumRow[]; total: number }> {
  const from = (page - 1) * size;
  const { data, error, count } = await supabase
    .from("albums")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + size - 1);
  if (error) {
    console.error("Error fetching albums:", error.message);
    return { items: [], total: 0 };
  }
  return { items: (data ?? []) as AlbumRow[], total: count ?? 0 };
}

export async function getAlbum(id: string): Promise<AlbumRow | null> {
  if (!/^\d+$/.test(id)) return null;
  const { data, error } = await supabase.from("albums").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("Error fetching album:", error.message);
    return null;
  }
  return data as AlbumRow | null;
}

export async function getPhotos(albumId: number): Promise<PhotoRow[]> {
  const { data, error } = await supabase
    .from("photos")
    .select("id,url")
    .eq("album_id", albumId)
    .order("id", { ascending: true })
    .limit(500);
  if (error) {
    console.error("Error fetching photos:", error.message);
    return [];
  }
  return (data ?? []) as PhotoRow[];
}

import { supabase } from "./supabase";

export type EventType = "activity" | "course" | "seminar" | "festival";

export type EventRow = {
  id: number;
  created_at: string;
  type: EventType;
  title_ar: string;
  title_en: string;
  summary_ar: string | null;
  summary_en: string | null;
  content_ar: string | null;
  content_en: string | null;
  event_date: string | null;
  image_url: string | null;
};

export async function getEventsByType(type: EventType): Promise<EventRow[]> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("type", type)
    .order("event_date", { ascending: false, nullsFirst: false }).order("id", { ascending: false });

  if (error) {
    console.error("Error fetching events:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getEvent(id: string): Promise<EventRow | null> {
  const { data, error } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("Error fetching event:", error.message);
    return null;
  }
  return data;
}

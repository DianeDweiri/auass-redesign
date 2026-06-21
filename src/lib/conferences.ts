import { supabase } from "./supabase";

export type Organizer = {
  id: number;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  logo_url: string | null;
};

export type ConferenceTheme = {
  id: number;
  title_ar: string;
  title_en: string;
  description_ar: string | null;
  description_en: string | null;
};

export type ConferenceAudience = {
  id: number;
  title_ar: string;
  title_en: string;
  description_ar: string | null;
  description_en: string | null;
};

export type ConferenceDate = {
  id: number;
  label_ar: string;
  label_en: string;
  date_text_ar: string;
  date_text_en: string;
};

export type ConferenceContact = {
  id: number;
  name_ar: string;
  name_en: string;
  phone: string | null;
  email: string | null;
};

export type CommitteeMember = {
  id: number;
  committee_type: "scientific" | "organizing";
  name_ar: string;
  name_en: string;
};

export type Conference = {
  id: number;
  created_at: string;
  title_ar: string;
  title_en: string;
  summary_ar: string | null;
  summary_en: string | null;
  content_ar: string | null;
  content_en: string | null;
  location_ar: string | null;
  location_en: string | null;
  start_date: string | null;
  end_date: string | null;
  registration_url: string | null;
  contact_email: string | null;
  image_url: string | null;
};

export type ConferenceFull = {
  conference: Conference;
  organizers: Organizer[];
  themes: ConferenceTheme[];
  audiences: ConferenceAudience[];
  dates: ConferenceDate[];
  contacts: ConferenceContact[];
  scientificCommittee: CommitteeMember[];
  organizingCommittee: CommitteeMember[];
};

export async function getAllConferences(): Promise<Conference[]> {
  const { data, error } = await supabase
    .from("conferences")
    .select("*")
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching conferences:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getConferenceById(id: number): Promise<ConferenceFull | null> {
  const { data: conference, error: confError } = await supabase
    .from("conferences")
    .select("*")
    .eq("id", id)
    .single();

  if (confError || !conference) {
    console.error("Error fetching conference:", confError?.message);
    return null;
  }

  const [organizers, themes, audiences, dates, contacts, committee] = await Promise.all([
    supabase.from("organizers").select("*").eq("conference_id", id).order("sort_order"),
    supabase.from("conference_themes").select("*").eq("conference_id", id).order("sort_order"),
    supabase.from("conference_audiences").select("*").eq("conference_id", id).order("sort_order"),
    supabase.from("conference_dates").select("*").eq("conference_id", id).order("sort_order"),
    supabase.from("conference_contacts").select("*").eq("conference_id", id).order("sort_order"),
    supabase.from("conference_committee").select("*").eq("conference_id", id).order("sort_order"),
  ]);

  const committeeData = committee.data ?? [];

  return {
    conference,
    organizers: organizers.data ?? [],
    themes: themes.data ?? [],
    audiences: audiences.data ?? [],
    dates: dates.data ?? [],
    contacts: contacts.data ?? [],
    scientificCommittee: committeeData.filter((c) => c.committee_type === "scientific"),
    organizingCommittee: committeeData.filter((c) => c.committee_type === "organizing"),
  };
}

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";
import NewsEditor from "../NewsEditor";

export default async function EditNews({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  let row = null;
  if (id !== "new") {
    if (!/^\d+$/.test(id)) notFound();
    const { data } = await admin.from("news").select("id,title_ar,title_en,content_ar,content_en,image_url,created_at,wp_id").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  }
  return <NewsEditor key={row?.id ?? "new"} row={row} saved={!!sp.saved} />;
}

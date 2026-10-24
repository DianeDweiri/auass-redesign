import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";
import { getType } from "@/lib/adminConfig";
import Editor from "../Editor";

const ID = {
  int: /^\d+$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
};

export default async function EditPage({
  params, searchParams,
}: {
  params: Promise<{ type: string; id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { type, id } = await params;
  const cfg = getType(type);
  if (!cfg) notFound();
  const sp = await searchParams;
  let row: Record<string, unknown> | null = null;
  if (id !== "new") {
    if (!ID[cfg.idKind].test(id)) notFound();
    const { data } = await admin.from(cfg.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data as Record<string, unknown>;
  }
  return <Editor key={`${cfg.key}-${id}`} cfg={cfg} row={row} saved={!!sp.saved} />;
}

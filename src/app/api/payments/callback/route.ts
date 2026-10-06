import { NextRequest, NextResponse } from "next/server";
import { settle } from "@/lib/payments";

// PayTabs server-to-server notification. We re-query PayTabs, so a forged call can't mark anything paid.
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  await settle(b?.tran_ref ?? null);
  return NextResponse.json({ ok: true });
}

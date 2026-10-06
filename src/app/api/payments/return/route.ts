import { NextRequest, NextResponse } from "next/server";
import { settle } from "@/lib/payments";

async function handle(req: NextRequest) {
  const url = new URL(req.url);
  const locale = url.searchParams.get("l") === "en" ? "en" : "ar";
  let tranRef = url.searchParams.get("tranRef");
  if (req.method === "POST") {
    const f = await req.formData().catch(() => null);
    tranRef = (f?.get("tranRef") as string | null) ?? tranRef;
  }
  const r = await settle(tranRef);
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? url.origin;
  return NextResponse.redirect(
    new URL(`/${locale}/payments/result?status=${r.status}&ref=${encodeURIComponent(r.cartId)}`, base),
    303
  );
}
export const GET = handle;
export const POST = handle;

import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { admin } from "@/lib/supabaseAdmin";
import { createPayment } from "@/lib/paytabs";

const hits = new Map<string, { n: number; reset: number }>();

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const now = Date.now();
  const h = hits.get(ip);
  if (h && now < h.reset) {
    if (h.n >= 5) return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
    h.n++;
  } else hits.set(ip, { n: 1, reset: now + 10 * 60 * 1000 });

  const b = await req.json().catch(() => null);
  const name = String(b?.name ?? "").trim();
  const email = String(b?.email ?? "").trim();
  const country = String(b?.country ?? "").trim().toUpperCase();
  const qty = Math.floor(Number(b?.quantity));
  const locale = b?.locale === "en" ? "en" : "ar";

  if (name.length < 3 || !/^\S+@\S+\.\S+$/.test(email) || !/^[A-Z]{2}$/.test(country) || !(qty >= 1 && qty <= 10) || b?.terms !== true) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  // price is fixed on the server, the browser can't change it
  const unit = Number(process.env.PAYMENT_PRICE_JOD);
  if (!(unit > 0)) return NextResponse.json({ error: "Price not configured" }, { status: 500 });
  const amount = Number((unit * qty).toFixed(3));
  const cartId = `AUASS-${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`.toUpperCase();

  const { error } = await admin.from("payments").insert({
    cart_id: cartId, name, email, country, quantity: qty, amount,
    company: String(b?.company ?? "").trim().slice(0, 120) || null,
    notes: String(b?.notes ?? "").trim().slice(0, 500) || null,
  });
  if (error) {
    console.error("payments insert:", error.message);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const pt = await createPayment({
    tran_type: "sale",
    tran_class: "ecom",
    cart_id: cartId,
    cart_currency: "JOD",
    cart_amount: amount,
    cart_description: `AUASS Membership x${qty}`,
    paypage_lang: locale,
    hide_shipping: true,
    return: `${site}/api/payments/return?l=${locale}`,
    callback: `${site}/api/payments/callback`,
    customer_details: { name, email, country, ip: ip.split(",")[0].trim() },
  });

  if (!pt?.redirect_url) {
    return NextResponse.json({ error: "Payment gateway error" }, { status: 502 });
  }
  await admin.from("payments").update({ tran_ref: pt.tran_ref }).eq("cart_id", cartId);
  return NextResponse.json({ url: pt.redirect_url });
}

import "server-only";

const BASE = process.env.PAYTABS_BASE_URL ?? "https://secure-jordan.paytabs.com";

async function call(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: process.env.PAYTABS_SERVER_KEY! },
    body: JSON.stringify({ profile_id: Number(process.env.PAYTABS_PROFILE_ID), ...body }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) console.error("PayTabs error:", res.status, JSON.stringify(data));
  return data;
}

export const createPayment = (body: Record<string, unknown>) => call("/payment/request", body);
export const queryTransaction = (tran_ref: string) => call("/payment/query", { tran_ref });

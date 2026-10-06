import "server-only";
import { admin } from "./supabaseAdmin";
import { queryTransaction } from "./paytabs";

export type Settled = { status: "paid" | "pending" | "failed"; cartId: string };

// Never trust the browser redirect: ask PayTabs directly what happened.
export async function settle(tranRef: string | null): Promise<Settled> {
  if (!tranRef) return { status: "failed", cartId: "" };
  const tx = await queryTransaction(tranRef);
  const cartId: string = tx?.cart_id ?? "";
  const code: string | undefined = tx?.payment_result?.response_status;

  const { data: row } = await admin.from("payments").select("*").eq("cart_id", cartId).maybeSingle();
  if (!row) return { status: "failed", cartId };

  const amountOk = Number(tx.cart_amount) === Number(row.amount);
  const status: Settled["status"] = code === "A" && amountOk ? "paid" : code === "P" ? "pending" : "failed";

  if (row.status !== "paid") {
    await admin
      .from("payments")
      .update({ status, tran_ref: tranRef, paid_at: status === "paid" ? new Date().toISOString() : null })
      .eq("cart_id", cartId);
  }
  return { status: row.status === "paid" ? "paid" : status, cartId };
}

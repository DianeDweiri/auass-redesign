"use server";
import { redirect } from "next/navigation";
import { login, logout } from "@/lib/adminAuth";

export async function loginAction(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const res = await login(String(formData.get("email") ?? ""), String(formData.get("password") ?? ""));
  if (!res.ok) return { error: res.error };
  redirect("/admin/news");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

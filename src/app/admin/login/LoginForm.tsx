"use client";
import { useActionState } from "react";
import { loginAction } from "../actions";

const input = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base outline-none focus:border-amber-400/60";

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {} as { error?: string });
  return (
    <form action={action} className="mx-auto mt-16 max-w-sm space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
      <h1 className="text-center text-xl font-bold">تسجيل دخول المشرف</h1>
      <input name="email" type="email" required autoComplete="username" dir="ltr" placeholder="البريد الإلكتروني" className={input} />
      <input name="password" type="password" required autoComplete="current-password" dir="ltr" placeholder="كلمة المرور" className={input} />
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-amber-400 py-3 font-semibold text-[#050816] hover:bg-amber-300 disabled:opacity-60">
        {pending ? "…" : "دخول"}
      </button>
    </form>
  );
}

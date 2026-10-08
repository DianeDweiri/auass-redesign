"use client";
import { useEffect, useRef, useState } from "react";
import RichText from "./RichText";

type Msg = { role: "user" | "bot"; text: string };

const tidy = (t: string) =>
  t.replace(/^#{1,6}\s*/gm, "").replace(/^\s*[*•]\s+/gm, "- ").replace(/^\s*-{3,}\s*$/gm, "");

export default function AstroAssistant({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const starters = ar
    ? ["ما الفرق بين الكسوف والخسوف؟", "كيف يُحدَّد بدء الشهر القمري؟", "ما أفضل تطبيقات الفلك للمبتدئين؟"]
    : ["What is the difference between a solar and a lunar eclipse?", "How is the start of a lunar month determined?", "Which astronomy apps are best for beginners?"];

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  const ask = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    setMsgs((m) => [...m, { role: "user", text: question }]);
    setQ("");
    setBusy(true);
    let reply = "";
    try {
      const r = await fetch("/api/astro-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, locale }),
      });
      const d = await r.json().catch(() => null);
      if (r.status === 429) reply = ar ? "طلبات كثيرة في وقت قصير. انتظر دقيقة ثم حاول مجددًا." : "Too many requests. Please wait a minute and try again.";
      else if (!r.ok || !d?.answer) throw new Error("bad response");
      else reply = d.answer;
    } catch {
      reply = ar ? "عذرًا، تعذر الحصول على إجابة الآن. حاول مرة أخرى بعد قليل." : "Sorry, I couldn't get an answer right now. Please try again shortly.";
    }
    setMsgs((m) => [...m, { role: "bot", text: reply }]);
    setBusy(false);
  };

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
      <div
        ref={box}
        aria-live="polite"
        className="flex h-[22rem] flex-col gap-3 overflow-y-auto overscroll-contain p-3 sm:h-[26rem] sm:p-5"
      >
        {msgs.length === 0 && (
          <div className="m-auto w-full max-w-md text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-amber-400/15 text-2xl text-amber-300">✦</div>
            <p className="mb-4 text-sm text-gray-300">
              {ar ? "أهلًا! اسألني عن الفلك والفضاء." : "Hi! Ask me about astronomy and space."}
            </p>
            <div className="flex flex-col gap-2">
              {starters.map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="rounded-xl border border-white/10 px-3 py-2.5 text-start text-sm text-gray-200 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="max-w-[85%] self-end break-words rounded-2xl bg-amber-400 px-4 py-2.5 text-sm font-medium text-[#050816]">
              {m.text}
            </div>
          ) : (
            <div key={i} className="max-w-[92%] self-start break-words rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <RichText text={tidy(m.text)} className="text-sm leading-7 text-gray-200" />
            </div>
          )
        )}

        {busy && (
          <div className="flex gap-1.5 self-start rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3" aria-label={ar ? "جارٍ الكتابة" : "Thinking"}>
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300 [animation-delay:150ms]" />
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300 [animation-delay:300ms]" />
          </div>
        )}
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) ask(q); }}
            maxLength={500}
            enterKeyHint="send"
            placeholder={ar ? "اسأل عن أي معلومة فلكية…" : "Ask about astronomy…"}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base outline-none placeholder:text-gray-500 focus:border-amber-400/60"
          />
          <button
            onClick={() => ask(q)}
            disabled={busy || !q.trim()}
            className="shrink-0 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-[#050816] transition hover:bg-amber-300 disabled:opacity-50"
          >
            {ar ? "إرسال" : "Send"}
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-gray-500">
          {ar ? "قد تحتوي الإجابات على أخطاء، تحقق من المعلومات المهمة." : "Answers may contain mistakes. Please verify anything important."}
        </p>
      </div>
    </div>
  );
}

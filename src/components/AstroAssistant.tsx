"use client";

import { useState } from "react";
import { Sparkles, Send } from "lucide-react";

export default function AstroAssistant({ locale }: { locale: string }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestedAr = ["ما هو الكسوف الكلي للشمس؟", "اقترح تطبيقًا لرصد النجوم", "كم عمر الكون؟"];
  const suggestedEn = ["What is a total solar eclipse?", "Suggest a stargazing app", "How old is the universe?"];
  const suggested = locale === "ar" ? suggestedAr : suggestedEn;

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch("/api/astro-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, locale }),
      });
      const data = await res.json();
      setAnswer(data.answer ?? (locale === "ar" ? "حدث خطأ، حاول مجددًا." : "Something went wrong, please try again."));
    } catch {
      setAnswer(locale === "ar" ? "حدث خطأ، حاول مجددًا." : "Something went wrong, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-blue-500/30 bg-white/5 p-8 shadow-[0_0_40px_rgba(59,130,246,0.15)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
          <Sparkles className="w-5 h-5 text-blue-400" />
        </div>
        <h3 className="font-semibold">{locale === "ar" ? "المساعد الفلكي" : "Astronomy Assistant"}</h3>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask(question)}
          placeholder={locale === "ar" ? "اسأل عن أي معلومة فلكية أو تطبيق..." : "Ask about astronomy or apps..."}
          className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-blue-500/50 outline-none text-sm placeholder:text-gray-500"
        />
        <button
          onClick={() => ask(question)}
          disabled={loading}
          className="px-4 py-3 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-all duration-200 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {suggested.map((s) => (
          <button
            key={s}
            onClick={() => {
              setQuestion(s);
              ask(s);
            }}
            className="text-xs px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-gray-400 hover:text-blue-300 hover:border-blue-500/30 transition-all duration-200"
          >
            {s}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-gray-500">{locale === "ar" ? "جاري التفكير..." : "Thinking..."}</p>}
      {answer && <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{answer}</p>}
    </div>
  );
}

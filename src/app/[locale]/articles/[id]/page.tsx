import { notFound } from "next/navigation";
import { getArticle } from "@/lib/articles";

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const ar = locale === "ar";
  const a = await getArticle(id);
  if (!a) notFound();

  const title = (ar ? a.title_ar : a.title_en) || a.title_ar;
  const body = (ar ? a.content_ar : a.content_en) || a.content_ar || "";

  return (
    <main className="px-4 sm:px-6 py-24 max-w-3xl mx-auto min-h-screen">
      <a href={`/${locale}/articles`} className="text-sm text-amber-300 hover:text-amber-200">
        {ar ? "→ كل المقالات" : "← All articles"}
      </a>
      <h1 className="mt-6 text-3xl md:text-4xl font-bold leading-snug">{title}</h1>
      <p className="mt-4 text-sm text-gray-400">
        {new Date(a.created_at).toLocaleDateString(ar ? "ar-EG" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
        {a.author ? ` · ${a.author}` : ""}
      </p>
      {a.image_url && <img src={a.image_url} alt={title} className="mt-8 w-full rounded-2xl object-cover max-h-[28rem]" />}
      <div className="mt-8 text-gray-300 leading-[2] whitespace-pre-line">{body}</div>
    </main>
  );
}

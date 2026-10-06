import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT_AR = `أنت المساعد الفلكي الرسمي للاتحاد العربي لعلوم الفضاء والفلك (AUASS)، منظمة علمية تأسست عام 1998 ومقرها عمّان، الأردن. مهمتك مساعدة زوار الموقع بمعلومات فلكية موثوقة ومبسطة، والإجابة عن أسئلتهم حول علم الفلك، الفضاء، التطبيقات الفلكية، والتراث العلمي العربي والإسلامي في هذا المجال. أجب بإيجاز ووضوح باللغة العربية الفصحى المبسطة، وكن دقيقًا علميًا. إذا سُئلت عن شيء خارج نطاق الفلك والفضاء، وجّه المستخدم بلطف للموضوع المناسب.`;

const SYSTEM_PROMPT_EN = `You are the official astronomy assistant for the Arab Union for Astronomy and Space Sciences (AUASS), a scientific organization founded in 1998, based in Amman, Jordan. Your role is to help website visitors with reliable, accessible astronomy information, answering questions about astronomy, space, astronomy apps, and Arab/Islamic scientific heritage in this field. Answer concisely and clearly in English, and be scientifically accurate. If asked something outside astronomy and space, gently redirect the user to the appropriate topic.`;

const requestCounts = new Map<string, { count: number; resetTime: number }>();

export async function POST(req: NextRequest) {
  // Rate limiting: 10 requests per minute per IP
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 10;

  const current = requestCounts.get(ip);
  if (current && now < current.resetTime) {
    if (current.count >= maxRequests) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute." },
        { status: 429 }
      );
    }
    current.count++;
  } else {
    requestCounts.set(ip, { count: 1, resetTime: now + windowMs });
  }
  try {
    const { question, locale } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "Missing question" }, { status: 400 });
    }

    const systemPrompt = locale === "ar" ? SYSTEM_PROMPT_AR : SYSTEM_PROMPT_EN;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROK_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
        reasoning_effort: "low",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error:", errText);
      return NextResponse.json({ error: "AI service error" }, { status: 502 });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content ?? "";

    return NextResponse.json({ answer });
  } catch (err) {
    console.error("astro-assistant error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

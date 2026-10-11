const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const dec = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
   .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
   .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);

export const SPAM = new RegExp(
  [
    "viagra", "levitra", "cialis", "kamagra", "tadalafil", "sildenafil", "vardenafil", "dapoxetine", "priligy",
    "finasteride", "propecia", "orlistat", "tramadol", "xanax", "ivermectin", "erectile",
    "casino", "poker", "payday", "porn", "escort service", "online pharmacy", "no prescription",
    "slot machine", "sports betting", "essay writing service",
  ].join("|"),
  "i"
);

// The attack wraps its spam in <span id="random hex"> blocks and also adds <script> code.
export function stripInjected(html) {
  return html
    .replace(/<span\s+id=["'][0-9a-f]{6,12}["'][^>]*>([\s\S]*?)<\/span>/gi, (m, inner) =>
      SPAM.test(inner) || /<a\s/i.test(inner) ? "" : m)
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<script\b[\s\S]*$/i, "");
}

export function plain(html) {
  return dec(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr|figure|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  );
}

// backstop for any spam lines the span rule did not catch
export function cleanText(text) {
  const removed = [];
  const kept = text.split("\n").filter((l) => {
    if (SPAM.test(l)) { removed.push(l.trim()); return false; }
    return true;
  });
  return { text: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim(), removed };
}

// junk only when nothing real is left: no text, no image/video/file, or the title is spam
export function assessPost(title, html) {
  const h = stripInjected(html);
  const hasMedia = /<(img|iframe|video|audio)\b/i.test(h) || /href=["'][^"']+\.(pdf|docx?|pptx?|xlsx?|zip)/i.test(h);
  const lines = plain(h).split("\n").map((l) => l.trim()).filter(Boolean);
  const bad = lines.filter((l) => SPAM.test(l));
  const rest = lines.filter((l) => !SPAM.test(l)).join("").replace(/\s/g, "").length;
  const junk = SPAM.test(title) || (bad.length > 0 && rest < 60 && !hasMedia);
  return { removed: bad, junk };
}

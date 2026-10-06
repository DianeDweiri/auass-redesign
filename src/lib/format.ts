export function fmtDate(d: string | null | undefined, locale: string) {
  if (!d) return "";
  return new Date(d).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
}

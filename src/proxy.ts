import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import legacyData from "./data/legacy-redirects.json";

type Legacy = { bySlug: Record<string, string>; byId: Record<string, string>; pages: Record<string, string> };
const legacy = legacyData as unknown as Legacy;
const intl = createMiddleware(routing);
const LOCALES = new Set<string>(routing.locales);

// old WordPress address -> new page, or null when the address is not an old one
function legacyTarget(req: NextRequest): string | null {
  const { pathname, searchParams } = req.nextUrl;
  if (pathname === "/") {
    const id = searchParams.get("p") ?? searchParams.get("page_id");
    return id ? (legacy.byId[id] ?? null) : null;
  }
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch {}
  const key = path.replace(/^\/+|\/+$/g, "");
  if (!key) return null;
  const page = legacy.pages[key];
  if (page) return page;
  if (LOCALES.has(key.split("/")[0])) return null;
  return legacy.bySlug[key] ?? null;
}

export default function proxy(req: NextRequest) {
  const target = legacyTarget(req);
  if (target && target.split("?")[0] !== req.nextUrl.pathname) return NextResponse.redirect(new URL(target, req.url), 301);
  return intl(req);
}

export const config = {
  matcher: ["/((?!api|_next|admin|.*\\..*).*)"],
};

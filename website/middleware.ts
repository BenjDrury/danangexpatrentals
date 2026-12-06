import { NextResponse, type NextRequest } from "next/server";
import { syncSharedAuth } from "@/lib/supabase/auth-proxy";

const LANG_COOKIE = "lang";

/**
 * UI language: an explicit `?lang=vi|en` wins, then an existing cookie, then
 * Vietnamese by default for visitors in Vietnam (Vercel geo header).
 */
function resolveLangToSet(request: NextRequest): "vi" | "en" | null {
  const q = request.nextUrl.searchParams.get("lang");
  if (q === "vi" || q === "en") return q;
  if (request.cookies.get(LANG_COOKIE)) return null;
  if (request.headers.get("x-vercel-ip-country") === "VN") return "vi";
  return null;
}

export async function middleware(request: NextRequest) {
  const response: NextResponse = await syncSharedAuth(request);
  const lang = resolveLangToSet(request);
  if (lang) {
    response.cookies.set(LANG_COOKIE, lang, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_next/data|favicon.ico|robots.txt|sitemap|ingest|api/requests|api/listings|openapi.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|woff2?)$).*)",
  ],
};

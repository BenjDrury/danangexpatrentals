import { NextResponse, type NextRequest } from "next/server";
import { renterClient, type CookieToSet } from "@/lib/renter/client";
import { RENTER_COOKIE_MAX_AGE, RENTER_HINT_COOKIE, hasRenterCookie } from "@/lib/renter/constants";
import { LANG_COOKIE, pathLang } from "@/lib/i18n";
import { syncSharedAuth } from "@/lib/supabase/auth-proxy";


/**
 * UI language: an explicit `?lang=vi|en` wins, then the visitor's earlier choice, then a /vi address or a
 * Vietnamese browser. Not the country: most visitors in Vietnam are foreigners who want English.
 */
function resolveLangToSet(request: NextRequest): "vi" | "en" | null {
  const q = request.nextUrl.searchParams.get("lang");
  if (q === "vi" || q === "en") return q;
  if (request.cookies.get(LANG_COOKIE)) return null;
  if (pathLang(request.nextUrl.pathname) === "vi") return "vi";
  if (/^vi\b/i.test(request.headers.get("accept-language") ?? "")) return "vi";
  return null;
}

/**
 * Keeps the renter session fresh on the pages that read it. Server components cannot store the new
 * tokens themselves. Returns the cookies to send back; the request already carries them.
 */
async function refreshRenterSession(request: NextRequest): Promise<CookieToSet[]> {
  const path = request.nextUrl.pathname;
  if (path !== "/my-requests" && path !== "/sign-in" && !/^\/(messages|api\/chats)(\/|$)/.test(path)) return [];
  const hinted = Boolean(request.cookies.get(RENTER_HINT_COOKIE));
  if (!hasRenterCookie(request.cookies.getAll())) {
    return hinted ? [{ name: RENTER_HINT_COOKIE, value: "", options: { path: "/", maxAge: 0 } }] : [];
  }
  const out: CookieToSet[] = [];
  try {
    const supabase = renterClient({
      getAll: () => request.cookies.getAll(),
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        out.push(...toSet);
      },
    });
    const { data } = await supabase.auth.getSession();
    const signedIn = Boolean(data.session);
    if (signedIn !== hinted) {
      out.push({
        name: RENTER_HINT_COOKIE,
        value: signedIn ? "1" : "",
        options: { path: "/", sameSite: "lax", maxAge: signedIn ? RENTER_COOKIE_MAX_AGE : 0 },
      });
    }
  } catch {
    /* the page checks the session itself */
  }
  return out;
}

export async function middleware(request: NextRequest) {
  const renterCookies = await refreshRenterSession(request);
  const response: NextResponse = await syncSharedAuth(request);
  renterCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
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
    "/((?!_next/static|_next/image|_next/data|favicon.ico|robots.txt|sitemap|ingest|api/requests|api/listings|mcp$|openapi.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|woff2?)$).*)",
  ],
};

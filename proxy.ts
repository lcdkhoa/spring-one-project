import createMiddleware from "next-intl/middleware";
import { routing } from "./src/i18n/routing";
import { type NextRequest, NextResponse } from "next/server";

const intlMiddleware = createMiddleware(routing);

/** Routes only accessible by non-admin authenticated users */
const CUSTOMER_ONLY_ROUTES = ["/cart", "/checkout", "/orders"];

/** Routes only accessible by admin users */
const ADMIN_ONLY_ROUTES = [
  "/products/management",
  "/orders/management",
  "/promotions/management",
];

/** Supported locales - must match routing.ts */
const LOCALES = ["vi", "en"];

/** Strips the locale prefix from a pathname (handles "as-needed" prefix strategy) */
function stripLocale(pathname: string): string {
  for (const locale of LOCALES) {
    if (pathname.startsWith(`/${locale}/`)) {
      return pathname.slice(`/${locale}`.length);
    }
    if (pathname === `/${locale}`) {
      return "/";
    }
  }
  return pathname;
}

/** Decodes the JWT payload without signature verification (edge-compatible).
 *  Security is enforced at the API route layer; this is only for UI routing. */
function decodeJwtPayload(token: string): { roleCode?: string } | null {
  try {
    const base64 = token.split(".")[1];
    if (!base64) return null;
    // atob is available in the edge runtime
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const cleanPath = stripLocale(pathname);

  const token = req.cookies.get("token")?.value;
  const payload = token ? decodeJwtPayload(token) : null;
  const isAuthenticated = !!payload;
  const isAdmin = payload?.roleCode === "admin";

  const isAdminRoute = ADMIN_ONLY_ROUTES.some((r) => cleanPath.startsWith(r));
  // Customer-only: match /orders, /orders/:id etc., but exclude admin sub-routes like /orders/management
  const isCustomerOnlyRoute =
    !isAdminRoute &&
    CUSTOMER_ONLY_ROUTES.some(
      (r) => cleanPath === r || cleanPath.startsWith(`${r}/`)
    );

  const url = req.nextUrl.clone();

  // Admin trying to access customer-only pages → redirect to home
  if (isAuthenticated && isAdmin && isCustomerOnlyRoute) {
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // Unauthenticated user trying to access protected customer pages → redirect to login
  if (!isAuthenticated && isCustomerOnlyRoute) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Non-admin trying to access admin pages → redirect appropriately
  if (isAdminRoute) {
    if (!isAuthenticated) {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    if (!isAdmin) {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  // Match all paths except Next.js internals, static assets, and API routes
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

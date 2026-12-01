import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readSessionToken } from "@/lib/auth/session-cookie";

export const AUTH_COOKIE_NAME = "sb-access-token";

// Rotas que exigem autenticação
const PROTECTED_ROUTES = [
  "/schedule",
  "/payment",
  "/history",
  "/profile",
  "/chats",
  "/addresses",
  "/profile/settings",
  "/profile/edit",
  "/favorites",
  "/store",
  "/store/store-profile",
  "/store/employees",
  "/store/store-positions",
  "/store/store-settings",
  "/provider",
  "/register/provider",
  "/create-store",
  "/store/store-scheduling",
  "/reschedule",
  "/refund-confirmation",
  "/cancelled",
  "/delay-resolution",
  "/admin",
];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => {
    // Casamento exato ou sub-rotas (ex: /profile/settings ou /chats/123)
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

function isTokenUsable(token: string | null | undefined): token is string {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1]!.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isAdminRoute(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

const STORE_ONBOARDING_ROUTES = [
  "/provider/create-store",
  "/provider/basic-informations",
  "/provider/enterprise-infos",
  "/provider/attendance-area",
  "/provider/store-description",
  "/provider/enterprise-photos",
  "/register/provider",
];

function isProviderOrStoreRoute(pathname: string): boolean {
  if (
    STORE_ONBOARDING_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    return false;
  }
  return (
    pathname === "/provider" ||
    pathname.startsWith("/provider/") ||
    pathname === "/store" ||
    pathname.startsWith("/store/")
  );
}

interface AuthMeResponse {
  role?: string;
  isProvider?: boolean;
  isPlatformAdmin?: boolean;
}

async function fetchAuthMe(token: string): Promise<{ status: number; data: AuthMeResponse | null }> {
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/$/, "");
  if (!baseUrl) {
    return { status: 0, data: null };
  }
  const url = baseUrl.endsWith("/api/v1") ? `${baseUrl}/auth/me` : `${baseUrl}/api/v1/auth/me`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!res.ok) {
      return { status: res.status, data: null };
    }
    const data = (await res.json()) as AuthMeResponse;
    return { status: res.status, data };
  } catch {
    return { status: 0, data: null };
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const rawToken = readSessionToken(request.cookies.getAll());
  const token = isTokenUsable(rawToken) ? rawToken : null;

  if (isProtectedRoute(pathname)) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    const needsAdmin = isAdminRoute(pathname);
    const needsProvider = isProviderOrStoreRoute(pathname);

    if (needsAdmin || needsProvider) {
      const { status, data } = await fetchAuthMe(token);
      if (status === 401) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", `${pathname}${search}`);
        return NextResponse.redirect(loginUrl);
      }
      if (data) {
        const isAdmin =
          Boolean(data.isPlatformAdmin) ||
          data.role === "ADMIN" ||
          data.role === "platform_admin";
        const isProvider = Boolean(data.isProvider) || isAdmin;

        if (needsAdmin && !isAdmin) {
          return NextResponse.redirect(new URL("/home", request.url));
        }
        if (needsProvider && !isProvider) {
          return NextResponse.redirect(new URL("/home", request.url));
        }
      }
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("Authorization", `Bearer ${token}`);
    requestHeaders.set("apikey", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "mock-anon-key");
    requestHeaders.set("x-supabase-auth", "verified-cookie");

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Intercepta todas as rotas exceto:
     * - _next/static (arquivos estáticos)
     * - _next/image (otimização de imagens)
     * - favicon.ico, imagens públicas (svg, png, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

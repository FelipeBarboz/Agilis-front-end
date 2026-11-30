import type { NextRequest } from "next/server";

export const AUTH_COOKIE_NAME = "sb-access-token";
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Garante que requisições de mutação da sessão BFF venham da mesma origem.
 */
export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Valida estrutura básica (header.payload.signature) e expiração (exp) do JWT.
 * Retorna o maxAge restante em segundos, ou null se o token for inválido/expirado.
 */
export function getValidTokenMaxAge(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(Buffer.from(padded, "base64").toString("utf-8")) as {
      exp?: unknown;
    };

    if (typeof payload.exp === "number") {
      const remaining = Math.floor(payload.exp - Date.now() / 1000);
      if (remaining <= 0) return null;
      return remaining;
    }

    return DEFAULT_MAX_AGE_SECONDS;
  } catch {
    return null;
  }
}

export function authCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

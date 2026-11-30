import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
  getValidTokenMaxAge,
  isSameOriginRequest,
} from "@/lib/auth/bff-session";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  }

  let body: { accessToken?: unknown };
  try {
    body = (await request.json()) as { accessToken?: unknown };
  } catch {
    return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
  }

  const accessToken = typeof body.accessToken === "string" ? body.accessToken.trim() : "";
  if (!accessToken) {
    return NextResponse.json({ error: "Token ausente." }, { status: 400 });
  }

  const maxAge = getValidTokenMaxAge(accessToken);
  if (maxAge === null) {
    return NextResponse.json({ error: "Token inválido ou expirado." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE_NAME, accessToken, authCookieOptions(maxAge));
  return response;
}

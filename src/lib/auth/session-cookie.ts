export interface AuthCookie {
  name: string;
  value: string;
}

const DIRECT_COOKIE = "sb-access-token";
const CHUNKED_SESSION = /^(sb-.+-auth-token)\.(\d+)$/;
const SESSION_COOKIE = /^sb-.+-auth-token$/;

/**
 * Lê o token de sessão dos cookies sem confiar apenas na presença de um cookie.
 * Cookies chunked do Supabase são remontados antes da leitura.
 */
export function readSessionToken(cookies: readonly AuthCookie[]): string | null {
  const direct = cookies.find((c) => c.name === DIRECT_COOKIE)?.value;
  if (direct && direct.length > 5) return direct;

  const chunks = new Map<string, Map<number, string>>();
  const whole = new Map<string, string>();

  for (const { name, value } of cookies) {
    if (SESSION_COOKIE.test(name)) {
      whole.set(name, value);
      continue;
    }
    const match = CHUNKED_SESSION.exec(name);
    if (!match?.[1] || !match[2]) continue;
    const base = match[1];
    const index = match[2];
    const group = chunks.get(base) ?? new Map<number, string>();
    group.set(Number(index), value);
    chunks.set(base, group);
  }

  const values = [
    ...whole.values(),
    ...[...chunks.values()].map((group) =>
      [...group.entries()]
        .sort(([a], [b]) => a - b)
        .map(([, value]) => value)
        .join("")
    ),
  ];

  for (const value of values) {
    if (!value) continue;
    try {
      const parsed = JSON.parse(value) as Record<string, unknown>;
      if (
        typeof parsed.access_token !== "string" ||
        parsed.access_token.length === 0 ||
        typeof parsed.expires_at !== "number" ||
        parsed.expires_at <= Date.now() / 1000
      ) {
        continue;
      }
      return parsed.access_token;
    } catch {
      // Cookie corrompido ou parcial: não autentica.
    }
  }

  return null;
}

export function hasUsableSession(cookies: readonly AuthCookie[]): boolean {
  return readSessionToken(cookies) !== null;
}

const DEFAULT_REDIRECT = "/home";

/**
 * Aceita apenas caminhos absolutos do próprio site.
 * URLs externas, protocol-relative (`//host`) e backslashes são descartados.
 */
export function safeRedirectPath(value: string | null | undefined): string {
  const candidate = value?.trim();
  if (
    !candidate ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    /^\/[a-zA-Z][a-zA-Z\d+.-]*:/.test(candidate)
  ) {
    return DEFAULT_REDIRECT;
  }
  return candidate;
}

/**
 * Só uma sessão válida do Supabase autentica o usuário.
 * Um token salvo sozinho pode ser antigo e não deve abrir rotas protegidas.
 */
export function trustedAuthState(
  sessionUser: unknown,
  _storedToken: string | null | undefined
): { authenticated: boolean; keepStoredToken: boolean } {
  if (sessionUser) {
    return { authenticated: true, keepStoredToken: true };
  }
  return { authenticated: false, keepStoredToken: false };
}

/** Detecta login, logout ou troca de conta para invalidar caches por usuário. */
export function isDifferentAccount(
  previousUserId: string | null,
  currentUserId: string | null | undefined
): boolean {
  return (previousUserId ?? null) !== (currentUserId ?? null);
}

/** Um 401 do backend invalida a sessão local; outros status não. */
export function shouldClearSessionOnStatus(status: number): boolean {
  return status === 401;
}

/** O token da sessão atual sempre substitui um token salvo possivelmente antigo. */
export function resolveAuthToken(
  storedToken: string | null | undefined,
  sessionToken: string | null | undefined
): string | null {
  const session = sessionToken?.trim();
  if (session) return session;
  const stored = storedToken?.trim();
  return stored && stored.length > 0 ? stored : null;
}

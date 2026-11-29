export interface StoredUserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  cpf: string | null;
  avatarUrl: string | null;
  role?: string;
  createdAt?: string;
}

export const AUTH_COOKIE_NAME = "sb-access-token";
export const AUTH_USER_COOKIE_NAME = "sb-user";

/**
 * Sincroniza o token JWT com o cookie HttpOnly no servidor via BFF.
 */
export async function syncServerSession(token: string): Promise<boolean> {
  if (typeof window === "undefined" || !token || token.length <= 5) {
    return false;
  }
  try {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: token }),
      credentials: "same-origin",
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Limpa o cookie HttpOnly da sessão no servidor via BFF.
 */
export async function clearServerSession(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {}
}

/**
 * O JWT é armazenado exclusivamente em cookie HttpOnly e não é acessível via JS no client.
 */
export function getStoredToken(): string | null {
  return null;
}

/**
 * Retorna os dados não-sensíveis do usuário armazenados em cache (localStorage ou cookie sb-user).
 */
export function getStoredUser(): StoredUserProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const local = localStorage.getItem(AUTH_USER_COOKIE_NAME);
    if (local) {
      const parsed = JSON.parse(local) as Record<string, unknown>;
      if (parsed && (parsed.id || parsed.email)) {
        return {
          id: typeof parsed.id === "string" && parsed.id ? parsed.id : "user",
          name: typeof parsed.name === "string" && parsed.name ? parsed.name : "Usuário",
          email: typeof parsed.email === "string" ? parsed.email : "",
          phone: typeof parsed.phone === "string" ? parsed.phone : null,
          cpf: typeof parsed.cpf === "string" ? parsed.cpf : null,
          avatarUrl: typeof parsed.avatarUrl === "string" ? parsed.avatarUrl : null,
          role: typeof parsed.role === "string" ? parsed.role : "Cliente",
          createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : undefined,
        };
      }
    }
  } catch {}

  try {
    const cookieMatch = /(?:^|;\s*)sb-user=([^;]*)/.exec(document.cookie);
    if (cookieMatch?.[1]) {
      const parsed = JSON.parse(decodeURIComponent(cookieMatch[1])) as Record<string, unknown>;
      if (parsed && (parsed.id || parsed.email)) {
        return {
          id: typeof parsed.id === "string" && parsed.id ? parsed.id : "user",
          name: typeof parsed.name === "string" && parsed.name ? parsed.name : "Usuário",
          email: typeof parsed.email === "string" ? parsed.email : "",
          phone: typeof parsed.phone === "string" ? parsed.phone : null,
          cpf: typeof parsed.cpf === "string" ? parsed.cpf : null,
          avatarUrl: typeof parsed.avatarUrl === "string" ? parsed.avatarUrl : null,
          role: typeof parsed.role === "string" ? parsed.role : "Cliente",
          createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : undefined,
        };
      }
    }
  } catch {}

  return null;
}

/**
 * Salva apenas o perfil não-sensível no storage do cliente e envia o JWT para o cookie HttpOnly no BFF.
 */
export function saveStoredSession(token: string, user: StoredUserProfile): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem(AUTH_COOKIE_NAME);

    if (token) {
      void syncServerSession(token);
    }

    if (user) {
      localStorage.setItem(AUTH_USER_COOKIE_NAME, JSON.stringify(user));
      const maxAge = 60 * 60 * 24 * 7;
      document.cookie = `${AUTH_USER_COOKIE_NAME}=${encodeURIComponent(JSON.stringify(user))}; path=/; max-age=${maxAge}; SameSite=Lax`;
    }

    window.dispatchEvent(new Event("auth-change"));
  } catch (err) {
    console.warn("[Auth] Erro ao salvar sessão no storage:", err);
  }
}

/**
 * Limpa o perfil e encerra a sessão HttpOnly no servidor.
 */
export function clearStoredSession(): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem(AUTH_COOKIE_NAME);
    localStorage.removeItem(AUTH_USER_COOKIE_NAME);
    document.cookie = `${AUTH_USER_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    void clearServerSession();
    window.dispatchEvent(new Event("auth-change"));
  } catch (err) {
    console.warn("[Auth] Erro ao limpar sessão do storage:", err);
  }
}

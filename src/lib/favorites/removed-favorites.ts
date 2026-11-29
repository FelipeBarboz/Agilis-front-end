/**
 * Mitigação temporária para o DELETE /favorites/{serviceId} que responde 500
 * sem apagar o registro no backend. Enquanto o backend não é corrigido, o ID
 * fica suprimido neste navegador para que o GET não traga o favorito de volta.
 *
 * A supressão é limpa ao trocar de conta/sair e ao favoritar novamente.
 */

export const REMOVED_FAVORITES_KEY = "agilis:removed-favorites";

interface ReadableStorage {
  getItem(key: string): string | null;
}

interface WritableStorage extends ReadableStorage {
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): WritableStorage | null {
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

export function readRemovedFavoriteIds(
  storage: ReadableStorage | null = defaultStorage()
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(REMOVED_FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && id.length > 0))];
  } catch {
    return [];
  }
}

function writeRemovedFavoriteIds(
  ids: string[],
  storage: WritableStorage | null
): void {
  if (!storage) return;
  try {
    storage.setItem(REMOVED_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // localStorage pode estar indisponível em modo privado.
  }
}

export function markFavoriteRemoved(
  serviceId: string,
  storage: WritableStorage | null = defaultStorage()
): void {
  const cleanId = serviceId?.trim();
  if (!cleanId || !storage) return;
  const ids = readRemovedFavoriteIds(storage);
  if (ids.includes(cleanId)) return;
  writeRemovedFavoriteIds([...ids, cleanId], storage);
}

export function unmarkFavoriteRemoved(
  serviceId: string,
  storage: WritableStorage | null = defaultStorage()
): void {
  if (!serviceId || !storage) return;
  writeRemovedFavoriteIds(
    readRemovedFavoriteIds(storage).filter((id) => id !== serviceId),
    storage
  );
}

export function clearRemovedFavorites(
  storage: WritableStorage | null = defaultStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(REMOVED_FAVORITES_KEY);
  } catch {
    // localStorage pode estar indisponível em modo privado.
  }
}

/** Erros 5xx são a falha conhecida do backend; demais erros não são suprimidos. */
export function shouldKeepFavoriteRemovedOnError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" && status >= 500 && status < 600;
}

/** O registro continua no banco após o 500, então o POST devolve 422 ao re-favoritar. */
export function shouldTreatAlreadyFavoriteAsSuccess(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as { status?: unknown; message?: unknown };
  if (record.status !== 422 || typeof record.message !== "string") return false;
  return /já favoritado/i.test(record.message);
}

/** A primeira leitura da página não é troca de conta; não pode apagar a supressão. */
export function shouldClearRemovedFavoritesOnOwnerChange(
  previousOwner: string | null,
  currentOwner: string | null
): boolean {
  return previousOwner !== null && previousOwner !== currentOwner;
}

type FavoriteLike = { id: string; serviceId?: string };

export function filterRemovedFavorites<T extends FavoriteLike>(
  items: readonly T[],
  removedIds: readonly string[]
): T[] {
  const removed = new Set(removedIds);
  return items.filter((item) => !removed.has(item.serviceId ?? item.id));
}

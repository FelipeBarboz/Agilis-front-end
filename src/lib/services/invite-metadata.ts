/**
 * Transporte opcional do cargo personalizado até a tela que valida o convite.
 * O código do convite continua sendo a única fonte da chamada ao backend:
 * estes metadados apenas evitam que o título personalizado vire "Administrador"
 * enquanto o backend não devolve as informações do cargo.
 */

export interface InvitePositionMetadata {
  positionId?: string;
  positionTitle?: string;
  positionPermissions?: string[];
}

type InviteWithOptionalPosition = {
  positionId?: string | null;
  positionTitle?: string | null;
  positionPermissions?: string[] | null;
};

const storageKey = (code: string) => `agilis:invite-position:${code}`;

function optional(value: string | null): string | undefined {
  return value && value.length > 0 ? value : undefined;
}

function emptyMetadata(): InvitePositionMetadata {
  return {
    positionId: undefined,
    positionTitle: undefined,
    positionPermissions: undefined,
  };
}

export function inviteUrlWithPosition(
  url: string,
  metadata: InvitePositionMetadata
): string {
  const params = new URLSearchParams();
  if (metadata.positionId) params.set("positionId", metadata.positionId);
  if (metadata.positionTitle) {
    params.set("positionTitle", metadata.positionTitle);
  }
  if (metadata.positionPermissions?.length) {
    params.set("positionPermissions", metadata.positionPermissions.join(","));
  }

  const query = params.toString();
  if (!query) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${query}`;
}

export function invitePositionFromSearch(search: string): InvitePositionMetadata {
  if (!search || search === "?") return emptyMetadata();

  const params = new URLSearchParams(search);
  const permissions = params.get("positionPermissions");
  return {
    positionId: optional(params.get("positionId")),
    positionTitle: optional(params.get("positionTitle")),
    positionPermissions: permissions
      ? permissions.split(",").map((item) => item.trim()).filter(Boolean)
      : undefined,
  };
}

/** O que o backend devolve sempre tem prioridade sobre o transporte opcional. */
export function withInviteMetadata<T extends object>(
  invite: T,
  metadata: InvitePositionMetadata
): T & InvitePositionMetadata {
  const current = invite as InviteWithOptionalPosition;
  return {
    ...invite,
    positionId: current.positionId ?? metadata.positionId,
    positionTitle: current.positionTitle ?? metadata.positionTitle,
    positionPermissions:
      current.positionPermissions ?? metadata.positionPermissions,
  };
}

interface ReadableStorage {
  getItem(key: string): string | null;
}

interface WritableStorage extends ReadableStorage {
  setItem(key: string, value: string): void;
}

function defaultStorage(): WritableStorage | null {
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

export function saveInvitePosition(
  code: string,
  metadata: InvitePositionMetadata,
  storage: WritableStorage | null = defaultStorage()
): void {
  if (!code || !storage) return;
  try {
    storage.setItem(storageKey(code), JSON.stringify(metadata));
  } catch {
    // localStorage pode estar indisponível em modo privado.
  }
}

export function readInvitePosition(
  code: string,
  storage: ReadableStorage | null = defaultStorage()
): InvitePositionMetadata {
  if (!code || !storage) return emptyMetadata();
  try {
    const raw = storage.getItem(storageKey(code));
    if (!raw) return emptyMetadata();
    const parsed = JSON.parse(raw) as InvitePositionMetadata | null;
    if (!parsed || typeof parsed !== "object") return emptyMetadata();
    return {
      positionId:
        typeof parsed.positionId === "string" ? parsed.positionId : undefined,
      positionTitle:
        typeof parsed.positionTitle === "string"
          ? parsed.positionTitle
          : undefined,
      positionPermissions: Array.isArray(parsed.positionPermissions)
        ? parsed.positionPermissions.filter(
            (item): item is string => typeof item === "string"
          )
        : undefined,
    };
  } catch {
    return emptyMetadata();
  }
}

const storePositionKey = (storeId: string) => `agilis:store-position:${storeId}`;

export function saveAcceptedStorePosition(
  storeId: string,
  metadata: InvitePositionMetadata,
  storage: WritableStorage | null = defaultStorage()
): void {
  if (!storeId || !storage) return;
  try {
    storage.setItem(storePositionKey(storeId), JSON.stringify(metadata));
  } catch {
    // localStorage pode estar indisponível em modo privado.
  }
}

export function readAcceptedStorePosition(
  storeId: string,
  storage: ReadableStorage | null = defaultStorage()
): InvitePositionMetadata {
  if (!storeId || !storage) return emptyMetadata();
  try {
    const raw = storage.getItem(storePositionKey(storeId));
    if (!raw) return emptyMetadata();
    const parsed = JSON.parse(raw) as InvitePositionMetadata | null;
    if (!parsed || typeof parsed !== "object") return emptyMetadata();
    return {
      positionId:
        typeof parsed.positionId === "string" ? parsed.positionId : undefined,
      positionTitle:
        typeof parsed.positionTitle === "string"
          ? parsed.positionTitle
          : undefined,
      positionPermissions: Array.isArray(parsed.positionPermissions)
        ? parsed.positionPermissions.filter(
            (item): item is string => typeof item === "string"
          )
        : undefined,
    };
  } catch {
    return emptyMetadata();
  }
}

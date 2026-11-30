import type { InviteRole } from "./store-invites-service";

/** Inclui o cargo personalizado quando ele existe, sem quebrar convites genéricos. */
export function createInviteRequestBody({
  role,
  positionId,
  expirationDays = 7,
  maxUses = 10,
}: {
  role: InviteRole;
  positionId?: string;
  expirationDays?: number;
  maxUses?: number;
}): Record<string, string | number> {
  return {
    role,
    ...(positionId ? { positionId } : {}),
    expirationDays,
    maxUses,
  };
}

/** Backends antigos rejeitam o campo novo com 400; o convite legado continua válido. */
export function shouldRetryInviteWithoutPosition(
  status: number | undefined,
  hasPositionId: boolean
): boolean {
  return hasPositionId && status === 400;
}

type InviteWithPosition = {
  role: string;
  positionTitle?: string | null;
  positionPermissions?: string[] | null;
};

/** Usa os metadados do cargo devolvidos pelo backend; mantém o fallback atual se não houver. */
export function invitePositionDisplay(
  invite: InviteWithPosition,
  fallback: { title: string; permissions: string[] }
): { title: string; permissions: string[] } {
  const title = invite.positionTitle?.trim();
  const permissions = Array.isArray(invite.positionPermissions)
    ? invite.positionPermissions.filter(
        (permission): permission is string =>
          typeof permission === "string" && permission.trim().length > 0
      )
    : [];

  return {
    title: title && title.length > 0 ? title : fallback.title,
    permissions: permissions.length > 0 ? permissions : fallback.permissions,
  };
}

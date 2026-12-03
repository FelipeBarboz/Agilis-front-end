/**
 * Constantes de UI para cargos e permissões da loja.
 * Essas definições são locais (não vêm do backend) e usadas
 * para exibir labels, descrições e permissões na interface.
 */

export type PermissionId =
  | "manage_appointments"
  | "access_chats"
  | "access_reports"
  | "store_settings";

export interface PermissionDefinition {
  id: PermissionId;
  label: string;
  description: string;
}

export const STORE_PERMISSIONS: PermissionDefinition[] = [
  {
    id: "manage_appointments",
    label: "Gerenciar atendimentos",
    description:
      "Permite criar, editar, remarcar e cancelar agendamentos de clientes.",
  },
  {
    id: "access_chats",
    label: "Acessar chats e mensagens",
    description:
      "Permite visualizar conversas e responder aos clientes no chat.",
  },
  {
    id: "access_reports",
    label: "Relatórios e métricas",
    description:
      "Visualizar relatórios financeiros, faturamento e desempenho da loja.",
  },
  {
    id: "store_settings",
    label: "Configurações da loja",
    description:
      "Acesso total para editar perfil público, logotipo e serviços da loja.",
  },
];

export interface RoleDefinition {
  id: string;
  /** Role key usado pelo backend: "OWNER" | "ADMIN" | "EMPLOYEE" */
  apiRole: "OWNER" | "ADMIN" | "EMPLOYEE";
  title: string;
  description: string;
  permissions: PermissionId[];
}

/** Mapeamento fixo de papéis do backend → labels e permissões da UI */
export const STORE_ROLES: RoleDefinition[] = [
  {
    id: "OWNER",
    apiRole: "OWNER",
    title: "Proprietário",
    description: "Acesso administrativo completo. Não pode ser removido.",
    permissions: [
      "manage_appointments",
      "access_chats",
      "access_reports",
      "store_settings",
    ],
  },
  {
    id: "ADMIN",
    apiRole: "ADMIN",
    title: "Administrador",
    description:
      "Acesso administrativo completo, relatórios financeiros, gestão de agendamentos e controle da equipe.",
    permissions: [
      "manage_appointments",
      "access_chats",
      "access_reports",
      "store_settings",
    ],
  },
  {
    id: "EMPLOYEE",
    apiRole: "EMPLOYEE",
    title: "Funcionário",
    description:
      "Responsável pela execução dos serviços e visualização da agenda.",
    permissions: ["manage_appointments", "access_chats"],
  },
];

export interface StoreAccess {
  isEmployee: boolean;
  permissions: PermissionId[];
  positionTitle: string;
}

/** Acesso é derivado da associação da loja, nunca de query string. */
export function resolveStoreAccess(
  stores: readonly {
    storeId: string;
    role: string;
    positionId?: string | null;
    positionTitle?: string | null;
    canManageBookings?: boolean;
    canAccessChats?: boolean;
    canManageStoreSettings?: boolean;
    canViewReports?: boolean;
  }[],
  storeId: string | null | undefined
): StoreAccess {
  const found = stores.find((store) => store.storeId === storeId);
  if (!found) {
    return {
      isEmployee: true,
      permissions: ["manage_appointments", "access_chats"],
      positionTitle: "Funcionário",
    };
  }

  const role = getRoleDefinition(found.role);
  const hasFlagPermissions =
    typeof found.canManageBookings === "boolean" ||
    typeof found.canAccessChats === "boolean" ||
    typeof found.canManageStoreSettings === "boolean" ||
    typeof found.canViewReports === "boolean";

  return {
    isEmployee: role.apiRole !== "OWNER" && role.apiRole !== "ADMIN",
    permissions: hasFlagPermissions
      ? positionFlagsToPermissions(found)
      : role.permissions,
    positionTitle: found.positionTitle?.trim() || role.title,
  };
}

/** Retorna a definição de cargo para um role do backend */
export function getRoleDefinition(
  apiRole: string
): RoleDefinition {
  const normalized = (apiRole ?? "").toUpperCase();
  return (
    STORE_ROLES.find((r) => r.apiRole === normalized) ?? STORE_ROLES[2]!
  );
}

/** Mantido para retrocompatibilidade com componentes que ainda usam Position */
export interface Position {
  id: string;
  title: string;
  description: string;
  employeeCount: number;
  permissions: PermissionId[];
}

/** Converte flags booleanas de StorePosition para PermissionId[] */
export function positionFlagsToPermissions(pos: {
  canManageBookings?: boolean;
  canAccessChats?: boolean;
  canViewReports?: boolean;
  canManageStoreSettings?: boolean;
}): PermissionId[] {
  const permissions: PermissionId[] = [];
  if (pos.canManageBookings) permissions.push("manage_appointments");
  if (pos.canAccessChats) permissions.push("access_chats");
  if (pos.canViewReports) permissions.push("access_reports");
  if (pos.canManageStoreSettings) permissions.push("store_settings");
  return permissions;
}

/** Modelo de exibição de membro da loja na UI */
export interface StoreEmployeeItem {
  id: string;
  providerId: string;
  name: string;
  email?: string;
  apiRole: "OWNER" | "ADMIN" | "EMPLOYEE";
  positionId?: string;
  roleLabel: string;
  permissions: PermissionId[];
  avatar?: string;
}

/** Lista de cargos selecionáveis ao convidar/editar (exclui OWNER) */
export const SELECTABLE_ROLES: Position[] = [
  {
    id: "ADMIN",
    title: "Administrador",
    description:
      "Acesso administrativo completo, relatórios financeiros e controle da equipe.",
    employeeCount: 0,
    permissions: [
      "manage_appointments",
      "access_chats",
      "access_reports",
      "store_settings",
    ],
  },
  {
    id: "EMPLOYEE",
    title: "Funcionário",
    description:
      "Responsável pela execução dos serviços e visualização da agenda.",
    employeeCount: 0,
    permissions: ["manage_appointments", "access_chats"],
  },
];

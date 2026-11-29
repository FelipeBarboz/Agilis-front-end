/** A role do chat vem da associação com loja, não de um valor fixo "CLIENT". */
export function resolveChatRole({
  hasStoreMembership,
  userRole,
}: {
  hasStoreMembership: boolean;
  userRole?: string | null;
}): "CLIENT" | "PROVIDER" {
  const role = (userRole ?? "").toUpperCase();
  if (
    hasStoreMembership ||
    role.includes("PRESTADOR") ||
    role.includes("PROVIDER") ||
    role.includes("LOJA") ||
    role.includes("STORE")
  ) {
    return "PROVIDER";
  }
  return "CLIENT";
}

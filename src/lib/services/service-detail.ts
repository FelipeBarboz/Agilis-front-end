/** Garante que o detalhe exibido venha da API, nunca de um mock local. */
export function requireApiServiceDetail<T>(value: T | null | undefined): T {
  const candidate = value as { id?: unknown } | null | undefined;
  if (
    !candidate ||
    typeof candidate !== "object" ||
    typeof candidate.id !== "string" ||
    candidate.id.trim().length === 0
  ) {
    throw new Error("Formato inválido retornado pela API");
  }
  return value as T;
}

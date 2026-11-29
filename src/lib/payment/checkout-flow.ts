export interface CheckoutParams {
  bookingId?: string | null;
  id?: string | null;
  serviceId?: string | null;
  scheduledAt?: string | null;
  status?: string | null;
}

export interface SavedCheckoutState {
  bookingId?: string | null;
  serviceId?: string | null;
}

export interface ResolvedCheckout {
  bookingId: string;
  serviceId: string;
  scheduledAt: string;
  error: string | null;
}

/** Preços vindos da URL podem ser "0"; nunca usar `||` com eles. */
export function parsePriceParam(
  raw: string | null | undefined,
  savedPrice: number | null | undefined,
  fallback: number
): number {
  const value = raw?.trim() ? Number(raw) : NaN;
  if (Number.isFinite(value)) return value;
  if (typeof savedPrice === "number" && Number.isFinite(savedPrice)) return savedPrice;
  return fallback;
}

/** Resolve booking/serviço sem confundir payment id com booking id. */
export function resolveCheckoutIdentifiers(
  params: CheckoutParams,
  saved: SavedCheckoutState | null
): ResolvedCheckout {
  const explicitBookingId = params.bookingId?.trim() ?? "";
  const sameService =
    !params.serviceId?.trim() ||
    !saved?.serviceId?.trim() ||
    params.serviceId.trim() === saved.serviceId.trim();
  const savedBookingId = sameService ? saved?.bookingId?.trim() ?? "" : "";
  const bookingId = explicitBookingId || savedBookingId;
  const serviceId = params.serviceId?.trim() ?? "";
  const scheduledAt = params.scheduledAt?.trim() ?? "";

  if (params.status?.trim() && !explicitBookingId) {
    return {
      bookingId: "",
      serviceId,
      scheduledAt,
      error: "Não foi possível identificar o agendamento. Refaça o checkout.",
    };
  }

  if (!bookingId) {
    if (!serviceId) {
      return {
        bookingId,
        serviceId,
        scheduledAt,
        error: "Serviço não identificado. Refaça o checkout.",
      };
    }
    if (!scheduledAt) {
      return {
        bookingId,
        serviceId,
        scheduledAt,
        error: "Data do agendamento não identificada. Refaça o checkout.",
      };
    }
  }

  return { bookingId, serviceId, scheduledAt, error: null };
}

export type StatusRetryDecision = "retry" | "show" | "fail";

/** Após esgotar tentativas, mostra erro em vez de liberar um novo pagamento. */
export function statusRetryDecision({
  status,
  attempt,
  maxAttempts,
  transportError,
}: {
  status: string | null | undefined;
  attempt: number;
  maxAttempts: number;
  transportError: boolean;
}): StatusRetryDecision {
  if (status !== "NOT_CREATED" && !transportError) return "show";
  return attempt < maxAttempts ? "retry" : "fail";
}

export function shouldKeepPolling({
  status,
  elapsedMs,
}: {
  status: string;
  elapsedMs: number;
}): boolean {
  return (
    (status === "PENDING" || status === "IN_PROCESS") && elapsedMs < 120_000
  );
}

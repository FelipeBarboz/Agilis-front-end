type PaymentStatusCode =
  | "NOT_CREATED"
  | "AUTHORIZED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "REFUNDED"
  | "IN_PROCESS"
  | "IN_MEDIATION"
  | "CHARGED_BACK";

const PAYMENT_STATUSES = new Set<PaymentStatusCode>([
  "NOT_CREATED",
  "AUTHORIZED",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
  "REFUNDED",
  "IN_PROCESS",
  "IN_MEDIATION",
  "CHARGED_BACK",
]);

type ParsedPaymentStatus = {
  id: string | null;
  bookingId: string;
  mercadoPagoPaymentId: string | null;
  mercadoPagoPreferenceId: string | null;
  status: PaymentStatusCode;
  bookingStatus?: string | null;
  amount: number;
  paymentMethod: string | null;
  paymentType: string | null;
  paidAt: string | null;
  createdAt: string | null;
};

/**
 * A API pode responder 204, HTML ou JSON inválido em caso de erro.
 * Só aceita respostas que realmente representam um status de pagamento.
 */
export function parsePaymentStatus(value: unknown): ParsedPaymentStatus | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.status !== "string" ||
    !PAYMENT_STATUSES.has(candidate.status as PaymentStatusCode) ||
    typeof candidate.bookingId !== "string"
  ) {
    return null;
  }

  return {
    id: typeof candidate.id === "string" ? candidate.id : null,
    bookingId: candidate.bookingId,
    mercadoPagoPaymentId:
      typeof candidate.mercadoPagoPaymentId === "string"
        ? candidate.mercadoPagoPaymentId
        : null,
    mercadoPagoPreferenceId:
      typeof candidate.mercadoPagoPreferenceId === "string"
        ? candidate.mercadoPagoPreferenceId
        : null,
    status: candidate.status as ParsedPaymentStatus["status"],
    bookingStatus:
      typeof candidate.bookingStatus === "string" ? candidate.bookingStatus : null,
    amount: typeof candidate.amount === "number" ? candidate.amount : 0,
    paymentMethod:
      typeof candidate.paymentMethod === "string" ? candidate.paymentMethod : null,
    paymentType:
      typeof candidate.paymentType === "string" ? candidate.paymentType : null,
    paidAt: typeof candidate.paidAt === "string" ? candidate.paidAt : null,
    createdAt: typeof candidate.createdAt === "string" ? candidate.createdAt : null,
  };
}

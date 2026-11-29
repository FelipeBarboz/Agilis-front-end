interface QueryParams {
  get(name: string): string | null;
}

/**
 * O Checkout Pro devolve o id do pagamento em `payment_id` (ou `paymentId`).
 * `collection_id` é o alias usado em algumas versões do checkout.
 */
export function mercadoPagoPaymentIdFromParams(params: QueryParams): string | null {
  for (const key of ["payment_id", "paymentId", "collection_id"]) {
    const value = params.get(key)?.trim();
    if (value) return value;
  }
  return null;
}

/**
 * O backend usa `payment_id` para sincronizar o pagamento com o Mercado Pago
 * quando a consulta local ainda não foi atualizada pelo webhook.
 */
export function paymentStatusPath(bookingId: string, paymentId?: string | null): string {
  const path = `/api/v1/payments/booking/${encodeURIComponent(bookingId)}`;
  const id = paymentId?.trim();
  return id ? `${path}?payment_id=${encodeURIComponent(id)}` : path;
}

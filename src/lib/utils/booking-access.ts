/**
 * GET /api/v1/bookings/{id} não verifica proprietário. Apenas o detalhe
 * autorizado (/detail) pode ser usado como origem dos dados na interface.
 */
export interface BookingViewInput<T> {
  detail: T | null | undefined;
  /** Presente apenas para documentar que o endpoint simples nunca é admitido. */
  unguarded?: T | null | undefined;
}

export function visibleBooking<T>({ detail }: BookingViewInput<T>): T | null {
  return detail ?? null;
}

export function bookingLoadError(hasDetail: boolean): string | null {
  return hasDetail ? null : "Agendamento não encontrado ou sem acesso.";
}

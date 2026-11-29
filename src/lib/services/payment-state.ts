export const PENDING_PAYMENT_STORAGE_KEY = "agilis:pending-payment";

export interface SavedPaymentState {
  bookingId: string;
  serviceId?: string;
  serviceName: string;
  providerName: string;
  date: string;
  time: string;
  address: string;
  price: number;
  total: number;
}

interface ReadableStorage {
  getItem(key: string): string | null;
}

interface WritableStorage extends ReadableStorage {
  setItem(key: string, value: string): void;
}

function defaultStorage(): WritableStorage | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage;
}

/** Recupera o agendamento criado no retorno do Mercado Pago, se houver. */
export function readPendingPayment(
  storage: ReadableStorage | null = defaultStorage()
): SavedPaymentState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PENDING_PAYMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedPaymentState | null;
    if (!parsed || typeof parsed.bookingId !== "string" || !parsed.bookingId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePendingPayment(
  state: SavedPaymentState,
  storage: WritableStorage | null = defaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(PENDING_PAYMENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // sessionStorage pode estar indisponível em modo privado
  }
}

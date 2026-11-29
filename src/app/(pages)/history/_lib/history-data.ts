import type {
  BookingHistoryItem,
  BookingHistoryResponse,
  MyBookingItemDTO,
} from "../../../../lib/services/bookings-service";
import type { HistoryEntry, HistoryStatus } from "../../../../types/history";

export type HistoryCounts = {
  todos: number;
  agendado: number;
  em_andamento: number;
  concluido: number;
  cancelado: number;
};

export function mapBookingStatus(status: string | undefined): HistoryStatus {
  const s = (status ?? "").toUpperCase();
  if (s.includes("CANCEL")) return "cancelado";
  if (s.includes("COMPLET") || s.includes("CONCLU")) return "concluido";
  if (s.includes("PROGRESS") || s.includes("EXEC") || s.includes("ANDAMENTO")) {
    return "em_andamento";
  }
  return "agendado"; // PENDING, CONFIRMED, AGENDADO, etc.
}

export function historyItemsToEntries(items: BookingHistoryItem[]): HistoryEntry[] {
  return items.map((item) => ({
    id: item.bookingId,
    serviceName: item.serviceTitle,
    imageUrl:
      item.thumbnailUrl ??
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800",
    counterpartName: item.otherPartyName || "Prestador Agilis",
    counterpartRole: "prestador" as const,
    date: item.date,
    time: item.time ? item.time.slice(0, 5) : "14:00",
    price: item.price,
    bookingFee: 5,
    status: mapBookingStatus(item.status),
    category: item.category || "Geral",
  }));
}

export function countsFromEntries(entries: HistoryEntry[]): HistoryCounts {
  const counts: HistoryCounts = {
    todos: entries.length,
    agendado: 0,
    em_andamento: 0,
    concluido: 0,
    cancelado: 0,
  };

  for (const entry of entries) {
    if (entry.status in counts) counts[entry.status]++;
  }

  return counts;
}

/**
 * Mesmo com `counts.total > 0`, um `items: []` não pode encerrar a busca:
 * o booking pode existir na loja e estar ausente da visão rica do cliente.
 */
export function shouldLoadFallback(rich: BookingHistoryResponse | null | undefined): boolean {
  if (!rich) return true;
  if (!Array.isArray(rich.items) || rich.items.length === 0) return true;
  return typeof rich.counts?.total === "number" && rich.counts.total > rich.items.length;
}

function isPending(status: string | undefined): boolean {
  return (status ?? "").trim().toUpperCase() === "PENDING";
}

/** Só a visão rica não distingue PENDING de CONFIRMED; o status bruto vem de /bookings/my. */
export function prepareHistory(
  rich: BookingHistoryResponse | null | undefined,
  rawBookings: readonly MyBookingItemDTO[],
  fallbackEntries: HistoryEntry[]
): { entries: HistoryEntry[]; counts: HistoryCounts } {
  const pending = new Set(
    rawBookings.filter((b) => isPending(b.status)).map((b) => b.bookingId)
  );
  const visibleRich: BookingHistoryResponse | null = rich
    ? {
        ...rich,
        items: (Array.isArray(rich.items) ? rich.items : []).filter(
          (item) => !pending.has(item.bookingId)
        ),
      }
    : null;
  const visibleFallback = fallbackEntries.filter((entry) => !pending.has(entry.id));
  const merged = mergeHistorySources(visibleRich, visibleFallback);
  return { entries: merged.entries, counts: countsFromEntries(merged.entries) };
}

function errorMessageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const record = error as Record<string, unknown>;
    const message = record.message ?? record.errorMessage;
    if (typeof message === "string") return message;
  }
  return "";
}

/**
 * 404 (ou corpo vazio) de "sem registros" não é falha de carregamento.
 * O backend devolve 400 com essa mensagem quando não há agendamento válido
 * para listar; 5xx e falhas de rede continuam sendo erro real.
 */
export function isHistoryEmptyResponse(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = (error as { status?: unknown }).status;
  if (status === 404) return true;
  return (
    status === 400 &&
    errorMessageOf(error)
      .toLowerCase()
      .includes("the scheduled date must be in the future")
  );
}

export function historyLoadFailed({
  richFailed,
  rawFailed,
}: {
  richFailed: boolean;
  rawFailed: boolean;
}): boolean {
  return richFailed && rawFailed;
}

export function mergeHistorySources(
  rich: BookingHistoryResponse | null | undefined,
  fallbackEntries: HistoryEntry[]
): { entries: HistoryEntry[]; counts: HistoryCounts } {
  const richEntries = rich && Array.isArray(rich.items) ? historyItemsToEntries(rich.items) : [];
  const seen = new Set(richEntries.map((entry) => entry.id));
  const extra = fallbackEntries.filter((entry) => !seen.has(entry.id));
  const entries = [...richEntries, ...extra];

  if (extra.length > 0) {
    return { entries, counts: countsFromEntries(entries) };
  }

  if (!rich) {
    return { entries, counts: countsFromEntries(entries) };
  }

  return {
    entries,
    counts: {
      todos: rich.counts?.total ?? entries.length,
      agendado: rich.counts?.agendado ?? 0,
      em_andamento: rich.counts?.emAndamento ?? 0,
      concluido: rich.counts?.concluido ?? 0,
      cancelado: rich.counts?.cancelado ?? 0,
    },
  };
}

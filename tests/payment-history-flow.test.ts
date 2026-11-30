/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy without changing tsconfig */
import assert from "node:assert/strict";
import test from "node:test";

import type {
  BookingHistoryResponse,
} from "../src/lib/services/bookings-service";
import type { HistoryEntry } from "../src/types/history";

const { mercadoPagoPaymentIdFromParams, paymentStatusPath } = (await import(
  new URL("../src/lib/services/payment-status-query.ts", import.meta.url).href
)) as typeof import("../src/lib/services/payment-status-query");
const { PENDING_PAYMENT_STORAGE_KEY, readPendingPayment } = (await import(
  new URL("../src/lib/services/payment-state.ts", import.meta.url).href
)) as typeof import("../src/lib/services/payment-state");
const {
  mapBookingStatus,
  mergeHistorySources,
  shouldLoadFallback,
  prepareHistory,
  historyLoadFailed,
  isHistoryEmptyResponse,
} = (await import(
  new URL(
    "../src/app/(pages)/history/_lib/history-data.ts",
    import.meta.url,
  ).href
)) as typeof import("../src/app/(pages)/history/_lib/history-data");

function makeEntry(id: string, status: HistoryEntry["status"]): HistoryEntry {
  return {
    id,
    serviceName: `Serviço ${id}`,
    imageUrl: "",
    counterpartName: "Prestador",
    counterpartRole: "prestador",
    date: "2026-11-28",
    time: "10:00",
    price: 100,
    bookingFee: 5,
    status,
    category: "Geral",
  };
}

void test("extrai o payment_id devolvido pelo Mercado Pago", () => {
  assert.equal(
    mercadoPagoPaymentIdFromParams(
      new URLSearchParams("status=success&bookingId=abc&payment_id=12345"),
    ),
    "12345",
  );
  assert.equal(
    mercadoPagoPaymentIdFromParams(new URLSearchParams("paymentId=998")),
    "998",
  );
  assert.equal(
    mercadoPagoPaymentIdFromParams(new URLSearchParams("collection_id=777")),
    "777",
  );
  assert.equal(mercadoPagoPaymentIdFromParams(new URLSearchParams()), null);
});

void test("a consulta de status envia o payment_id ao backend", () => {
  assert.equal(
    paymentStatusPath("booking 1", "123 45"),
    "/api/v1/payments/booking/booking%201?payment_id=123%2045",
  );
  assert.equal(
    paymentStatusPath("booking 1"),
    "/api/v1/payments/booking/booking%201",
  );
});

void test("lê o bookingId salvo no retorno do pagamento", () => {
  const storage = {
    getItem: (key: string) =>
      key === PENDING_PAYMENT_STORAGE_KEY
        ? JSON.stringify({ bookingId: "booking-42" })
        : null,
  };

  assert.equal(readPendingPayment(storage)?.bookingId, "booking-42");
  assert.equal(
    readPendingPayment({ getItem: () => "{invalid" }),
    null,
  );
});

void test("pagamento aprovado com booking confirmado aparece como agendado", () => {
  assert.equal(mapBookingStatus("CONFIRMED"), "agendado");
  assert.equal(mapBookingStatus("COMPLETED"), "concluido");
  assert.equal(mapBookingStatus("PENDING"), "agendado");
});

void test("agendamento pendente não aparece no histórico do cliente", () => {
  const rich: BookingHistoryResponse = {
    items: [
      {
        bookingId: "pendente",
        serviceTitle: "Serviço pendente",
        status: "AGENDADO",
        otherPartyName: "Prestador",
        category: "Geral",
        date: "2026-11-28",
        time: "10:00:00",
        price: 100,
        isFavorited: false,
      },
      {
        bookingId: "confirmado",
        serviceTitle: "Serviço confirmado",
        status: "AGENDADO",
        otherPartyName: "Prestador",
        category: "Geral",
        date: "2026-11-29",
        time: "10:00:00",
        price: 100,
        isFavorited: false,
      },
    ],
    counts: {
      total: 2,
      agendado: 2,
      emAndamento: 0,
      concluido: 0,
      cancelado: 0,
    },
  };

  const result = prepareHistory(
    rich,
    [
      {
        bookingId: "pendente",
        clientId: "c1",
        serviceId: "s1",
        scheduledAt: "2026-11-28T10:00:00",
        status: "PENDING",
      },
      {
        bookingId: "confirmado",
        clientId: "c1",
        serviceId: "s1",
        scheduledAt: "2026-11-29T10:00:00",
        status: "CONFIRMED",
      },
    ],
    [makeEntry("pendente", "agendado"), makeEntry("outro", "agendado")]
  );

  assert.deepEqual(
    result.entries.map((entry: HistoryEntry) => entry.id),
    ["confirmado", "outro"]
  );
  assert.deepEqual(result.counts, {
    todos: 2,
    agendado: 2,
    em_andamento: 0,
    concluido: 0,
    cancelado: 0,
  });
});

void test("falha nas duas APIs de histórico não é estado vazio", () => {
  assert.equal(historyLoadFailed({ richFailed: true, rawFailed: true }), true);
  assert.equal(historyLoadFailed({ richFailed: true, rawFailed: false }), false);
  assert.equal(historyLoadFailed({ richFailed: false, rawFailed: true }), false);
});

void test("404 e corpo vazio de histórico são lista vazia, não erro", () => {
  assert.equal(isHistoryEmptyResponse({ status: 404 }), true);
  assert.equal(isHistoryEmptyResponse({ status: 500 }), false);
  assert.equal(isHistoryEmptyResponse(new TypeError("Failed to fetch")), false);
  assert.equal(isHistoryEmptyResponse(null), false);
});

void test("400 de data passada do backend é histórico vazio, não erro", () => {
  const failure = Object.assign(
    new Error("The scheduled date must be in the future"),
    { status: 400 }
  );
  assert.equal(isHistoryEmptyResponse(failure), true);
  assert.equal(
    isHistoryEmptyResponse(Object.assign(new Error("outro erro"), { status: 400 })),
    false
  );
  assert.equal(isHistoryEmptyResponse({ status: 500 }), false);
  assert.equal(isHistoryEmptyResponse(new TypeError("Failed to fetch")), false);
});

void test("resposta rica sem items não trava a tela", () => {
  const result = prepareHistory(
    {
      items: null as unknown as [],
      counts: { total: 0, agendado: 0, emAndamento: 0, concluido: 0, cancelado: 0 },
    },
    [],
    []
  );
  assert.deepEqual(result.entries, []);
  assert.equal(result.counts.todos, 0);
});

void test("histórico vazio mesmo com contagem usa o fallback", () => {
  const rich: BookingHistoryResponse = {
    items: [],
    counts: {
      total: 1,
      agendado: 1,
      emAndamento: 0,
      concluido: 0,
      cancelado: 0,
    },
  };

  assert.equal(shouldLoadFallback(rich), true);
  assert.equal(shouldLoadFallback(null), true);
});

void test("mescla fallback sem duplicar agendamentos e recalcula contadores", () => {
  const rich: BookingHistoryResponse = {
    items: [
      {
        bookingId: "b1",
        serviceTitle: "Serviço b1",
        status: "AGENDADO",
        otherPartyName: "Prestador",
        category: "Geral",
        date: "2026-11-28",
        time: "10:00:00",
        price: 100,
        isFavorited: false,
      },
    ],
    counts: {
      total: 1,
      agendado: 1,
      emAndamento: 0,
      concluido: 0,
      cancelado: 0,
    },
  };

  const merged = mergeHistorySources(rich, [
    makeEntry("b1", "agendado"),
    makeEntry("b2", "agendado"),
    makeEntry("b3", "concluido"),
  ]);

  assert.deepEqual(
    merged.entries.map((entry: HistoryEntry) => entry.id),
    ["b1", "b2", "b3"],
  );
  assert.deepEqual(merged.counts, {
    todos: 3,
    agendado: 2,
    em_andamento: 0,
    concluido: 1,
    cancelado: 0,
  });
});

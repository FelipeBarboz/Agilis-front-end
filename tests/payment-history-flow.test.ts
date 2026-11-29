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
const { mapBookingStatus, mergeHistorySources, shouldLoadFallback } = (await import(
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

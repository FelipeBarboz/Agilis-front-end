/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const { parsePaymentStatus } = (await import(
  new URL("../src/lib/services/payment-status.ts", import.meta.url).href
)) as typeof import("../src/lib/services/payment-status");

void test("aceita status completo", () => {
  const status = parsePaymentStatus({
    id: "p-1",
    bookingId: "b-1",
    mercadoPagoPaymentId: "mp-1",
    mercadoPagoPreferenceId: "pref-1",
    status: "APPROVED",
    bookingStatus: "CONFIRMED",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-02",
  });
  assert.equal(status?.status, "APPROVED");
});

void test("aceita status AUTHORIZED enviado pelo backend", () => {
  const status = parsePaymentStatus({
    id: "p-2",
    bookingId: "b-2",
    status: "AUTHORIZED",
  });
  assert.equal(status?.status, "AUTHORIZED");
});

void test("rejeita resposta vazia ou inválida", () => {
  assert.equal(parsePaymentStatus(undefined), null);
  assert.equal(parsePaymentStatus(null), null);
  assert.equal(parsePaymentStatus({}), null);
  assert.equal(parsePaymentStatus({ status: "UNKNOWN" }), null);
  assert.equal(parsePaymentStatus("<html>erro</html>"), null);
});

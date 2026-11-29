/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const {
  parsePriceParam,
  resolveCheckoutIdentifiers,
  statusRetryDecision,
  shouldKeepPolling,
} = (await import(
  new URL("../src/lib/payment/checkout-flow.ts", import.meta.url).href
)) as typeof import("../src/lib/payment/checkout-flow");

void test("preço zero da URL não é substituído por preço salvo ou mock", () => {
  assert.equal(parsePriceParam("0", 120, 120), 0);
  assert.equal(parsePriceParam("59.9", 120, 120), 59.9);
  assert.equal(parsePriceParam(null, 0, 120), 0);
  assert.equal(parsePriceParam("  ", undefined, 120), 120);
  assert.equal(parsePriceParam("abc", 80, 120), 80);
});

void test("id genérico da URL não é tratado como bookingId", () => {
  const result = resolveCheckoutIdentifiers(
    { id: "payment-123", serviceId: "service-1", scheduledAt: "2026-12-01T10:00" },
    null
  );
  assert.equal(result.bookingId, "");
  assert.equal(result.error, null);
  assert.equal(result.serviceId, "service-1");
});

void test("retorno do Mercado Pago sem bookingId não permite novo checkout", () => {
  const result = resolveCheckoutIdentifiers(
    { status: "success", serviceId: "service-1", scheduledAt: "2026-12-01T10:00" },
    null
  );
  assert.match(result.error ?? "", /checkout/i);
});

void test("checkout novo exige serviceId e data", () => {
  const missingService = resolveCheckoutIdentifiers(
    { scheduledAt: "2026-12-01T10:00" },
    null
  );
  assert.match(missingService.error ?? "", /serviço/i);

  const missingDate = resolveCheckoutIdentifiers({ serviceId: "service-1" }, null);
  assert.match(missingDate.error ?? "", /data/i);
});

void test("estado salvo de outro serviço não é reaproveitado", () => {
  const result = resolveCheckoutIdentifiers(
    { serviceId: "service-2", scheduledAt: "2026-12-01T10:00" },
    { bookingId: "booking-1", serviceId: "service-1" }
  );
  assert.equal(result.bookingId, "");
});

void test("status indisponível não volta para o checkout", () => {
  assert.equal(
    statusRetryDecision({ status: "NOT_CREATED", attempt: 0, maxAttempts: 5, transportError: false }),
    "retry"
  );
  assert.equal(
    statusRetryDecision({ status: "NOT_CREATED", attempt: 5, maxAttempts: 5, transportError: false }),
    "fail"
  );
  assert.equal(
    statusRetryDecision({ status: "APPROVED", attempt: 0, maxAttempts: 5, transportError: false }),
    "show"
  );
  assert.equal(
    statusRetryDecision({ status: "PENDING", attempt: 5, maxAttempts: 5, transportError: true }),
    "fail"
  );
});

void test("polling para após dois minutos", () => {
  assert.equal(shouldKeepPolling({ status: "PENDING", elapsedMs: 119_000 }), true);
  assert.equal(shouldKeepPolling({ status: "PENDING", elapsedMs: 120_000 }), false);
  assert.equal(shouldKeepPolling({ status: "APPROVED", elapsedMs: 1_000 }), false);
});

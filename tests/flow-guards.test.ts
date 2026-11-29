/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const { visibleBooking, bookingLoadError } = (await import(
  new URL("../src/lib/utils/booking-access.ts", import.meta.url).href
)) as typeof import("../src/lib/utils/booking-access");
const { resolveStoreAccess } = (await import(
  new URL("../src/lib/constants/store-roles.ts", import.meta.url).href
)) as typeof import("../src/lib/constants/store-roles");
const { resolveChatRole } = (await import(
  new URL("../src/lib/utils/chat-role.ts", import.meta.url).href
)) as typeof import("../src/lib/utils/chat-role");
const { exitAccount } = (await import(
  new URL("../src/lib/auth/account-exit.ts", import.meta.url).href
)) as typeof import("../src/lib/auth/account-exit");
const { rescheduleWarning } = (await import(
  new URL("../src/lib/booking/reschedule-outcome.ts", import.meta.url).href
)) as typeof import("../src/lib/booking/reschedule-outcome");
const { defaultRefundReason } = (await import(
  new URL("../src/lib/booking/refund-reason.ts", import.meta.url).href
)) as typeof import("../src/lib/booking/refund-reason");
const {
  serviceDeletionError,
  cleanupActionForStatus,
  serviceDeletionFailureMessage,
} = (await import(
  new URL("../src/lib/booking/service-deletion.ts", import.meta.url).href
)) as typeof import("../src/lib/booking/service-deletion");

void test("detalhe de outro cliente nunca é exibido", () => {
  const foreign = { bookingId: "b-estranho", clientId: "outro" };
  assert.equal(visibleBooking({ detail: null, unguarded: foreign }), null);
  assert.equal(visibleBooking({ detail: foreign, unguarded: foreign }), foreign);
  assert.match(bookingLoadError(false) ?? "", /acesso/i);
  assert.equal(bookingLoadError(true), null);
});

void test("permissão da loja vem da associação, não da URL", () => {
  const stores = [
    { storeId: "s1", role: "OWNER" },
    { storeId: "s2", role: "EMPLOYEE" },
  ];
  const owner = resolveStoreAccess(stores, "s1");
  assert.equal(owner.isEmployee, false);
  assert.ok(owner.permissions.includes("store_settings"));

  const employee = resolveStoreAccess(stores, "s2");
  assert.equal(employee.isEmployee, true);
  assert.ok(!employee.permissions.includes("store_settings"));

  const unknown = resolveStoreAccess(stores, "s3");
  assert.equal(unknown.isEmployee, true);
  assert.ok(!unknown.permissions.includes("store_settings"));
});

void test("conta com loja abre o chat como prestador", () => {
  assert.equal(resolveChatRole({ hasStoreMembership: true }), "PROVIDER");
  assert.equal(resolveChatRole({ hasStoreMembership: false, userRole: "Prestador" }), "PROVIDER");
  assert.equal(resolveChatRole({ hasStoreMembership: false, userRole: "Cliente" }), "CLIENT");
});

void test("encerrar conta faz logout antes de navegar", async () => {
  const calls: string[] = [];
  await exitAccount({
    logout: async () => {
      calls.push("logout");
    },
    navigate: () => {
      calls.push("navigate");
    },
  });
  assert.deepEqual(calls, ["logout", "navigate"]);

  await assert.rejects(
    exitAccount({
      logout: async () => {
        throw new Error("offline");
      },
      navigate: () => {
        calls.push("navigate-indevido");
      },
    })
  );
  assert.ok(!calls.includes("navigate-indevido"));
});

void test("motivo padrão acompanha o status concluído", () => {
  const cancellation = ["Cancelamento", "Outro"];
  const completed = ["Serviço incompleto", "Outro"];
  assert.equal(defaultRefundReason(false, cancellation, completed), "Cancelamento");
  assert.equal(defaultRefundReason(true, cancellation, completed), "Serviço incompleto");
});

void test("limpeza de agendamentos separa cancelamento e reembolso", () => {
  assert.equal(cleanupActionForStatus("CONFIRMED"), "cancel");
  assert.equal(cleanupActionForStatus("IN_PROGRESS"), "cancel");
  assert.equal(cleanupActionForStatus("COMPLETED"), "refund");
  assert.equal(cleanupActionForStatus("CANCELLED"), "skip");
});

void test("exclusão não promete cancelamento/reembolso que falhou", () => {
  const cleanupFailed = serviceDeletionFailureMessage({
    failures: [{ bookingId: "b1", action: "cancel" }],
    deleteFailed: false,
  });
  assert.match(cleanupFailed ?? "", /não foi possível/i);
  assert.doesNotMatch(cleanupFailed ?? "", /foram cancelados|reembolso solicitado/i);

  const deleteFailed = serviceDeletionFailureMessage({
    failures: [],
    deleteFailed: true,
  });
  assert.match(deleteFailed ?? "", /não foi possível excluir/i);

  assert.equal(
    serviceDeletionFailureMessage({ failures: [], deleteFailed: false }),
    null
  );
  assert.match(serviceDeletionError(404), /tente novamente/i);
});

void test("remarcar avisa quando o agendamento antigo não foi cancelado", () => {
  assert.equal(rescheduleWarning(false), null);
  assert.match(
    rescheduleWarning(true) ?? "",
    /não foi possível cancelar/i
  );
});

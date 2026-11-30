/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const {
  createInviteRequestBody,
  invitePositionDisplay,
  shouldRetryInviteWithoutPosition,
} = (await import(
  new URL("../src/lib/services/invite-payload.ts", import.meta.url).href
)) as typeof import("../src/lib/services/invite-payload");

void test("convite personalizado envia o ID do cargo ao backend", () => {
  const body = createInviteRequestBody({
    role: "ADMIN",
    positionId: "pos-gerente",
    expirationDays: 7,
    maxUses: 10,
  });

  assert.deepEqual(body, {
    role: "ADMIN",
    positionId: "pos-gerente",
    expirationDays: 7,
    maxUses: 10,
  });

  const generic = createInviteRequestBody({ role: "EMPLOYEE" });
  assert.deepEqual(generic, {
    role: "EMPLOYEE",
    expirationDays: 7,
    maxUses: 10,
  });
});

void test("contrato antigo recebe o body legado sem perder o convite", () => {
  assert.equal(shouldRetryInviteWithoutPosition(400, true), true);
  assert.equal(shouldRetryInviteWithoutPosition(400, false), false);
  assert.equal(shouldRetryInviteWithoutPosition(500, true), false);
});

void test("tela usa os dados do cargo quando o convite os traz", () => {
  const display = invitePositionDisplay(
    {
      role: "ADMIN",
      positionTitle: "Gerente",
      positionPermissions: ["manage_appointments", "access_chats"],
    },
    { title: "Administrador", permissions: ["manage_appointments", "access_chats", "access_reports"] }
  );

  assert.equal(display.title, "Gerente");
  assert.deepEqual(display.permissions, ["manage_appointments", "access_chats"]);
});

void test("sem cargo no contrato mantém o fallback atual", () => {
  const display = invitePositionDisplay(
    { role: "ADMIN" },
    { title: "Administrador", permissions: ["manage_appointments"] }
  );

  assert.equal(display.title, "Administrador");
  assert.deepEqual(display.permissions, ["manage_appointments"]);
});

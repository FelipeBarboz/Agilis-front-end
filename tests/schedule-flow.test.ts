/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const {
  shouldBlockSchedule,
  resolveScheduleSelection,
} = (await import(
  new URL("../src/lib/booking/schedule-flow.ts", import.meta.url).href
)) as typeof import("../src/lib/booking/schedule-flow");

void test("sem endereço confirmado bloqueia agendamento", () => {
  assert.equal(
    shouldBlockSchedule({
      isAuthenticated: true,
      isLoading: false,
      hasAddress: false,
      addressCheckFailed: false,
    }),
    true
  );
});

void test("falha ao consultar endereços não bloqueia agendamento", () => {
  assert.equal(
    shouldBlockSchedule({
      isAuthenticated: true,
      isLoading: false,
      hasAddress: false,
      addressCheckFailed: true,
    }),
    false
  );
  assert.equal(
    shouldBlockSchedule({
      isAuthenticated: true,
      isLoading: true,
      hasAddress: false,
      addressCheckFailed: false,
    }),
    false
  );
  assert.equal(
    shouldBlockSchedule({
      isAuthenticated: false,
      isLoading: false,
      hasAddress: false,
      addressCheckFailed: false,
    }),
    false
  );
});

void test("horário inválido é substituído por um slot real", () => {
  const result = resolveScheduleSelection({
    dynamicSlots: ["09:00", "10:00"],
    fallbackTimes: ["08:00", "09:30"],
    selectedTime: "14:00",
    addressText: "Rua A, 1",
  });
  assert.deepEqual(result.slots, ["09:00", "10:00"]);
  assert.equal(result.selectedTime, "09:00");
  assert.equal(result.error, null);
});

void test("falha na disponibilidade não reaproveita slots antigos", () => {
  const result = resolveScheduleSelection({
    dynamicSlots: [],
    availabilityFailed: true,
    fallbackTimes: ["08:00", "09:30"],
    selectedTime: "14:00",
    addressText: "Rua A, 1",
  });
  assert.deepEqual(result.slots, ["08:00", "09:30"]);
  assert.equal(result.selectedTime, "08:00");
});

void test("sem endereço selecionado impede o envio", () => {
  const result = resolveScheduleSelection({
    dynamicSlots: ["09:00"],
    fallbackTimes: ["08:00"],
    selectedTime: "09:00",
    addressText: "",
  });
  assert.match(result.error ?? "", /endereço/i);
});

/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const { requireApiServiceDetail } = (await import(
  new URL("../src/lib/services/service-detail.ts", import.meta.url).href
)) as typeof import("../src/lib/services/service-detail");

void test("detalhe válido é preservado", () => {
  const detail = { id: "service-1", title: "Serviço" };
  assert.equal(requireApiServiceDetail(detail), detail);
});

void test("resposta vazia ou inválida não vira serviço mock", () => {
  for (const value of [null, undefined, {}, { id: "" }, { id: 123 }, "oops"]) {
    assert.throws(() => requireApiServiceDetail(value), /Formato inválido/);
  }
});

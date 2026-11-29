/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const { withoutFavorite, restoreFavorite } = (await import(
  new URL("../src/lib/favorites/optimistic.ts", import.meta.url).href
)) as typeof import("../src/lib/favorites/optimistic");

type Item = { id: string; serviceId?: string };

const original: Item[] = [
  { id: "a" },
  { id: "b", serviceId: "b" },
  { id: "c" },
];

void test("remoção otimista tira apenas o serviço escolhido", () => {
  assert.deepEqual(withoutFavorite(original, "b"), [{ id: "a" }, { id: "c" }]);
  assert.deepEqual(withoutFavorite(original, "ausente"), original);
});

void test("falha na remoção devolve o serviço à posição original", () => {
  const optimistic = withoutFavorite(original, "b");
  assert.deepEqual(restoreFavorite(optimistic, original, "b"), original);
});

void test("rollback não duplica favorito já presente", () => {
  assert.deepEqual(restoreFavorite(original, original, "b"), original);
});

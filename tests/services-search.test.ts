/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const { requestServicesSearch } = (await import(
  new URL("../src/lib/services/services-search.ts", import.meta.url).href
)) as typeof import("../src/lib/services/services-search");

void test("normaliza resposta paginada e array simples", async () => {
  const paginated = await requestServicesSearch(
    "/search",
    async () => ({ items: [{ id: "1" }], totalElements: 1 }),
    15
  );
  assert.equal(paginated.items.length, 1);
  assert.equal(paginated.totalElements, 1);

  const array = await requestServicesSearch(
    "/search",
    async () => [{ id: "1" }, { id: "2" }],
    15
  );
  assert.equal(array.items.length, 2);
  assert.equal(array.totalPages, 1);
});

void test("erro de rede não vira 'nenhum resultado'", async () => {
  await assert.rejects(
    requestServicesSearch("/search", async () => {
      throw new Error("offline");
    }, 15),
    /offline/
  );
});

/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const {
  REMOVED_FAVORITES_KEY,
  readRemovedFavoriteIds,
  markFavoriteRemoved,
  unmarkFavoriteRemoved,
  clearRemovedFavorites,
  filterRemovedFavorites,
  shouldKeepFavoriteRemovedOnError,
  shouldTreatAlreadyFavoriteAsSuccess,
  shouldClearRemovedFavoritesOnOwnerChange,
} = (await import(
  new URL("../src/lib/favorites/removed-favorites.ts", import.meta.url).href
)) as typeof import("../src/lib/favorites/removed-favorites");

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

void test("falha 500 do delete é o bug conhecido do backend", () => {
  assert.equal(shouldKeepFavoriteRemovedOnError({ status: 500 }), true);
  assert.equal(shouldKeepFavoriteRemovedOnError({ status: 503 }), true);
  assert.equal(shouldKeepFavoriteRemovedOnError({ status: 403 }), false);
  assert.equal(
    shouldKeepFavoriteRemovedOnError(new TypeError("Failed to fetch")),
    false
  );
});

void test("re-favoritar após supressão local aceita o 422 do backend", () => {
  assert.equal(
    shouldTreatAlreadyFavoriteAsSuccess({
      status: 422,
      message: "Serviço já favoritado",
    }),
    true
  );
  assert.equal(
    shouldTreatAlreadyFavoriteAsSuccess({ status: 422, message: "outro erro" }),
    false
  );
  assert.equal(
    shouldTreatAlreadyFavoriteAsSuccess({ status: 500, message: "Serviço já favoritado" }),
    false
  );
});

void test("id removido localmente sobrevive a uma nova leitura", () => {
  const storage = fakeStorage();
  markFavoriteRemoved("svc-1", storage);
  markFavoriteRemoved("svc-1", storage);
  markFavoriteRemoved("svc-2", storage);

  assert.deepEqual(readRemovedFavoriteIds(storage), ["svc-1", "svc-2"]);
  assert.equal(storage.data.has(REMOVED_FAVORITES_KEY), true);
});

void test("favoritar novamente limpa a supressão local", () => {
  const storage = fakeStorage();
  markFavoriteRemoved("svc-1", storage);
  unmarkFavoriteRemoved("svc-1", storage);

  assert.deepEqual(readRemovedFavoriteIds(storage), []);
});

void test("primeira leitura da conta não limpa a supressão local", () => {
  assert.equal(shouldClearRemovedFavoritesOnOwnerChange(null, "user-a"), false);
  assert.equal(shouldClearRemovedFavoritesOnOwnerChange("user-a", "user-b"), true);
  assert.equal(shouldClearRemovedFavoritesOnOwnerChange("user-a", null), true);
});

void test("troca de conta limpa a supressão local", () => {
  const storage = fakeStorage();
  markFavoriteRemoved("svc-1", storage);
  clearRemovedFavorites(storage);

  assert.deepEqual(readRemovedFavoriteIds(storage), []);
});

void test("GET filtra apenas os serviços suprimidos", () => {
  const items = [
    { id: "fav-1", serviceId: "svc-1" },
    { id: "fav-2", serviceId: "svc-2" },
    { id: "svc-3" },
  ];
  assert.deepEqual(filterRemovedFavorites(items, ["svc-1"]), [
    { id: "fav-2", serviceId: "svc-2" },
    { id: "svc-3" },
  ]);
});

void test("storage corrompido não quebra a lista de favoritos", () => {
  const storage = fakeStorage();
  storage.data.set(REMOVED_FAVORITES_KEY, "nao-e-json");
  assert.deepEqual(readRemovedFavoriteIds(storage), []);
});

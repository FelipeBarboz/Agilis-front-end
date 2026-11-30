/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const {
  NetworkRequestError,
  isNetworkFailure,
  safeRequestMessage,
  withSingleNetworkRetry,
} = (await import(
  new URL("../src/lib/network/request-failures.ts", import.meta.url).href
)) as typeof import("../src/lib/network/request-failures");

void test("mensagem crua do navegador nunca chega à tela", () => {
  const fallback = "Não foi possível gerar o link agora. Tente novamente.";
  assert.equal(safeRequestMessage(new TypeError("Failed to fetch"), fallback), fallback);
  assert.equal(safeRequestMessage(new Error("Load failed"), fallback), fallback);
  assert.equal(safeRequestMessage(new NetworkRequestError(), fallback), fallback);
  assert.equal(
    safeRequestMessage(new Error("Apenas o dono pode gerar convites ADMIN."), fallback),
    "Apenas o dono pode gerar convites ADMIN."
  );
});

void test("retry automático acontece uma única vez em falha de rede", async () => {
  const waits: number[] = [];
  let attempts = 0;

  const result = await withSingleNetworkRetry(
    async () => {
      attempts++;
      if (attempts === 1) throw new TypeError("Failed to fetch");
      return "ok";
    },
    async (ms) => {
      waits.push(ms);
    }
  );

  assert.equal(result, "ok");
  assert.equal(attempts, 2);
  assert.equal(waits.length, 1);
  assert.ok(waits[0]! > 0);
});

void test("erros HTTP não são retentados e segunda falha é propagada", async () => {
  let attempts = 0;
  await assert.rejects(
    withSingleNetworkRetry(
      async () => {
        attempts++;
        throw Object.assign(new Error("sem permissão"), { status: 403 });
      },
      async () => {
        await Promise.resolve();
      }
    ),
    /sem permissão/
  );
  assert.equal(attempts, 1);

  attempts = 0;
  await assert.rejects(
    withSingleNetworkRetry(
      async () => {
        attempts++;
        throw new TypeError("Failed to fetch");
      },
      async () => {
        await Promise.resolve();
      }
    ),
    /Failed to fetch/
  );
  assert.equal(attempts, 2);
});

void test("classifica apenas falhas de rede como retentáveis", () => {
  assert.equal(isNetworkFailure(new TypeError("Failed to fetch")), true);
  assert.equal(isNetworkFailure(new NetworkRequestError()), true);
  assert.equal(isNetworkFailure(Object.assign(new Error("x"), { status: 500 })), false);
});

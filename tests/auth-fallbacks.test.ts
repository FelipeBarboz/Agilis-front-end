import assert from "node:assert/strict";
import test from "node:test";

/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
const {
  resolveAuthToken,
  safeRedirectPath,
  trustedAuthState,
  shouldClearSessionOnStatus,
  isDifferentAccount,
} = (await import(
    new URL("../src/lib/auth/auth-fallbacks.ts", import.meta.url).href
  )) as typeof import("../src/lib/auth/auth-fallbacks");

void test("redirect aceita apenas caminhos locais", () => {
  assert.equal(safeRedirectPath("/history"), "/history");
  assert.equal(safeRedirectPath("/chats/123?tab=1"), "/chats/123?tab=1");
  assert.equal(safeRedirectPath("/home"), "/home");
});

void test("redirect rejeita URLs externas e esquemas perigosos", () => {
  for (const value of [
    "https://evil.example",
    "http://evil.example/path",
    "//evil.example/path",
    "/\\evil.example",
    "javascript:alert(1)",
    "data:text/html,hi",
    "history",
    "   ",
    null,
    undefined,
  ]) {
    assert.equal(safeRedirectPath(value), "/home", `entrada: ${String(value)}`);
  }
});

void test("token da sessão atual tem prioridade sobre token salvo", () => {
  assert.equal(resolveAuthToken("stale-token", "fresh-token"), "fresh-token");
  assert.equal(resolveAuthToken("stale-token", null), "stale-token");
  assert.equal(resolveAuthToken(null, "fresh-token"), "fresh-token");
  assert.equal(resolveAuthToken("   ", "  "), null);
});

void test("token salvo sozinho não autentica o usuário", () => {
  assert.deepEqual(trustedAuthState(null, "stale-token"), {
    authenticated: false,
    keepStoredToken: false,
  });
  assert.deepEqual(trustedAuthState({ id: "user-1" }, "stale-token"), {
    authenticated: true,
    keepStoredToken: true,
  });
});

void test("somente 401 invalida a sessão local", () => {
  assert.equal(shouldClearSessionOnStatus(401), true);
  for (const status of [200, 204, 403, 404, 422, 500]) {
    assert.equal(shouldClearSessionOnStatus(status), false, `status ${status}`);
  }
});

void test("troca de conta invalida caches locais", () => {
  assert.equal(isDifferentAccount(null, "user-1"), true);
  assert.equal(isDifferentAccount("user-1", "user-2"), true);
  assert.equal(isDifferentAccount("user-1", null), true);
  assert.equal(isDifferentAccount("user-1", "user-1"), false);
  assert.equal(isDifferentAccount(null, null), false);
});

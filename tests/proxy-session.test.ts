/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const { hasUsableSession } = (await import(
  new URL("../src/lib/auth/session-cookie.ts", import.meta.url).href
)) as typeof import("../src/lib/auth/session-cookie");

const future = Math.floor(Date.now() / 1000) + 3600;
const past = Math.floor(Date.now() / 1000) - 3600;

function cookie(name: string, value: string) {
  return { name, value };
}

void test("aceita cookie direto com token preenchido", () => {
  assert.equal(hasUsableSession([cookie("sb-access-token", "eyJhbGciOi")]), true);
});

void test("aceita cookie JSON do Supabase não expirado", () => {
  const value = JSON.stringify({ access_token: "jwt-value", expires_at: future });
  assert.equal(
    hasUsableSession([cookie("sb-project-auth-token", value)]),
    true
  );
});

void test("rejeita cookie expirado, inválido ou sem token", () => {
  assert.equal(
    hasUsableSession([
      cookie(
        "sb-project-auth-token",
        JSON.stringify({ access_token: "jwt", expires_at: past })
      ),
    ]),
    false
  );
  assert.equal(
    hasUsableSession([cookie("sb-project-auth-token", "supabase-session")]),
    false
  );
  assert.equal(
    hasUsableSession([cookie("sb-project-auth-token", "{}")]),
    false
  );
  assert.equal(
    hasUsableSession([cookie("sb-project-auth-token", "")]),
    false
  );
});

void test("rejeita cookie vazio e nomes que só imitam autenticação", () => {
  assert.equal(hasUsableSession([cookie("sb-access-token", "")]), false);
  assert.equal(hasUsableSession([cookie("sb-project-auth-token.0", '{"access')]), false);
});

void test("reconstrói cookies em chunks do Supabase", () => {
  const value = JSON.stringify({ access_token: "jwt-value", expires_at: future });
  const middle = Math.ceil(value.length / 2);
  assert.equal(
    hasUsableSession([
      cookie("sb-project-auth-token.1", value.slice(middle)),
      cookie("sb-project-auth-token.0", value.slice(0, middle)),
    ]),
    true
  );
});

void test("aceita cookie base64- do @supabase/ssr (único e em chunks)", () => {
  const json = JSON.stringify({ access_token: "jwt-value", expires_at: future });
  const encoded = `base64-${Buffer.from(json, "utf-8").toString("base64url")}`;
  assert.equal(
    hasUsableSession([cookie("sb-project-auth-token", encoded)]),
    true
  );

  const middle = Math.ceil(encoded.length / 2);
  assert.equal(
    hasUsableSession([
      cookie("sb-project-auth-token.1", encoded.slice(middle)),
      cookie("sb-project-auth-token.0", encoded.slice(0, middle)),
    ]),
    true
  );
});

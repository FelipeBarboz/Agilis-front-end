/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy */
import assert from "node:assert/strict";
import test from "node:test";

const {
  inviteUrlWithPosition,
  invitePositionFromSearch,
  withInviteMetadata,
  saveInvitePosition,
  readInvitePosition,
} = (await import(
  new URL("../src/lib/services/invite-metadata.ts", import.meta.url).href
)) as typeof import("../src/lib/services/invite-metadata");

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function fakeStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

void test("link do convite carrega o cargo sem alterar o código", () => {
  const url = inviteUrlWithPosition("https://agilis.com.br/invite/AG-123", {
    positionId: "pos-1",
    positionTitle: "Gerente de Atendimento",
    positionPermissions: ["manage_appointments", "access_chats"],
  });

  assert.match(url, /^https:\/\/agilis\.com\.br\/invite\/AG-123\?/);
  assert.match(url, /positionTitle=Gerente\+de\+Atendimento/);
  assert.match(url, /positionPermissions=manage_appointments%2Caccess_chats/);
});

void test("link sem metadados permanece exatamente como antes", () => {
  const url = "https://agilis.com.br/invite/AG-123";
  assert.equal(inviteUrlWithPosition(url, {}), url);
  assert.deepEqual(invitePositionFromSearch(""), {
    positionId: undefined,
    positionTitle: undefined,
    positionPermissions: undefined,
  });
});

void test("metadados da URL são lidos e não sobrescrevem o backend", () => {
  const metadata = invitePositionFromSearch(
    "?positionId=pos-1&positionTitle=Gerente&positionPermissions=manage_appointments%2Caccess_chats"
  );
  assert.deepEqual(metadata, {
    positionId: "pos-1",
    positionTitle: "Gerente",
    positionPermissions: ["manage_appointments", "access_chats"],
  });

  const merged = withInviteMetadata(
    { role: "ADMIN", positionTitle: "Gerente do Backend" },
    metadata
  );
  assert.equal(merged.positionTitle, "Gerente do Backend");

  const fallback = withInviteMetadata({ role: "ADMIN" }, metadata);
  assert.equal(fallback.positionTitle, "Gerente");
  assert.deepEqual(fallback.positionPermissions, [
    "manage_appointments",
    "access_chats",
  ]);
});

void test("cargo do convite é guardado por código para quem digita só o código", () => {
  const storage = fakeStorage();
  saveInvitePosition(
    "AG-123",
    {
      positionId: "pos-1",
      positionTitle: "Gerente",
      positionPermissions: ["manage_appointments"],
    },
    storage
  );

  assert.deepEqual(readInvitePosition("AG-123", storage), {
    positionId: "pos-1",
    positionTitle: "Gerente",
    positionPermissions: ["manage_appointments"],
  });
  assert.deepEqual(readInvitePosition("OUTRO", storage), {
    positionId: undefined,
    positionTitle: undefined,
    positionPermissions: undefined,
  });
});

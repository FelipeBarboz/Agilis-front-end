# Duração obrigatória na criação de serviço — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Impedir o envio de `durationMinutes: 0` ao criar serviço, removendo a opção de duração personalizada e exigindo uma duração selecionada.

**Architecture:** Manter a validação no formulário cliente. Extrair a conversão de duração para um módulo puro, usar o resultado como bloqueio antes de `createService` e remover a opção inválida do seletor.

**Tech Stack:** TypeScript, React 19, Next.js 16.3.4, Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-28-service-duration-required-design.md`

## Global Constraints

- Não adicionar dependências.
- Não modificar `package.json` ou `package-lock.json` (já modificados no branch).
- Não alterar `createService`, `services-service.ts` nem a API.
- Manter o tipo de preço `A combinar` (`QUOTE`) disponível.

## Review Focus

- Duração vazia deve bloquear o submit antes de chamar a API.
- Valor `custom` não deve mais existir no seletor; se chegar ao validador, deve ser tratado como inválido.
- Durações predefinidas devem virar minutos corretos no payload.
- Erro de duração deve aparecer ao tentar enviar sem seleção e desaparecer ao selecionar uma duração.
- O texto da duração deve indicar obrigatoriedade, sem remover o asterisco existente.

---

### Task 1: Conversão pura de duração

**Files:**
- Create: `src/app/(pages)/provider/add-service/_lib/duration.ts`
- Create: `tests/add-service-duration.test.ts`

**Interfaces:**
- Consumes: strings do `<select id="duration">`.
- Produces: `parseDurationMinutes(duration: string): number`, retornando minutos positivos ou `0` para valores vazios/inválidos/`custom`.

- [ ] **Step 1: Write the failing test**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { parseDurationMinutes } from "../src/app/(pages)/provider/add-service/_lib/duration.ts";

test("converts preset durations to minutes", () => {
  assert.equal(parseDurationMinutes("30"), 30);
  assert.equal(parseDurationMinutes("480"), 480);
});

test("rejects empty, custom and invalid durations", () => {
  assert.equal(parseDurationMinutes(""), 0);
  assert.equal(parseDurationMinutes("custom"), 0);
  assert.equal(parseDurationMinutes("abc"), 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test --experimental-strip-types tests/add-service-duration.test.ts`
Expected: FAIL com módulo não encontrado.

- [ ] **Step 3: Implement `parseDurationMinutes`**

Criar o módulo com `parseInt`, aceitando somente números inteiros positivos. Não incluir fallback automático.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test --experimental-strip-types tests/add-service-duration.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(pages)/provider/add-service/_lib/duration.ts" tests/add-service-duration.test.ts
git commit -m "test: cover service duration parsing"
```

### Task 2: Bloquear envio e remover opção personalizada

**Files:**
- Modify: `src/app/(pages)/provider/add-service/page.tsx:44-48,249-308,418-430,457-475`
- Modify: `src/app/(pages)/provider/add-service/_components/service-pricing-card.tsx:92-108`
- Test: `tests/add-service-duration.test.ts`

**Interfaces:**
- Consumes: `parseDurationMinutes` da Task 1.
- Produces: submit bloqueado quando `parseDurationMinutes(duration) <= 0`; seletor sem opção `custom`.

- [ ] **Step 1: Add failing integration assertions**

Acrescentar ao teste:

```ts
import { readFileSync } from "node:fs";

test("duration select does not offer a custom option", () => {
  const source = readFileSync(
    new URL("../src/app/(pages)/provider/add-service/_components/service-pricing-card.tsx", import.meta.url),
    "utf8"
  );
  assert.equal(source.includes('value="custom"'), false);
});

test("submit blocks before creating a service when duration is invalid", () => {
  const source = readFileSync(
    new URL("../src/app/(pages)/provider/add-service/page.tsx", import.meta.url),
    "utf8"
  );
  assert.match(source, /durationMinutes <= 0[\s\S]{0,120}return/);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test --experimental-strip-types tests/add-service-duration.test.ts`
Expected: FAIL nas duas novas asserções.

- [ ] **Step 3: Wire validation in `page.tsx`**

Remover a função local `parseDurationMinutes`, importar a versão de `_lib/duration.ts`, calcular `durationMinutes` antes do payload, substituir o aviso não-bloqueante por:

```ts
if (durationMinutes <= 0) {
  setShowDurationWarn(true);
  return;
}
```

Usar `durationMinutes` no payload e atualizar o texto pendente em `ServiceFormActions` para `"Duração estimada"`.

- [ ] **Step 4: Remove the custom option**

Em `service-pricing-card.tsx`, remover `<option value="custom">A combinar / Personalizada</option>` e trocar o texto de erro para `"⚠ Selecione uma duração estimada para o cliente."`.

- [ ] **Step 5: Run tests and static checks**

Run: `node --test --experimental-strip-types tests/add-service-duration.test.ts`
Expected: PASS.

Run: `npm run check`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add "src/app/(pages)/provider/add-service/page.tsx" "src/app/(pages)/provider/add-service/_components/service-pricing-card.tsx" tests/add-service-duration.test.ts
git commit -m "fix: require service duration before submit"
```

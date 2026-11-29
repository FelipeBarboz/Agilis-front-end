/* eslint-disable @typescript-eslint/consistent-type-imports -- dynamic import keeps Node's TS loader happy without changing tsconfig */
import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
const { DURATION_OPTIONS, durationMinutesForSubmit, parseDurationMinutes } =
  (await import(
    new URL(
      "../src/app/(pages)/provider/add-service/_lib/duration.ts",
      import.meta.url,
    ).href
  )) as typeof import("../src/app/(pages)/provider/add-service/_lib/duration");

void test("converts preset durations to minutes", () => {
  assert.equal(parseDurationMinutes("30"), 30);
  assert.equal(parseDurationMinutes("480"), 480);
});

void test("rejects empty, custom and invalid durations", () => {
  assert.equal(parseDurationMinutes(""), 0);
  assert.equal(parseDurationMinutes("custom"), 0);
  assert.equal(parseDurationMinutes("abc"), 0);
  assert.equal(parseDurationMinutes("0"), 0);
  assert.equal(parseDurationMinutes("-30"), 0);
});

void test("duration options exclude the custom value", () => {
  assert.deepEqual(
    DURATION_OPTIONS.map((option) => option.value),
    ["30", "60", "90", "120", "180", "240", "480"],
  );
});

void test("submit gate accepts preset durations", () => {
  assert.equal(durationMinutesForSubmit("30"), 30);
  assert.equal(durationMinutesForSubmit("480"), 480);
});

void test("submit gate rejects durations that would be sent as zero", () => {
  assert.equal(durationMinutesForSubmit(""), null);
  assert.equal(durationMinutesForSubmit("custom"), null);
  assert.equal(durationMinutesForSubmit("abc"), null);
  assert.equal(durationMinutesForSubmit("0"), null);
});

void test("duration selector does not render a custom option", async () => {
  const sourceUrl = new URL(
    "../src/app/(pages)/provider/add-service/_components/service-pricing-card.tsx",
    import.meta.url,
  );
  const source = readFileSync(sourceUrl, "utf8");
  const durationUrl = new URL(
    "../src/app/(pages)/provider/add-service/_lib/duration.ts",
    import.meta.url,
  );
  const transpiled = ts
    .transpileModule(`import React from "react";\n${source}`, {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    })
    .outputText.replace(
      'from "../_lib/duration"',
      `from "${durationUrl.href}"`,
    );

  const workspaceDir = fileURLToPath(
    new URL(
      "../.superpowers/sdd/2026-11-28-service-duration-required/",
      import.meta.url,
    ),
  );
  mkdirSync(workspaceDir, { recursive: true });
  const tempDir = mkdtempSync(join(workspaceDir, "render-"));
  try {
    const componentFile = join(tempDir, "service-pricing-card.mjs");
    writeFileSync(componentFile, transpiled);
    const { ServicePricingCard } = (await import(
      pathToFileURL(componentFile).href
    )) as {
      ServicePricingCard: (props: {
        priceType: "FIXED" | "HOURLY" | "QUOTE";
        duration: string;
        onPriceTypeChange: (type: string) => void;
        onDurationChange: (value: string) => void;
        durationError?: boolean;
      }) => React.ReactElement;
    };

    const html = renderToStaticMarkup(
      createElement(ServicePricingCard, {
        priceType: "QUOTE",
        duration: "",
        onPriceTypeChange: () => undefined,
        onDurationChange: () => undefined,
        durationError: true,
      }),
    );

    assert.equal(html.includes('value="custom"'), false);
    assert.equal(html.includes("A combinar / Personalizada"), false);
    assert.equal(
      html.includes("Selecione uma duração estimada para o cliente."),
      true,
    );
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const FORBIDDEN_ZOD_PARAMS = new Set([
  "error",
  "errorMap",
  "required_error",
  "invalid_type_error",
]);

function zodCallParamKeys(sourceFile: ts.SourceFile): Array<{
  callee: string;
  keys: string[];
}> {
  const calls: Array<{ callee: string; keys: string[] }> = [];

  function visit(node: ts.Node): void {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "z" &&
      (node.expression.name.text === "string" ||
        node.expression.name.text === "enum")
    ) {
      for (const arg of node.arguments) {
        if (!ts.isObjectLiteralExpression(arg)) continue;
        calls.push({
          callee: node.expression.name.text,
          keys: arg.properties.flatMap((property) =>
            ts.isPropertyAssignment(property) && ts.isIdentifier(property.name)
              ? [property.name.text]
              : [],
          ),
        });
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return calls;
}

void test("support schema usa apenas parâmetros compatíveis com Zod 3 e 4", () => {
  const path = new URL(
    "../src/lib/validations/support.ts",
    import.meta.url,
  );
  const source = readFileSync(path, "utf8");
  const sourceFile = ts.createSourceFile(
    path.pathname,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );

  const calls = zodCallParamKeys(sourceFile);
  assert.ok(calls.length >= 4, "deve encontrar os parâmetros de z.enum e z.string");

  for (const call of calls) {
    const unsupported = call.keys.filter((key) => FORBIDDEN_ZOD_PARAMS.has(key));
    assert.deepEqual(
      unsupported,
      [],
      `z.${call.callee} usa parâmetro não compatível com as duas versões do Zod: ${unsupported.join(", ")}`,
    );
  }
});

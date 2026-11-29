import assert from "node:assert/strict";
import test from "node:test";
import {
  DURATION_OPTIONS,
  parseDurationMinutes,
} from "../src/app/(pages)/provider/add-service/_lib/duration.ts";

test("converts preset durations to minutes", () => {
  assert.equal(parseDurationMinutes("30"), 30);
  assert.equal(parseDurationMinutes("480"), 480);
});

test("rejects empty, custom and invalid durations", () => {
  assert.equal(parseDurationMinutes(""), 0);
  assert.equal(parseDurationMinutes("custom"), 0);
  assert.equal(parseDurationMinutes("abc"), 0);
  assert.equal(parseDurationMinutes("0"), 0);
  assert.equal(parseDurationMinutes("-30"), 0);
});

test("duration options exclude the custom value", () => {
  assert.deepEqual(
    DURATION_OPTIONS.map((option) => option.value),
    ["30", "60", "90", "120", "180", "240", "480"]
  );
});

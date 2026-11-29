// node --experimental-strip-types --test tests/  (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { USE_CASES, toUseCaseKey } from "../app/login/use-case.ts";

test("the sign-up use-case list is the 18 approved keys, each unique", () => {
  assert.equal(USE_CASES.length, 18);
  assert.equal(new Set(USE_CASES.map((u) => u.key)).size, 18);
  assert.equal(USE_CASES[0].key, "architecture_viz");
  assert.equal(USE_CASES.at(-1)?.label, "Something else");
  for (const u of USE_CASES) assert.ok(u.key.length <= 40 && /^[a-z0-9_]+$/.test(u.key));
});

test("only a known key is sent; empty or unknown leaves the field out", () => {
  assert.equal(toUseCaseKey("student"), "student");
  assert.equal(toUseCaseKey(""), undefined);
  assert.equal(toUseCaseKey("nope"), undefined);
  assert.equal(toUseCaseKey(undefined), undefined);
  assert.equal(JSON.parse(JSON.stringify({ use_case: toUseCaseKey("") })).use_case, undefined);
});

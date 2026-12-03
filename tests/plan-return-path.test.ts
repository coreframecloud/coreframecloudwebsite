// node --experimental-strip-types --test tests/  (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { planReturnPath, safeReturnPath } from "../lib/return-path.ts";

test("/signup?plan=&gpu= returns the visitor to that plan's sheet on /enterprise", () => {
  const p = planReturnPath(new URLSearchParams("plan=medium_firm&gpu=rtx-5080"));
  assert.equal(p, "/enterprise?plan=medium_firm&gpu=rtx-5080#plans");
  assert.equal(safeReturnPath(p), p);
});

test("anything but two plain codes gives no return path", () => {
  assert.equal(planReturnPath(new URLSearchParams("plan=studio")), null);
  assert.equal(planReturnPath(new URLSearchParams("gpu=rtx-5080")), null);
  assert.equal(planReturnPath(new URLSearchParams("plan=//evil.com&gpu=x")), null);
  assert.equal(planReturnPath(new URLSearchParams("plan=studio&gpu=a b")), null);
  assert.equal(planReturnPath(new URLSearchParams("")), null);
});

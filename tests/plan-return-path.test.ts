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

test("tab, newline, backslash or another origin never makes a return path (scan 8 Dec F1)", () => {
  for (const bad of ["/\t/evil.example", "/\n/evil.example", "/\r/evil.example", "/\t\\evil.example",
    "//evil.example", "/\\evil.example", "/ /evil.example", "https://evil.example", "/%09/x/../\t/evil"]) {
    assert.equal(safeReturnPath(bad), null, JSON.stringify(bad));
  }
  assert.equal(safeReturnPath("/cfd?x=1#a"), "/cfd?x=1#a");
  assert.equal(safeReturnPath("/cfd-intake/jobs/7"), "/cfd/jobs/7");
  assert.equal(safeReturnPath("/enterprise?plan=a&gpu=b#plans"), "/enterprise?plan=a&gpu=b#plans");
});

test("dot segments never normalise into another origin (scan 9 Dec F1)", () => {
  for (const bad of ["/.//evil.example", "/x/..//evil.example", "/%2e//evil.example", "/a/b/../..//evil.example/x"]) {
    assert.equal(safeReturnPath(bad), null, JSON.stringify(bad));
  }
  assert.equal(safeReturnPath("/a/../cfd"), "/cfd");
});

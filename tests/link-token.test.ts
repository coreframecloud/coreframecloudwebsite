// node --experimental-strip-types --test tests/  (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { maskAddress } from "../lib/link-token.ts";

test("the site masks an address exactly like the API's magic-link-preview", () => {
  assert.equal(maskAddress("Asha.Rao@Studio-Example.in"), "a•••@studio-example.in");
  assert.equal(maskAddress("  b@x.co "), "b•••@x.co");
  assert.equal(maskAddress("no-at-sign"), "•••");
});

// node --experimental-strip-types --test tests/  (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import * as linkToken from "../lib/link-token.ts";

test("no masked-address shortcut is left in the site (audit run-3, 29 Dec 2026, #5)", () => {
  assert.equal("requestedHere" in linkToken, false);
  assert.equal("rememberLinkRequest" in linkToken, false);
});

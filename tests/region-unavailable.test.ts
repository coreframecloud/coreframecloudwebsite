// node --experimental-strip-types --test tests/  (npm test)
// Countries we do not serve (owner, 4 Dec 2026): the API's 403 sentence is shown as is,
// and no picker offers IR, KP, CU, SY, RU or BY.
import { test } from "node:test";
import assert from "node:assert/strict";
import { REGION_UNAVAILABLE_TEXT, apiErrorText } from "../lib/api-error.ts";
import { COUNTRIES, NOT_SERVED_COUNTRIES, countriesFromApi, countryByIso } from "../lib/validation.ts";

const BLOCKED = ["IR", "KP", "CU", "SY", "RU", "BY"];

test("the API's region refusal reaches the person word for word", () => {
  assert.equal(REGION_UNAVAILABLE_TEXT, "Sorry, Coreframe isn't available in your country or region.");
  assert.equal(apiErrorText(403, { detail: REGION_UNAVAILABLE_TEXT }), REGION_UNAVAILABLE_TEXT);
  assert.equal(apiErrorText(403, { detail: { code: "region_unavailable", detail: REGION_UNAVAILABLE_TEXT } }),
    REGION_UNAVAILABLE_TEXT);
  // Any other 403 without a sentence still gets the generic line.
  assert.equal(apiErrorText(403, {}), "Your account does not have access to that.");
});

test("no picker offers a country we do not serve; Kazakhstan keeps +7", () => {
  assert.deepEqual([...NOT_SERVED_COUNTRIES].sort(), [...BLOCKED].sort());
  for (const iso of BLOCKED) assert.equal(countryByIso(iso), undefined, iso);
  assert.equal(countryByIso("KZ")?.dial_code, "7");
  assert.equal(COUNTRIES[0].iso, "IN");
  const fromApi = countriesFromApi([
    { iso2: "IN", dial_code: "91", country: "India" },
    { iso2: "RU", dial_code: "7", country: "Russia" },
    { iso2: "KZ", dial_code: "7", country: "Kazakhstan" },
    { iso2: "IR", dial_code: "98", country: "Iran" },
  ]);
  assert.deepEqual(fromApi?.map((c) => c.iso), ["IN", "KZ"]);
});

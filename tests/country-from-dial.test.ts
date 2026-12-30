// node --experimental-strip-types --test tests/  (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, countryByIso, countryFromDial, defaultDialCountry } from "../lib/validation.ts";

const c = (iso: string) => countryByIso(iso)!;

test("a code one country owns is that country", () => {
  assert.equal(countryFromDial(c("IN"), "US").iso, "IN");
  assert.equal(countryFromDial(c("AE"), null).iso, "AE");
});

test("a shared code follows the connection when it uses that code", () => {
  assert.equal(countryFromDial(c("US"), "CA").iso, "CA");
  assert.equal(countryFromDial(c("CA"), "US").iso, "US");
});

test("a shared code keeps the picked country when the connection is elsewhere", () => {
  assert.equal(countryFromDial(c("CA"), "IN").iso, "CA");
  assert.equal(countryFromDial(c("US"), null).iso, "US");
});

test("the first dial code shown is the connection's country, else India", () => {
  assert.equal(defaultDialCountry("SG").iso, "SG");
  assert.equal(defaultDialCountry(null).iso, "IN");
  assert.equal(defaultDialCountry("ZZ", COUNTRIES).iso, "IN");
});

// node --experimental-strip-types --test tests/  (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { GUIDES, hubForPath, spokesOf, type GuideCtx } from "../lib/guides.ts";

const NO_CARD: GuideCtx = { from: null, tax: "GST included", gpus: null, warmUp: null, usd: false };
const INR: GuideCtx = { from: "RATE/hr", tax: "GST included", gpus: "CARD A and CARD B", warmUp: "WARMUP", usd: false };

const text = (c: GuideCtx) =>
  GUIDES.flatMap((g) => [
    g.h1, g.metaTitle, g.description, g.name, g.answer(c), ...g.points(c),
    ...g.sections.flatMap((s) => [s.h, ...s.body(c), ...(s.links ?? []).map((l) => l.label)]),
    ...g.spokes.flatMap((s) => [s.group, ...s.links.map((l) => l.label)]),
    ...g.faqs(c).flatMap((f) => [f.q, f.a]),
  ]);

test("guides: unique slugs, and every hub has spokes, questions and other hubs to link", () => {
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, GUIDES.length);
  for (const g of GUIDES) {
    assert.ok(g.faqs(INR).length >= 5, g.slug);
    assert.ok(g.sections.length >= 2, g.slug);
    assert.ok(g.terms.length >= 8, g.slug);
    assert.ok(g.metaTitle.length <= 62, `${g.slug} title ${g.metaTitle.length}`);
  }
});

test("guides: no typed price, no em dash, with or without a rate card", () => {
  for (const c of [NO_CARD, INR]) {
    for (const t of text(c)) {
      assert.ok(!/[—–]/.test(t), t);
      assert.ok(!/(₹|Rs\.?\s?|\$)\s?\d/.test(t), t);
      assert.ok(!/undefined|null/.test(t), t);
    }
  }
});

test("guides: every spoke names a live hub, and internal guide links resolve", () => {
  const slugs = new Set(GUIDES.map((g) => g.slug));
  for (const g of GUIDES) {
    // cfd-simulation (23 Dec 2026) is new and has no spoke pages of its own yet.
    if (g.slug !== "cfd-simulation") assert.ok(spokesOf(g.slug).length >= 1, g.slug);
    for (const l of [...g.sections.flatMap((s) => s.links ?? []), ...g.spokes.flatMap((s) => s.links)]) {
      assert.ok(l.href.startsWith("/"), l.href);
      if (l.href.startsWith("/guides/")) assert.ok(slugs.has(l.href.slice(8)), l.href);
      // A top-level page linked from a guide exists in the app folder.
      if (!/^\/(guides|software|blog)\//.test(l.href)) assert.ok(existsSync(`app${l.href}`), l.href);
    }
  }
  assert.equal(hubForPath("/blog/lumion-system-requirements")?.slug, "laptop-too-slow-for-rendering");
  assert.equal(hubForPath("/pricing"), null);
});

import assert from "node:assert/strict";
import test from "node:test";
import { SAMPLE_PAPER, NOT_ON_THIS_PAPER } from "../src/paper.mjs";
import { previewRead } from "../src/preview.mjs";

test("boarding close is answered with the exact paper line", () => {
  const result = previewRead("When does boarding close?", SAMPLE_PAPER);
  assert.equal(result.source, "preview");
  assert.equal(result.answer, "Boarding closes 10 minutes before departure.");
  assert.equal(result.reason, "from_this_paper");
});

test("a departure time that is not printed is Not on this paper", () => {
  const result = previewRead("What time does it leave?", SAMPLE_PAPER);
  assert.equal(result.source, "preview");
  assert.equal(result.answer, NOT_ON_THIS_PAPER);
  assert.equal(result.reason, "not_on_this_paper");
});

test("bag weight is answered from the paper", () => {
  const result = previewRead("Are bags limited?", SAMPLE_PAPER);
  assert.equal(result.answer, "Bags must stay under 7 kg.");
});

test("return fare is answered from the paper", () => {
  const result = previewRead("Is return included?", SAMPLE_PAPER);
  assert.equal(result.answer, "Return is not included.");
});

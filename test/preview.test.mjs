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

test("the berth line is cited when it is what was asked", () => {
  const result = previewRead("Where is the berth shown?", SAMPLE_PAPER);
  assert.equal(result.answer, "The berth is shown on the pier board, not on this ticket.");
  assert.equal(result.reason, "from_this_paper");
});

test("an invented departure time is still Not on this paper", () => {
  const result = previewRead("Does it leave at 9:00?", SAMPLE_PAPER);
  assert.equal(result.answer, NOT_ON_THIS_PAPER);
  assert.equal(result.reason, "not_on_this_paper");
});

test("children fare is answered from the paper", () => {
  const result = previewRead("Do children travel free?", SAMPLE_PAPER);
  assert.equal(result.answer, "Children under 5 travel free with an adult.");
});

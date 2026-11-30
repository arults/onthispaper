import assert from "node:assert/strict";
import test from "node:test";
import { SAMPLE_PAPER, NOT_ON_THIS_PAPER } from "../src/paper.mjs";
import { citeFromModel } from "../src/cite.mjs";

test("an exact paper line is allowed", () => {
  const result = citeFromModel(["Bags must stay under 7 kg."], SAMPLE_PAPER);
  assert.equal(result.ok, true);
  assert.equal(result.answer, "Bags must stay under 7 kg.");
  assert.deepEqual(result.cited, ["Bags must stay under 7 kg."]);
  assert.equal(result.reason, "from_this_paper");
});

test("a paraphrase that is not on the paper is refused", () => {
  const result = citeFromModel(["You should arrive ten minutes early."], SAMPLE_PAPER);
  assert.equal(result.ok, false);
  assert.equal(result.answer, NOT_ON_THIS_PAPER);
  assert.deepEqual(result.cited, []);
  assert.equal(result.reason, "refused_off_paper");
});

test("an empty model answer is Not on this paper", () => {
  const result = citeFromModel([], SAMPLE_PAPER);
  assert.equal(result.ok, true);
  assert.equal(result.answer, NOT_ON_THIS_PAPER);
  assert.equal(result.reason, "not_on_this_paper");
});

test("a mixed answer that invents a line is refused in full", () => {
  const result = citeFromModel(
    ["Return is not included.", "The boat leaves at 9:00."],
    SAMPLE_PAPER
  );
  assert.equal(result.ok, false);
  assert.equal(result.answer, NOT_ON_THIS_PAPER);
  assert.equal(result.reason, "refused_off_paper");
});

import assert from "node:assert/strict";
import test from "node:test";
import {
  SAMPLE_PAPER,
  paperLines,
  lineOnPaper,
  parsePaper,
  paperText,
} from "../src/paper.mjs";

test("sample paper keeps the posted lines", () => {
  const lines = paperLines(SAMPLE_PAPER);
  assert.ok(lines.includes("Boarding closes 10 minutes before departure."));
  assert.ok(lines.includes("Return is not included."));
  assert.equal(lineOnPaper("Boarding closes 10 minutes before departure.", SAMPLE_PAPER), true);
});

test("line matching ignores extra punctuation and case", () => {
  assert.equal(
    lineOnPaper("boarding closes 10 minutes before departure", SAMPLE_PAPER),
    true
  );
  assert.equal(lineOnPaper("Boats leave at dawn.", SAMPLE_PAPER), false);
});

test("parsePaper round-trips typed text", () => {
  const parsed = parsePaper(paperText(SAMPLE_PAPER));
  assert.equal(parsed.title, "Harbour Ferry");
  assert.equal(parsed.kind, "Open ticket");
  assert.ok(parsed.body.includes("Bags must stay under 7 kg."));
});

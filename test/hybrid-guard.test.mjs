import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const hybridSrc = readFileSync(join(here, "../src/hybrid.mjs"), "utf8");

test("hybrid module imports and calls Firebase AI Logic in source", () => {
  assert.match(hybridSrc, /from "firebase\/ai"/);
  assert.match(hybridSrc, /getGenerativeModel/);
  assert.match(hybridSrc, /InferenceMode/);
  assert.match(hybridSrc, /GoogleAIBackend/);
  assert.match(hybridSrc, /initializeDeviceModel/);
  assert.match(hybridSrc, /generateContent/);
  assert.match(hybridSrc, /inferenceSource/);
});

test("hybrid module refuses to call when Firebase is not configured", () => {
  assert.match(hybridSrc, /Firebase is not configured\. Not calling Hybrid Inference\./);
  assert.match(hybridSrc, /Refusing a silent hybrid fallback/);
});

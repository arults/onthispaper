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

test("hybrid module never uses a silent PREFER_ON_DEVICE fallback", () => {
  assert.doesNotMatch(hybridSrc, /InferenceMode\.PREFER_ON_DEVICE/);
  assert.match(hybridSrc, /ONLY_ON_DEVICE/);
  assert.match(hybridSrc, /ONLY_IN_CLOUD/);
  assert.match(hybridSrc, /mode !== "ONLY_ON_DEVICE" && mode !== "ONLY_IN_CLOUD"/);
});

test("hybrid module requires App Check and uses the Spark cloud model", () => {
  assert.match(hybridSrc, /App Check is not ready\. Not calling Hybrid Inference\./);
  assert.match(hybridSrc, /gemini-3\.5-flash-lite/);
  assert.match(hybridSrc, /initializeAppCheck/);
});

test("the hosted firebase config is still unset and contains no secrets", async () => {
  const { firebaseConfig, recaptchaSiteKey } = await import("../site/firebase-config.js");
  assert.equal(firebaseConfig, null);
  assert.equal(recaptchaSiteKey, null);
  const raw = readFileSync(join(here, "../site/firebase-config.js"), "utf8");
  assert.doesNotMatch(raw, /AIza/);
  assert.doesNotMatch(raw, /__APPCHECK_DEBUG_TOKEN__/);
  assert.match(raw, /export const firebaseConfig = null/);
  assert.match(raw, /export const recaptchaSiteKey = null/);
});

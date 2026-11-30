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
  assert.match(hybridSrc, /ReCaptchaEnterpriseProvider/);
  assert.doesNotMatch(hybridSrc, /ReCaptchaV3Provider/);
});

test("firebase-config.js never contains a debug token, and stays fail-closed when unset", async () => {
  const { isFirebaseConfigured } = await import("../src/config.mjs");
  const raw = readFileSync(join(here, "../site/firebase-config.js"), "utf8");
  assert.doesNotMatch(raw, /__APPCHECK_DEBUG_TOKEN__/);
  const { firebaseConfig, recaptchaSiteKey } = await import("../site/firebase-config.js");
  if (firebaseConfig == null && recaptchaSiteKey == null) {
    assert.match(raw, /export const firebaseConfig = null/);
    assert.match(raw, /export const recaptchaSiteKey = null/);
    assert.doesNotMatch(raw, /AIza/);
    return;
  }
  // A real pasted Spark web config must look complete, not like a placeholder.
  // Public client fields may be present; an App Check debug token must not be.
  assert.equal(isFirebaseConfigured(firebaseConfig), true);
  if (recaptchaSiteKey != null) {
    assert.equal(typeof recaptchaSiteKey, "string");
    assert.ok(recaptchaSiteKey.trim().length > 0);
    assert.doesNotMatch(recaptchaSiteKey, /YOUR_|TODO|CHANGEME|placeholder|replace-me/i);
  }
});

test("app only claims a source from the SDK field and surfaces the exact token", () => {
  const appSrc = readFileSync(join(here, "../site/app.mjs"), "utf8");
  const pathSrc = readFileSync(join(here, "../src/path.mjs"), "utf8");
  assert.doesNotMatch(appSrc, /result\.inferenceSource === "ON_DEVICE"/);
  assert.doesNotMatch(appSrc, /result\.inferenceSource === "IN_CLOUD"/);
  assert.match(appSrc, /observedInference/);
  assert.match(appSrc, /dataset\.inferenceSource/);
  assert.match(appSrc, /inferenceSourceQuote/);
  assert.match(appSrc, /PATH\.SOURCE_MISSING/);
  assert.match(pathSrc, /on_device/);
  assert.match(pathSrc, /in_cloud/);
  assert.match(hybridSrc, /result\?\.response\?\.inferenceSource/);
  assert.match(hybridSrc, /GoogleAIBackend/);
});

test("hosted first-paint HTML does not claim Hybrid Inference is not connected", () => {
  const html = readFileSync(join(here, "../site/index.html"), "utf8");
  assert.doesNotMatch(html, /Firebase Hybrid Inference is not connected/);
  assert.doesNotMatch(html, /A real Firebase Hybrid Inference call is not connected yet/);
  assert.match(html, /This device cannot read this here — not sent/);
  assert.match(html, /The paper stays in this browser until/);
  assert.match(html, /you press Send to the cloud/);
  assert.match(html, /data-path="cloud_blocked"/);
  assert.match(html, /Sample ticket, not a live booking/);
});

import assert from "node:assert/strict";
import test from "node:test";
import { decidePath, labelSource, normalizeInferenceSource, observedInference, inferenceSourceQuote } from "../src/path.mjs";
import { isFirebaseConfigured, PATH, honestyCopy, pathLabel, PATH_LABEL } from "../src/config.mjs";

const realLooking = {
  apiKey: "AIzaSyDummyNotUsed",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project",
  appId: "1:123:web:abc",
};

test("empty or placeholder config is not a real Firebase project", () => {
  assert.equal(isFirebaseConfigured(null), false);
  assert.equal(isFirebaseConfigured({}), false);
  assert.equal(
    isFirebaseConfigured({
      apiKey: "YOUR_API_KEY",
      authDomain: "YOUR_PROJECT.firebaseapp.com",
      projectId: "YOUR_PROJECT",
      appId: "YOUR_APP_ID",
    }),
    false
  );
});

test("unconfigured apps stay on the preview path and may not call hybrid", () => {
  const decision = decidePath({ firebaseConfig: null, onDeviceAvailable: true, sendPressed: true });
  assert.equal(decision.path, PATH.PREVIEW);
  assert.equal(decision.mayCallHybrid, false);
  assert.equal(decision.mayCallCloud, false);
  assert.equal(decision.mode, null);
});

test("a configured app without App Check is fail-closed", () => {
  const decision = decidePath({ firebaseConfig: realLooking, appCheckReady: false, onDeviceAvailable: true });
  assert.equal(decision.path, PATH.APP_CHECK_MISSING);
  assert.equal(decision.mayCallHybrid, false);
});

test("on-device reads do not need a Send press", () => {
  const decision = decidePath({
    firebaseConfig: realLooking,
    appCheckReady: true,
    onDeviceAvailable: true,
    sendPressed: false,
  });
  assert.equal(decision.path, PATH.ON_DEVICE);
  assert.equal(decision.mayCallHybrid, true);
  assert.equal(decision.mayCallCloud, false);
  assert.equal(decision.mode, "ONLY_ON_DEVICE");
});

test("cloud fallback is blocked until a person presses Send", () => {
  const blocked = decidePath({
    firebaseConfig: realLooking,
    appCheckReady: true,
    onDeviceAvailable: false,
    sendPressed: false,
  });
  assert.equal(blocked.path, PATH.CLOUD_BLOCKED);
  assert.equal(blocked.mayCallHybrid, false);
  assert.equal(blocked.needsSend, true);

  const sent = decidePath({
    firebaseConfig: realLooking,
    appCheckReady: true,
    onDeviceAvailable: false,
    sendPressed: true,
  });
  assert.equal(sent.path, PATH.IN_CLOUD);
  assert.equal(sent.mayCallHybrid, true);
  assert.equal(sent.mayCallCloud, true);
  assert.equal(sent.mode, "ONLY_IN_CLOUD");
});

test("SDK inferenceSource maps to the path badge, not a model claim", () => {
  // Live Firebase JS SDK values are lowercase. Uppercase forms are accepted too.
  assert.equal(labelSource("on_device"), PATH.ON_DEVICE);
  assert.equal(labelSource("in_cloud"), PATH.IN_CLOUD);
  assert.equal(labelSource("ON_DEVICE"), PATH.ON_DEVICE);
  assert.equal(labelSource("IN_CLOUD"), PATH.IN_CLOUD);
  assert.equal(labelSource("i ran on the device"), null);
  assert.equal(labelSource(undefined), null);
  assert.equal(labelSource(null), null);
  assert.equal(normalizeInferenceSource("in_cloud").token, "in_cloud");
  assert.equal(normalizeInferenceSource("IN_CLOUD").token, "IN_CLOUD");
  assert.equal(normalizeInferenceSource("on_device").path, PATH.ON_DEVICE);
  assert.equal(observedInference("in_cloud").observed, true);
  assert.equal(observedInference("in_cloud").token, "in_cloud");
  assert.equal(observedInference("IN_CLOUD").token, "IN_CLOUD");
  assert.equal(observedInference(undefined).observed, false);
  assert.equal(observedInference("ON_DEVICE").path, PATH.ON_DEVICE);
  assert.equal(observedInference("not a source").observed, false);
  assert.equal(observedInference("not a source").path, null);
  assert.equal(inferenceSourceQuote("in_cloud"), "Firebase Hybrid Inference source: in_cloud");
  assert.equal(inferenceSourceQuote("on_device"), "Firebase Hybrid Inference source: on_device");
});

test("honesty copy stays in preview until a real inference path is used", () => {
  assert.match(honestyCopy(PATH.PREVIEW), /not connected yet/i);
  assert.match(honestyCopy(PATH.NOT_CONFIGURED), /not connected yet/i);
  assert.match(honestyCopy(PATH.ON_DEVICE), /Answers are exact lines from the paper/);
  assert.doesNotMatch(honestyCopy(PATH.ON_DEVICE), /not connected/);
  assert.match(honestyCopy(PATH.IN_CLOUD), /Answers are exact lines from the paper/);
  assert.doesNotMatch(honestyCopy(PATH.IN_CLOUD), /not connected/);
  assert.match(honestyCopy(PATH.CLOUD_BLOCKED), /until you press Send/);
  assert.match(honestyCopy(PATH.APP_CHECK_MISSING), /App Check is not ready/);
});

test("example.com and empty strings are not a real Firebase project", () => {
  assert.equal(
    isFirebaseConfigured({
      apiKey: "AIzaSyDummyNotUsed",
      authDomain: "demo-project.example.com",
      projectId: "demo-project",
      appId: "1:123:web:abc",
    }),
    false
  );
});

test("on-device availability never opens a silent cloud path, even after Send", () => {
  const decision = decidePath({
    firebaseConfig: realLooking,
    appCheckReady: true,
    onDeviceAvailable: true,
    sendPressed: true,
  });
  assert.equal(decision.path, PATH.ON_DEVICE);
  assert.equal(decision.mayCallCloud, false);
  assert.equal(decision.mode, "ONLY_ON_DEVICE");
});

test("path labels do not claim an inferenceSource before one is observed", () => {
  assert.match(pathLabel(PATH.PREVIEW), /Firebase Hybrid Inference is not connected/);
  assert.equal(pathLabel(PATH.ON_DEVICE, { observed: false }), "Firebase Hybrid Inference is ready");
  assert.equal(pathLabel(PATH.IN_CLOUD, { observed: false }), "Firebase Hybrid Inference is ready");
  assert.equal(pathLabel(PATH.ON_DEVICE, { observed: true }), PATH_LABEL.on_device);
  assert.equal(pathLabel(PATH.IN_CLOUD, { observed: true }), PATH_LABEL.in_cloud);
  assert.equal(pathLabel(PATH.SOURCE_MISSING), "The call returned without an inferenceSource");
  assert.match(honestyCopy(PATH.SOURCE_MISSING), /without an inferenceSource/);
  assert.doesNotMatch(honestyCopy(PATH.SOURCE_MISSING), /Read in the cloud|Read on this device/);
  assert.equal(honestyCopy(undefined), honestyCopy(PATH.PREVIEW));
});

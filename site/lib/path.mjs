import { PATH, isFirebaseConfigured } from "./config.mjs";

// Decide the inference path. Cloud fallback is never silent: a person must
// press Send before any in-cloud call. The path is not a model self-report.
export function decidePath({
  firebaseConfig,
  appCheckReady = false,
  onDeviceAvailable = false,
  sendPressed = false,
} = {}) {
  if (!isFirebaseConfigured(firebaseConfig)) {
    return {
      path: PATH.PREVIEW,
      mayCallHybrid: false,
      mayCallCloud: false,
      mode: null,
      needsSend: false,
    };
  }

  if (!appCheckReady) {
    return {
      path: PATH.APP_CHECK_MISSING,
      mayCallHybrid: false,
      mayCallCloud: false,
      mode: null,
      needsSend: false,
    };
  }

  if (onDeviceAvailable) {
    return {
      path: PATH.ON_DEVICE,
      mayCallHybrid: true,
      mayCallCloud: false,
      mode: "ONLY_ON_DEVICE",
      needsSend: false,
    };
  }

  if (!sendPressed) {
    return {
      path: PATH.CLOUD_BLOCKED,
      mayCallHybrid: false,
      mayCallCloud: false,
      mode: null,
      needsSend: true,
    };
  }

  return {
    path: PATH.IN_CLOUD,
    mayCallHybrid: true,
    mayCallCloud: true,
    mode: "ONLY_IN_CLOUD",
    needsSend: false,
  };
}

// Official Firebase AI Logic values are InferenceSource.ON_DEVICE
// ("on_device") and InferenceSource.IN_CLOUD ("in_cloud"). Uppercase
// forms are accepted too, but must not be the only match.
export function normalizeInferenceSource(inferenceSource) {
  if (typeof inferenceSource !== "string") return null;
  if (inferenceSource === "on_device" || inferenceSource === "ON_DEVICE") {
    return { path: PATH.ON_DEVICE, token: inferenceSource };
  }
  if (inferenceSource === "in_cloud" || inferenceSource === "IN_CLOUD") {
    return { path: PATH.IN_CLOUD, token: inferenceSource };
  }
  return null;
}

export function labelSource(inferenceSource) {
  return normalizeInferenceSource(inferenceSource)?.path ?? null;
}

export function inferenceSourceQuote(token) {
  return `Firebase Hybrid Inference source: ${token}`;
}

export function observedInference(inferenceSource) {
  const found = normalizeInferenceSource(inferenceSource);
  if (!found) {
    return { path: null, observed: false, token: null };
  }
  return { path: found.path, observed: true, token: found.token };
}
